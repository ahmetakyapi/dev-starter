// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { m, useReducedMotion } from "motion/react";
import { Fragment, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Şelale grafik: bir tutarın başından sonuna NASIL geldiği. "Kasımda 412 bindi,
 * yeni müşteri +64, ayrılan −23, aralıkta 453 bin." Her adım bir öncekinin
 * bittiği yerden başlar; gelir köprüsü, bütçe sapması, stok hareketi.
 *
 * NE ZAMAN DEĞİL: birikmeyen kalemlerin karşılaştırması `bar-list.tsx`;
 * zaman içindeki gidiş `line-chart.tsx`; tek bir işlemin kotaya etkisi
 * `impact-bar.tsx`. 8 adımdan fazlası okunmaz, küçükleri "Diğer"de topla.
 *
 * İKİ DÜZEN, TEK VERİ (kap genişliğine göre): geniş yerde sütunlar kesikli
 * çizgiyle basamak basamak bağlanır; dar yerde satıra döner, ad ve tutar
 * üstte, çubuk altında kartın BÜTÜN genişliğini kullanır. Uzun adlar iki
 * düzende de döndürülmez. Satırda soluk dolgu, o adımdan önce eldekidir.
 *
 * EKSEN DÜRÜST: varsayılan sıfırdan başlar. Toplam büyük, adımlar küçükse
 * `from` ekseni kırpar; o zaman grafik bunu altında YAZAR. Bitiş değeri
 * hesaplanır, ayrıca verilmez: toplamla adımlar çelişemez.
 *
 * RENK TEK İŞARET DEĞİL: artış ve düşüş işaretle (+ / −) ve ekran okuyucuda
 * kelimeyle de söylenir; başlangıç ve bitiş nötr gri, artışla karışmaz.
 * Giderde artış kötü haberdir: `positiveIsGood={false}`.
 * Bir `ol`; çubuklar `aria-hidden`, her satır "Yeni Müşteri, artış 64" okunur.
 *
 *   <WaterfallChart
 *     title="Aylık Gelir Köprüsü"
 *     start={{ label: "Kasım", value: 412 }}
 *     steps={[
 *       { label: "Yeni Müşteri", value: 64 },
 *       { label: "Yükseltme", value: 28 },
 *       { label: "Kayıp", value: -31 },
 *     ]}
 *     endLabel="Aralık"
 *   />
 */

type Step = {
  label: string;
  /** İşaretli değişim: artış pozitif, düşüş negatif. */
  value: number;
  /** Adın altında kısa açıklama: "14 yeni kafe". */
  note?: ReactNode;
};

const EASE = [0.22, 1, 0.36, 1] as const;

type WaterfallChartProps = {
  /** Listenin ekran okuyucu adı. */
  title: string;
  start: { label: string; value: number };
  steps: readonly Step[];
  endLabel: string;
  valueFormat?: Intl.NumberFormatOptions;
  positiveIsGood?: boolean;
  /** Eksenin başladığı değer (varsayılan 0). Kırpma grafiğin altında yazılır. */
  from?: number;
  className?: string;
};

export function WaterfallChart({ title, start, steps, endLabel, valueFormat, positiveIsGood = true, from = 0, className }: WaterfallChartProps) {
  const reduce = useReducedMotion();
  const format = new Intl.NumberFormat("tr-TR", valueFormat);

  // levels[i]: i. adımdan önceki tutar; sonuncusu bitiş.
  const levels = steps.reduce((all, step) => [...all, all[all.length - 1] + step.value], [start.value]);
  const total = levels[levels.length - 1];
  // Kırpma, adımların en alt noktasını kesemez.
  const low = Math.min(from, ...levels);
  const high = Math.max(...levels, low + 1);
  const at = (value: number) => ((value - low) / (high - low)) * 100;
  const zero = Math.max(low, Math.min(0, high));
  const base = low > 0 ? low : zero;

  const rows = [
    { key: "start", label: start.label, note: undefined, a: base, b: start.value, level: true, value: start.value },
    ...steps.map((step, i) => ({ key: `s${i}`, label: step.label, note: step.note, a: levels[i], b: levels[i + 1], level: false, value: step.value })),
    { key: "end", label: endLabel, note: undefined, a: base, b: total, level: true, value: total },
  ];

  const tone = (row: (typeof rows)[number], i: number) =>
    row.level ? (i ? "bg-strong" : "bg-muted") : row.value === 0 ? "bg-line-strong" : row.value > 0 === positiveIsGood ? "bg-success" : "bg-danger";
  const amount = (row: (typeof rows)[number]) => {
    const up = row.value >= 0;
    return (
      <span className={cn("font-semibold tabular-nums", row.level || row.value === 0 ? "text-strong" : up === positiveIsGood ? "text-success" : "text-danger")}>
        {row.level || row.value === 0 ? (
          format.format(row.value)
        ) : (
          <Fragment>
            <span className="sr-only">{up ? "artış" : "düşüş"} </span>
            <span aria-hidden>{up ? "+" : "−"}</span>
            {format.format(Math.abs(row.value))}
          </Fragment>
        )}
      </span>
    );
  };
  const move = (i: number) => ({ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : i * 0.07, ease: EASE });

  return (
    <div className={cn("@container w-full", className)}>
      <ol aria-label={title} className="grid gap-3.5 @lg:hidden">
        {rows.map((row, i) => {
          const left = at(Math.min(row.a, row.b));
          const width = Math.max(Math.abs(at(row.b) - at(row.a)), 1.5);
          return (
            <li key={row.key} className={cn(i === rows.length - 1 && "border-t border-line pt-3.5")}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className={cn("text-base text-strong", row.level && "font-semibold")}>{row.label}</span>
                  {row.note ? <span className="ml-2 text-small text-body">{row.note}</span> : null}
                </span>
                <span className="shrink-0 text-base">{amount(row)}</span>
              </div>
              <span aria-hidden className="relative mt-1.5 block h-3 overflow-hidden rounded-full bg-chart-track">
                {row.level ? null : <span className="absolute inset-y-0 left-0 bg-line-strong" style={{ width: `${left}%` }} />}
                <m.span
                  className={cn("absolute inset-y-0", row.level && "rounded-r-full", tone(row, i))}
                  style={{ left: `${Math.min(left, 100 - width)}%`, width: `${width}%`, originX: row.level || row.value >= 0 ? 0 : 1 }}
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={move(i)}
                />
              </span>
            </li>
          );
        })}
      </ol>

      <ol aria-label={title} className="hidden grid-flow-col auto-cols-fr @lg:grid">
        {rows.map((row, i) => {
          const bottom = at(Math.min(row.a, row.b)) * 0.88;
          const height = Math.max(Math.abs(at(row.b) - at(row.a)) * 0.88, 1);
          return (
            <li key={row.key} className="flex min-w-0 flex-col">
              <span className="relative block h-56 border-b border-line-strong">
                {i === rows.length - 1 ? null : (
                  <span aria-hidden className="absolute right-[-18%] left-[82%] border-t border-dashed border-muted" style={{ bottom: `${at(row.b) * 0.88}%` }} />
                )}
                <m.span
                  aria-hidden
                  className={cn("absolute inset-x-[18%]", row.level ? "rounded-t-md" : "rounded-sm", tone(row, i))}
                  style={{ bottom: `${bottom}%`, height: `${height}%`, originY: row.level || row.value >= 0 ? 1 : 0 }}
                  initial={reduce ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={move(i)}
                />
                <span className="absolute inset-x-0 mb-1.5 text-center text-small whitespace-nowrap" style={{ bottom: `${bottom + height}%` }}>
                  {amount(row)}
                </span>
              </span>
              <span className="px-1 pt-2 text-center">
                <span className={cn("block text-small text-balance text-strong", row.level && "font-semibold")}>{row.label}</span>
                {row.note ? <span className="block text-small text-body">{row.note}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
      {low > 0 ? <p className="mt-3 text-small text-muted">Çubuklar {format.format(low)} değerinden başlar.</p> : null}
    </div>
  );
}
