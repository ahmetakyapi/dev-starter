"use client";

import { cn } from "@/lib/utils";
import { fmtTlCompact } from "./_kit";

/**
 * The two pictures of the invoice list that also filter it: a six-month ledger
 * (billed above the line, overdue hanging below on its own scale) and a
 * per-customer-type comparison.
 */

export type LedgerMonth = { period: string; label: string; name: string; paid: number; open: number; late: number };

const PAID = "color-mix(in oklab, var(--primary) 46%, var(--page-bg))";
const OPEN = "color-mix(in oklab, var(--primary) 82%, var(--page-bg))";

export function PeriodLedger({ months, selected, onSelect, format }: { months: readonly LedgerMonth[]; selected: string | null; onSelect: (period: string | null) => void; format: (kurus: number) => string }) {
  const maxBilled = Math.max(...months.map((m) => m.paid + m.open + m.late), 1);
  const maxLate = Math.max(...months.map((m) => m.late), 1);
  const picked = months.find((m) => m.period === selected);
  return (
    <div className="grid gap-3">
      <div role="group" aria-label="Döneme Göre Süz" className="grid grid-cols-6 gap-1 max-[23rem]:grid-cols-3 sm:gap-3">
        {months.map((m) => {
          const billed = m.paid + m.open + m.late;
          const on = m.period === selected;
          return (
            <button
              key={m.period}
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(on ? null : m.period)}
              className={cn("group flex min-w-0 cursor-pointer flex-col items-stretch rounded-lg px-1 pt-2 pb-1 outline-offset-2 transition-[background-color,opacity] hover:bg-surface motion-reduce:transition-none", on && "bg-primary-wash", selected && !on && "opacity-55 hover:opacity-100")}
            >
              <span className="sr-only">{`${m.name}: tahakkuk ${format(billed)}, ödenen ${format(m.paid)}, geciken ${format(m.late)}.`}</span>
              <span className="kz-mono block truncate text-center text-micro font-semibold text-strong">{format(billed).replace(" milyon", " mn")}</span>
              <span aria-hidden className="mt-1 flex h-36 flex-col justify-end">
                <span className="mx-auto flex w-full max-w-14 flex-col overflow-hidden rounded-t-md transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none" style={{ height: `${(billed / maxBilled) * 100}%` }}>
                  <span style={{ flex: m.open, background: OPEN }} />
                  <span style={{ flex: m.paid, background: PAID }} />
                </span>
              </span>
              <span aria-hidden className="block border-t border-line-strong" />
              <span aria-hidden className="flex h-12 flex-col justify-start">
                <span className="mx-auto w-full max-w-14 rounded-b-md bg-danger" style={{ height: `${m.late ? Math.max(8, (m.late / maxLate) * 100) : 0}%` }} />
              </span>
              <span className="kz-mono block truncate text-center text-micro text-danger">{m.late ? format(m.late) : "—"}</span>
              <span className={cn("mt-1 block text-center text-small", on ? "font-semibold text-strong" : "text-muted")}>{m.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line-soft pt-2 text-small">
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-body">
          {[
            ["Ödenen", PAID],
            ["Vadesi Gelmemiş", OPEN],
            ["Geciken, Ayrı Ölçek", "var(--danger)"],
          ].map(([name, color]) => (
            <span key={name} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm" style={{ background: color }} />
              {name}
            </span>
          ))}
        </p>
        {picked ? (
          <button type="button" onClick={() => onSelect(null)} className="min-h-11 cursor-pointer rounded-md px-2 font-semibold text-primary hover:underline">
            {picked.name} Seçili · Tahsilat Listesine Dön
          </button>
        ) : (
          <p className="text-muted">Bir aya basınca liste o döneme süzülür.</p>
        )}
      </div>
    </div>
  );
}

export type KindRow = { id: string; label: string; billed: number; late: number };

export function KindBars({ rows, selected, onSelect, format }: { rows: readonly KindRow[]; selected: readonly string[]; onSelect: (id: string | null) => void; format: (kurus: number) => string }) {
  const max = Math.max(...rows.map((r) => r.billed), 1);
  const maxLate = Math.max(...rows.map((r) => r.late), 1);
  return (
    <div role="group" aria-label="Abone Türüne Göre Süz" className="grid gap-1">
      {rows.map((r) => {
        const on = selected.length === 1 && selected[0] === r.id;
        return (
          <button
            key={r.id}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(on ? null : r.id)}
            className={cn("grid min-h-16 cursor-pointer gap-1.5 rounded-lg px-2 py-2 text-left outline-offset-2 transition-[background-color,opacity] hover:bg-surface motion-reduce:transition-none", on && "bg-primary-wash", selected.length > 0 && !selected.includes(r.id) && "opacity-55 hover:opacity-100")}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-base font-semibold text-strong">{r.label}</span>
              <span className="kz-mono text-base font-semibold text-strong">{format(r.billed)}</span>
            </span>
            <span aria-hidden className="h-2 rounded-full bg-chart-track">
              <span className="block h-full rounded-full" style={{ width: `${(r.billed / max) * 100}%`, background: OPEN }} />
            </span>
            <span className="flex items-center justify-between gap-3 text-micro">
              <span aria-hidden className="h-1.5 flex-1">
                <span className="block h-full rounded-full bg-danger" style={{ width: `${(r.late / maxLate) * 100}%` }} />
              </span>
              <span className="kz-mono shrink-0 text-danger">{format(r.late)} geciken</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type AgeBucket = { id: string; label: string; count: number; balance: number };

const AGE_TONE = ["var(--text-muted)", "var(--warning)", "color-mix(in oklab, var(--danger) 65%, var(--page-bg))", "var(--danger)"];

/** One band instead of five cards: each segment is as wide as its share of the balance. */
export function AgingBand({ buckets, total, totalBalance, selected, onSelect }: { buckets: readonly AgeBucket[]; total: number; totalBalance: number; selected: string; onSelect: (id: string) => void }) {
  const seg = "flex min-h-16 min-w-0 cursor-pointer flex-col justify-between gap-1 px-3 py-2 text-left outline-offset-[-2px] transition-colors hover:bg-surface aria-pressed:bg-primary-wash max-sm:basis-[45%]";
  return (
    <div role="group" aria-label="Gecikme Yaşına Göre Süz" className="flex flex-wrap overflow-hidden rounded-xl bg-overlay shadow-raised ring-1 ring-line sm:flex-nowrap">
      <button type="button" aria-pressed={selected === "hepsi"} onClick={() => onSelect("hepsi")} className={cn(seg, "shrink-0 grow border-r border-line-soft sm:grow-0 sm:basis-36")}>
        <span className="text-small text-muted">Hepsi</span>
        <span className="kz-mono text-read font-semibold text-strong">{total} · {fmtTlCompact(totalBalance)}</span>
        <span aria-hidden className="h-1.5 rounded-full bg-strong" />
      </button>
      {buckets.map((b, i) => (
        <button key={b.id} type="button" aria-pressed={selected === b.id} onClick={() => onSelect(b.id)} className={cn(seg, "grow border-r border-line-soft last:border-r-0 sm:basis-24")} style={{ flexGrow: 1 + (b.balance / Math.max(1, totalBalance)) * 5 }}>
          <span className="truncate text-small text-muted">{b.label}</span>
          <span className="kz-mono truncate text-read font-semibold text-strong">{b.count} · {fmtTlCompact(b.balance)}</span>
          <span aria-hidden className="h-1.5 rounded-full" style={{ background: AGE_TONE[i] ?? "var(--danger)" }} />
        </button>
      ))}
    </div>
  );
}
