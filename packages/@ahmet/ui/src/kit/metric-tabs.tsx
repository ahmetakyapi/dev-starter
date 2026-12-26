// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { m, useReducedMotion } from "motion/react";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { Sparkline } from "./sparkline";
import { cn } from "../utils";

/**
 * Gösterge sekmeleri: üstte 2-4 büyük sayı, altında seçilenin grafiği. "Ciro
 * düştü" diyen kişinin sonraki sorusu "ne zaman?"dır; sayıya basınca cevap
 * aynı kartta açılır, dört ayrı grafik kartı yer tutmaz.
 *
 * NE ZAMAN DEĞİL: grafiği olmayan sayılar `stat-strip.tsx`; tek gösterge
 * `chart-card.tsx`; içerik sayıya bağlı değilse `tabs.tsx`.
 *
 * TELEFONDA 2 × 2: kaydırmalı şerit değil, dört sayı birden görünür. Seçili
 * karo beyaz yükselir; işaret sayının üstünden karoya kayar (hareketi
 * azaltanlarda yerinde değişir). Küçük eğilim çizgisi süs değil: basmadan
 * yönü gösterir, ekran okuyucuya değişim yüzdesi sözle söylenir.
 *
 * KLAVYE: gerçek `tablist`. ← → ve Home / End gezer, seçim odağı izler.
 * `higherIsBetter: false` iade ve yanıt süresi gibi göstergelerde rengi çevirir.
 *
 *   <MetricTabs
 *     label="Mağaza Özeti"
 *     items={[
 *       { id: "revenue", label: "Ciro", value: "₺1,4 milyon", change: 5.2, trend: [8, 9, 11, 10, 13] },
 *       { id: "returns", label: "İade", value: "%3,1", change: -0.4, higherIsBetter: false, trend: [5, 4, 4, 3, 3] },
 *     ]}
 *   >
 *     {(id) => <p className="text-sm text-muted">{id === "revenue" ? "Ciro son beş haftada yükseliyor." : "İade oranı geriliyor."}</p>}
 *   </MetricTabs>
 */

export type Metric = {
  id: string;
  /** Title Case: "Ortalama Sepet". */
  label: string;
  /** Biçimlenmiş değer: "₺1,4 milyon", "%3,3". */
  value: string;
  /** Yüzde değişim, işaretli. */
  change?: number;
  higherIsBetter?: boolean;
  trend?: readonly number[];
};

const percent = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

type MetricTabsProps = {
  /** Sekme grubunun ekran okuyucu adı. */
  label: string;
  items: readonly Metric[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** "önceki 30 güne göre": değişimin neye göre olduğu. */
  changeLabel?: string;
  children: (id: string) => ReactNode;
  className?: string;
};

export function MetricTabs({ label, items, value, defaultValue, onValueChange, changeLabel = "önceki döneme göre", children, className }: MetricTabsProps) {
  const base = useId();
  const reduce = useReducedMotion();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const current = items.find((item) => item.id === (value ?? inner)) ?? items[0];
  if (!current) return null;

  function choose(id: string) {
    setInner(id);
    onValueChange?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = items.length - 1;
    const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i ? i - 1 : last, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose(items[to].id);
    document.getElementById(`${base}-${items[to].id}`)?.focus();
  }

  return (
    <div className={cn("@container min-w-0 overflow-hidden rounded-2xl bg-overlay shadow-raised ring-1 ring-line-soft", className)}>
      <div
        role="tablist"
        aria-label={label}
        className={cn("grid grid-cols-2 gap-1 border-b border-line-soft bg-surface p-1.5", items.length === 3 ? "@md:grid-cols-3" : items.length > 3 && "@xl:grid-cols-4")}
      >
        {items.map((item, i) => {
          const selected = item.id === current.id;
          // What rounds to zero is no change: no sign, no colour.
          const flat = percent.format(Math.abs(item.change ?? 0)) === "0";
          const up = !flat && (item.change ?? 0) > 0;
          const good = up === (item.higherIsBetter ?? true);
          return (
            <button
              key={item.id}
              id={`${base}-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(item.id)}
              onKeyDown={(event) => onKeyDown(event, i)}
              className={cn(
                "relative isolate min-w-0 rounded-xl p-3 text-left transition-colors focus-visible:-outline-offset-2 @sm:p-3.5",
                !selected && "hover:bg-surface-raised",
                items.length === 3 && i === 2 && "@max-md:col-span-2",
              )}
            >
              {selected ? (
                <m.span
                  aria-hidden
                  layoutId={`${base}-mark`}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-overlay shadow-raised ring-1 ring-line"
                />
              ) : null}
              <span className={cn("block truncate text-small font-medium", selected ? "text-strong" : "text-body")}>{item.label}</span>
              <span className="mt-0.5 block truncate text-title font-semibold tracking-[-0.02em] text-strong tabular-nums">{item.value}</span>
              <span className="mt-1.5 flex h-6 items-end justify-between gap-2">
                {item.change === undefined ? (
                  <span />
                ) : (
                  <span className={cn("text-small font-semibold tabular-nums", flat ? "text-body" : good ? "text-success" : "text-danger")}>
                    <span className="sr-only">{flat ? "değişim yok" : up ? "artış" : "düşüş"}, {changeLabel}: </span>
                    {flat ? "" : up ? "+" : "−"}%{percent.format(Math.abs(item.change))}
                  </span>
                )}
                {item.trend && item.trend.length > 1 ? (
                  <span aria-hidden className="shrink-0">
                    <Sparkline values={item.trend} title="" area={false} tone={selected ? "primary" : "muted"} width={60} height={24} />
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-${current.id}`} tabIndex={0} className="p-3 focus-visible:-outline-offset-2 @sm:p-4">
        {children(current.id)}
      </div>
    </div>
  );
}
