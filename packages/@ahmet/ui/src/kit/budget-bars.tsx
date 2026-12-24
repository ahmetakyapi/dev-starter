// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Bütçe çubukları: harcanan ile ayrılanı ekip ekip karşılaştırır. Her satır
 * KENDİ bütçesine göre ölçeklenir ve bütün bütçeler tek dikey çizgide buluşur:
 * çizgiyi geçen aşmıştır, göz satır satır oran hesaplamaz.
 *
 * NE ZAMAN DEĞİL: tek kota `meter.tsx`; bir işlemin bütçeye ekleyeceği
 * `impact-bar.tsx`; bütçesi olmayan sıralama `bar-list.tsx`.
 *
 * TUTAR YAZIYLA: çubuklar oranı, metin parayı söyler ("₺48.700 aştı"). Büyük
 * ekibin küçük yüzdesi küçük ekibin büyük yüzdesinden pahalı olabilir.
 * Aşan bölüm kırmızı VE çizgili; söz de var, renk tek işaret değil.
 *
 * SIRA: en çok aşan üstte (`sorted={false}` verilen sırayı korur). `total`
 * satırı kalemlerden hesaplanır, ayrıca verilmez: çelişemez.
 * Sunucu bileşeni; `ul`, çubuk `aria-hidden`, satır cümle gibi okunur.
 *
 *   <BudgetBars title="Aralık Bütçesi" items={[{ label: "Kargo", spent: 48200, budget: 42000 }]} />
 */

export type BudgetItem = {
  label: string;
  spent: number;
  budget: number;
  /** Adın yanında kısa neden: "2 ek sefer". */
  note?: ReactNode;
};

type BudgetBarsProps = {
  /** Listenin ekran okuyucu adı. */
  title: string;
  items: readonly BudgetItem[];
  total?: boolean;
  sorted?: boolean;
  valueFormat?: Intl.NumberFormatOptions;
  className?: string;
};

export function BudgetBars({
  title,
  items,
  total = true,
  sorted = true,
  valueFormat = { style: "currency", currency: "TRY", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 },
  className,
}: BudgetBarsProps) {
  const format = new Intl.NumberFormat("tr-TR", valueFormat);
  const ratio = (item: BudgetItem) => (item.budget > 0 ? item.spent / item.budget : item.spent > 0 ? 2 : 0);
  const list = sorted ? [...items].sort((a, b) => ratio(b) - ratio(a)) : [...items];
  const sum: BudgetItem = { label: "Toplam", spent: items.reduce((n, i) => n + i.spent, 0), budget: items.reduce((n, i) => n + i.budget, 0) };
  const rows = total && items.length > 1 ? [{ ...sum, sum: true }, ...list.map((i) => ({ ...i, sum: false }))] : list.map((i) => ({ ...i, sum: false }));
  // Tek satır çok aşarsa ölçek onu 2 katta keser; ötekiler ezilmesin.
  const full = Math.min(2, Math.max(1.2, ...rows.map(ratio)));
  const line = 100 / full;

  return (
    <div className={cn("w-full", className)}>
      <style href="ui-budget-bars" precedence="default">
        {".ui-budget-over { background: repeating-linear-gradient(135deg, var(--danger) 0 3px, color-mix(in srgb, var(--danger) 55%, transparent) 3px 6px); } @keyframes ui-budget { from { scale: 0 1; } }"}
      </style>
      <ul aria-label={title} className="grid">
        {rows.map((row, i) => {
          const share = Math.min(ratio(row), full);
          const over = row.spent - row.budget;
          return (
            <li key={row.label} className={cn("relative py-3", row.sum ? "border-b border-line pt-0" : "not-last:border-b not-last:border-line-soft")}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 text-base text-strong">
                  <span className="font-semibold">{row.label}</span>
                  {row.note ? <span className="ml-2 text-small text-body">{row.note}</span> : null}
                </span>
                <span className={cn("shrink-0 text-base font-semibold tabular-nums", over > 0 ? "text-danger" : over < 0 ? "text-success" : "text-strong")}>
                  {over === 0 ? "Tam bütçede" : `${format.format(Math.abs(over))} ${over > 0 ? "aştı" : "kaldı"}`}
                </span>
              </div>
              <p className="text-small text-body tabular-nums">
                {format.format(row.spent)} <span className="text-muted">/ {format.format(row.budget)}</span>
              </p>
              <span aria-hidden className="relative mt-2 block h-3 rounded-full bg-chart-track">
                <span
                  className={cn("absolute inset-y-0 left-0 origin-left rounded-l-full motion-safe:animate-[ui-budget_600ms_var(--ease-brand)_backwards]", over < 0 && "rounded-r-full", row.sum ? "bg-strong" : "bg-primary")}
                  style={{ width: `${(Math.min(share, 1) / full) * 100}%`, animationDelay: `${i * 50}ms` }}
                />
                {over > 0 ? <span className="ui-budget-over absolute inset-y-0 rounded-r-full" style={{ left: `${line}%`, width: `${((share - 1) / full) * 100}%` }} /> : null}
                <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-strong ring-2 ring-overlay" style={{ left: `${line}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
      <p aria-hidden className="relative h-5 text-micro font-medium text-body">
        <span className="absolute -translate-x-1/2" style={{ left: `${line}%` }}>
          Bütçe
        </span>
      </p>
    </div>
  );
}
