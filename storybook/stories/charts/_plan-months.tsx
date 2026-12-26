"use client";

import { cn } from "@/lib/utils";
import { AYLAR, tl, tlKisa, toplam } from "./_data";

/**
 * Monthly earnings stacked by plan, in the ring's colours. Picking a plan keeps
 * its slice of every month; picking a month pins the split of that month.
 */

type Plan = { label: string; value: number; series: 1 | 2 | 3 | 4 | 5 };

const AY_ADI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const BG = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

/** A month's money split by subscriber share; the last plan takes the rounding. */
function split(total: number, plans: readonly Plan[]) {
  const people = toplam(plans.map((p) => p.value));
  const parts = plans.map((p) => Math.round((total * p.value) / people));
  parts[parts.length - 1] += total - toplam(parts);
  return parts;
}

/** The axis follows the data shown: the next round top above the best month. */
function niceMax(top: number) {
  const unit = 10 ** Math.floor(Math.log10(top));
  const step = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((s) => s * unit >= top) ?? 10;
  return Math.round(step * unit);
}

export function PlanMonths({ months, plans, plan, month, onMonth }: { months: readonly number[]; plans: readonly Plan[]; plan: string | null; month: number | null; onMonth: (m: number | null) => void }) {
  const max = niceMax(Math.max(...months));
  const rows = months.map((m) => split(m, plans));
  const index = plans.findIndex((p) => p.label === plan);
  const shown = month ?? months.indexOf(Math.max(...months));
  return (
    <div className="grid gap-3">
      <p className="min-h-10 text-small text-body" aria-live="polite">
        <span className="font-semibold text-strong">
          {AY_ADI[shown]}: {tl(months[shown])}
        </span>
        {index >= 0 ? ` · ${plan} ${tl(rows[shown][index])}` : month === null ? " · yılın en iyi ayı" : ""}
      </p>
      <div className="flex gap-3">
        <div aria-hidden className="flex h-60 w-11 shrink-0 flex-col justify-between text-end text-micro text-muted tabular-nums">
          <span>{tlKisa(max)}</span>
          <span>{tlKisa(max / 2)}</span>
          <span>₺0</span>
        </div>
        <div role="group" aria-label="Aylık Kazanç" className="@container grid min-w-0 flex-1 grid-cols-12 gap-0.5 sm:gap-1.5">
          {months.map((total, m) => (
            <button
              key={AYLAR[m]}
              type="button"
              aria-pressed={month === m}
              onClick={() => onMonth(month === m ? null : m)}
              className="group grid min-w-0 cursor-pointer gap-1.5 rounded-md outline-offset-2"
            >
              <span aria-hidden className={cn("flex h-60 flex-col-reverse overflow-hidden rounded-md bg-chart-track transition-opacity motion-reduce:transition-none", month !== null && month !== m && "opacity-50 group-hover:opacity-100")}>
                {rows[m].map((value, i) => (
                  <span
                    key={plans[i].label}
                    className={cn("block w-full shrink-0 transition-[opacity,height] duration-300 motion-reduce:transition-none", BG[plans[i].series - 1], index >= 0 && index !== i && "opacity-20")}
                    style={{ height: `${(value / max) * 100}%` }}
                  />
                ))}
              </span>
              {/* Twelve names do not fit a phone: every other one, ending on December, at full length. */}
              <span className={cn("flex justify-center text-micro whitespace-nowrap", m % 2 === 0 && "@max-xs:invisible", month === m ? "font-semibold text-strong @max-xs:visible" : "text-muted")}>
                {AYLAR[m]}
              </span>
              <span className="sr-only">{`, ${AY_ADI[m]}: ${tl(total)}${index >= 0 ? `, ${plan} ${tl(rows[m][index])}` : ""}`}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The ring's legend: each tile also keeps only that plan in the monthly bars. */
export function PlanTiles({ plans, plan, onPlan }: { plans: readonly Plan[]; plan: string | null; onPlan: (p: string | null) => void }) {
  return (
    <div role="group" aria-label="Plana Göre Vurgula" className="grid grid-cols-2 gap-1.5 px-1 pb-1">
      {plans.map((p) => (
        <button
          key={p.label}
          type="button"
          aria-pressed={plan === p.label}
          onClick={() => onPlan(plan === p.label ? null : p.label)}
          className={cn("min-h-14 cursor-pointer rounded-lg bg-overlay px-3 py-2 text-start shadow-raised transition-shadow last:odd:col-span-2 hover:ring-1 hover:ring-line-strong", plan === p.label && "ring-2 ring-strong hover:ring-2")}
        >
          <span className="flex items-center gap-2 text-small text-muted">
            <span aria-hidden className={cn("size-2.5 rounded-sm", BG[p.series - 1])} />
            {p.label}
          </span>
          <span className="block text-base font-semibold text-strong tabular-nums">{p.value}</span>
        </button>
      ))}
    </div>
  );
}
