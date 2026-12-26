// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useState, type ReactNode } from "react";
import { SERIES_BG, type Series } from "./chart-card";
import { cn } from "../utils";

/**
 * Yüz kareli pay grafiği: her kare yüzde bir. "Yüz siparişin 14'ü iade"
 * sayılarak görülür; halka grafikte kıl kadar kalan küçük pay burada
 * dört karedir. 2-6 parçalı tek bir bütün için.
 *
 * NE ZAMAN DEĞİL: yüzde birin altındaki paylar (kare alamaz), altıdan çok
 * parça ya da yan yana birkaç bütün; onlarda `stacked-bar-chart.tsx`. Yalnız
 * genel oran görünsün, sayılmasın isteniyorsa `ring-chart.tsx`.
 *
 * KARELER HEP 100: paylar tam sayıya en büyük kalan yöntemiyle iner.
 * Ayrı ayrı yuvarlansa 33 + 33 + 33 = 99 kare çıkardı. Lejanttaki yüzde
 * gerçek değerdir, kareye yuvarlanmış hali değil. Karesi kalmayan ama
 * sıfır olmayan pay lejantta "%1'den az" der.
 *
 * LEJANT DENETİMDİR: üzerine gelince ya da odaklanınca o parçanın kareleri
 * öne çıkar, basınca öyle kalır (`aria-pressed`), Escape bırakır. Kareler tek
 * bir `role="img"`; adı bütün payları söyler. Renk değişimi CSS geçişi.
 *
 *   <WaffleChart
 *     title="Sipariş Kaynağı"
 *     items={[
 *       { label: "Site", value: 640 },
 *       { label: "Mobil Uygulama", value: 280 },
 *       { label: "Mağaza", value: 120 },
 *     ]}
 *   />
 */

const CELLS = 100;
const percent = new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 1 });

type Item = {
  label: string;
  value: number;
  series?: Series;
  /** Lejantta adın altında: "640 sipariş". */
  note?: ReactNode;
};

/** En büyük kalan yöntemi: toplam her zaman tam `CELLS`. */
export function shareOut(values: readonly number[], cells: number = CELLS): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (!total) return values.map(() => 0);
  const exact = values.map((value) => (Math.max(0, value) / total) * cells);
  const counts = exact.map(Math.floor);
  const left = cells - counts.reduce((sum, count) => sum + count, 0);
  const order = exact.map((value, i) => ({ i, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order.slice(0, left)) counts[i] += 1;
  return counts;
}

export function WaffleChart({ title, items, className }: { title: string; items: readonly Item[]; className?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const [kept, setKept] = useState<number | null>(null);
  const shown = hover ?? kept;
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const counts = shareOut(items.map((item) => item.value));
  const owners = counts.flatMap((count, i) => Array.from({ length: count }, () => i));
  const share = (i: number) => (total ? Math.max(0, items[i].value) / total : 0);
  const seriesOf = (i: number) => SERIES_BG[(items[i].series ?? (i % 6) + 1) - 1];
  const shareText = (i: number) => (share(i) > 0 && counts[i] === 0 ? "%1'den az" : percent.format(share(i)));

  return (
    <div className={cn("@container w-full", className)}>
      <style href="ui-waffle-chart" precedence="default">
        {"@keyframes ui-waffle { from { opacity: 0; scale: .5; } }"}
      </style>
      <div className="grid items-center gap-5 @sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] @lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] @lg:gap-7">
        {/* Sütun sütun dolar: her parça yan yana dikey bir bant olur, sayması kolay. */}
        <div
          role="img"
          aria-label={total ? `${title}: ${items.map((item, i) => `${item.label} ${shareText(i)}`).join(", ")}` : `${title}: veri yok`}
          className="mx-auto grid aspect-square w-full max-w-80 grid-flow-col grid-cols-10 grid-rows-10 gap-1"
        >
          {Array.from({ length: CELLS }, (_, cell) => {
            const owner = owners[cell];
            return (
              <span
                key={cell}
                className={cn(
                  "rounded-sm transition-[background-color,opacity,scale] duration-200 motion-safe:animate-[ui-waffle_360ms_var(--ease-brand)_backwards] motion-reduce:transition-none",
                  owner === undefined ? "bg-chart-track" : seriesOf(owner),
                  shown !== null && owner !== shown && "scale-[0.82] opacity-20",
                )}
                style={{ animationDelay: `${Math.floor(cell / 10) * 28}ms` }}
              />
            );
          })}
        </div>
        <ul aria-label={`${title} dağılımı`} className="grid min-w-0 divide-y divide-line-soft">
          {items.map((item, i) => (
            <li key={item.label}>
              <button
                type="button"
                aria-pressed={kept === i}
                onClick={() => setKept((now) => (now === i ? null : i))}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && setHover(i)}
                onBlur={() => setHover(null)}
                onKeyDown={(event) => {
                  if (event.key !== "Escape" || kept === null) return;
                  event.stopPropagation();
                  setKept(null);
                }}
                className={cn(
                  "my-0.5 flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-1 text-left transition-colors hover:bg-surface-raised pointer-fine:min-h-10",
                  kept === i && "bg-surface-raised",
                )}
              >
                <span aria-hidden className={cn("size-3.5 shrink-0 rounded-sm", seriesOf(i))} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base text-strong">{item.label}</span>
                  {item.note ? <span className="block text-small text-body">{item.note}</span> : null}
                </span>
                <span className="shrink-0 text-read font-semibold text-strong tabular-nums">{shareText(i)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
