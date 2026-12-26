"use client";

import { Check, Minus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/money";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/**
 * Plan comparison table: grouped feature rows under a sticky plan header.
 *
 * Built from ARIA table roles on a grid instead of a `<table>`: on a phone the
 * feature label takes its own line and the values sit under it in equal
 * columns, which a real table can only do by losing its semantics anyway.
 * Plans and groups are example data for a made-up invoicing product.
 */

export type Plan = { id: string; name: string; price: number | null; unit?: string; recommended?: boolean };
/** `true` included, `false` missing, a string is printed as it is. */
export type CompareRow = { label: string; values: readonly (boolean | string)[] };
export type CompareGroup = { title: string; rows: readonly CompareRow[] };

const PLANS: readonly Plan[] = [
  { id: "start", name: "Başlangıç", price: 0, unit: "süresiz" },
  { id: "growth", name: "Büyüme", price: 490, unit: "aylık", recommended: true },
  { id: "scale", name: "Kurumsal", price: null },
];

const GROUPS: readonly CompareGroup[] = [
  {
    title: "Faturalama",
    rows: [
      { label: "Aylık Fatura Sayısı", values: ["25", "1.000", "Sınırsız"] },
      { label: "E-Fatura Gönderimi", values: [true, true, true] },
      { label: "Tekrarlayan Fatura", values: [false, true, true] },
      { label: "Kendi Logon ve Renklerin", values: [false, true, true] },
    ],
  },
  {
    title: "Tahsilat",
    rows: [
      { label: "Ödeme Bağlantısı", values: [true, true, true] },
      { label: "Gecikme Hatırlatması", values: [false, "E-posta", "E-posta ve SMS"] },
      { label: "Toplu Tahsilat", values: [false, false, true] },
    ],
  },
  {
    title: "Ekip ve Güvenlik",
    rows: [
      { label: "Kullanıcı", values: ["1", "5", "Sınırsız"] },
      { label: "İki Adımlı Giriş", values: [true, true, true] },
      { label: "Rol ve Yetki", values: [false, false, true] },
      { label: "İşlem Geçmişi", values: [false, "90 Gün", "5 yıl"] },
    ],
  },
  {
    title: "Destek",
    rows: [
      { label: "Yanıt Süresi", values: ["3 iş günü", "1 iş günü", "4 saat"] },
      { label: "Kurulum Görüşmesi", values: [false, false, true] },
    ],
  },
];

const differs = (row: CompareRow, count: number) => new Set(row.values.slice(0, count).map(String)).size > 1;

function Value({ value }: { value: boolean | string | undefined }) {
  if (value === true)
    return (
      <>
        <Check aria-hidden className="size-4 text-primary-ink" strokeWidth={2.5} />
        <span className="sr-only">Var</span>
      </>
    );
  if (value === false || value === undefined || value === "")
    return (
      <>
        <Minus aria-hidden className="size-4 text-muted" />
        <span className="sr-only">Yok</span>
      </>
    );
  return <span className="min-w-0 break-words text-strong tabular-nums">{value}</span>;
}

export function PlanComparison({
  plans = PLANS,
  groups = GROUPS,
  defaultOnlyDifferences = false,
}: {
  plans?: readonly Plan[];
  groups?: readonly CompareGroup[];
  defaultOnlyDifferences?: boolean;
}) {
  const [onlyDiff, setOnlyDiff] = useState(defaultOnlyDifferences);
  const [chosen, setChosen] = useState<string | null>(null);
  const shown = groups
    .map((group) => ({ ...group, rows: onlyDiff ? group.rows.filter((row) => differs(row, plans.length)) : group.rows }))
    .filter((group) => group.rows.length > 0);
  const count = shown.reduce((sum, group) => sum + group.rows.length, 0);
  const columns = { "--plans": plans.length } as React.CSSProperties;
  const row = "grid grid-cols-[repeat(var(--plans),minmax(0,1fr))] md:grid-cols-[minmax(0,1.6fr)_repeat(var(--plans),minmax(0,1fr))]";
  const chosenPlan = plans.find((plan) => plan.id === chosen);
  const actionOf = (plan: Plan) => {
    if (plan.price === null) return chosen === plan.id ? "Talep Alındı" : "Teklif Alın";
    return chosen === plan.id ? "Seçildi" : "Planı Seç";
  };

  return (
    <section aria-labelledby="compare-title" className="mx-auto w-full max-w-5xl px-4 py-12 md:px-6 md:py-20" style={columns}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="compare-title" className="text-display font-medium text-balance">
            Planları Yan Yana Gör
          </h2>
          <p className="mt-2 max-w-md text-read text-muted">Defterli planlarını istediğin ay değiştirebilirsin. Fiyatlar örnektir, KDV hariçtir.</p>
        </div>
        <Switch
          label="Yalnız Farkları Göster"
          placement="start"
          checked={onlyDiff}
          onChange={(event) => setOnlyDiff(event.currentTarget.checked)}
          className="shrink-0"
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {count} satır gösteriliyor
        {chosenPlan ? (chosenPlan.price === null ? `. ${chosenPlan.name} için teklif talebi alındı` : `. ${chosenPlan.name} planı seçildi`) : ""}
      </p>

      <div role="table" aria-labelledby="compare-title" className="relative isolate mt-8">
        {/* One continuous tone behind the recommended column, through every group. */}
        <div aria-hidden className={cn(row, "pointer-events-none absolute inset-0 -z-10")}>
          {plans.map((plan, index) =>
            plan.recommended ? <div key={plan.id} style={{ "--col": index + 1 } as React.CSSProperties} className="col-start-[var(--col)] row-start-1 rounded-2xl bg-primary-wash md:col-start-[calc(var(--col)+1)]" /> : null,
          )}
        </div>
        <div role="rowgroup" className="sticky top-0 z-10 border-b border-line-strong bg-page">
          <div role="row" className={row}>
            <div role="columnheader" className="hidden md:block">
              <span className="sr-only">Özellik</span>
            </div>
            {plans.map((plan) => (
              <div role="columnheader" key={plan.id} className={cn("flex min-w-0 flex-col items-start gap-2 px-1.5 py-3 md:px-4 md:py-4", plan.recommended && "rounded-t-2xl bg-primary-wash")}>
                <span className="min-h-5 text-small font-medium text-primary-ink">{plan.recommended ? "Önerilen" : null}</span>
                <span className="text-base font-medium break-words hyphens-auto text-strong md:text-lead">{plan.name}</span>
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  {plan.price === null ? (
                    <span className="text-read font-semibold text-strong md:text-title">Özel Fiyat</span>
                  ) : (
                    <>
                      <Money value={plan.price} fractionless className="text-read md:text-title" />
                      {plan.unit ? <span className="text-small text-muted">{plan.unit}</span> : null}
                    </>
                  )}
                </span>
                <Button
                  size="sm"
                  variant={plan.recommended ? "primary" : "secondary"}
                  aria-label={`${actionOf(plan)}: ${plan.name}`}
                  aria-pressed={chosen === plan.id}
                  onClick={() => setChosen(chosen === plan.id ? null : plan.id)}
                  className="mt-auto max-md:w-full max-md:px-1 max-md:whitespace-normal"
                >
                  {chosen === plan.id ? <Check aria-hidden /> : null}
                  {actionOf(plan)}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {shown.map((group) => (
          <div role="rowgroup" key={group.title}>
            <div role="row">
              <div role="rowheader" aria-colspan={plans.length + 1} className="px-1.5 pt-8 pb-2 text-base font-semibold text-strong md:px-0">
                {group.title}
              </div>
            </div>
            {group.rows.map((item) => (
              <div role="row" key={item.label} className={cn(row, "border-t border-line-soft py-3 md:items-center md:py-0")}>
                <div role="rowheader" className="col-span-full px-1.5 text-small text-muted md:col-span-1 md:px-0 md:py-4 md:text-base md:text-body">
                  {item.label}
                </div>
                {plans.map((plan, index) => (
                  <div role="cell" key={plan.id} className="flex min-h-6 min-w-0 items-center px-1.5 pt-1 text-base md:px-4 md:py-4">
                    <Value value={item.values[index]} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {count === 0 ? <p className="py-12 text-center text-base text-muted">Bu planlar arasında fark yok.</p> : null}
    </section>
  );
}
