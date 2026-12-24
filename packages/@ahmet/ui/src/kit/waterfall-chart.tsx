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
 * SATIR SATIR İNER: sütun yerine satır. "Fiyat Güncellemesi" gibi uzun
 * adlar döndürülmeden sığar ve telefonda aynı grafik kalır. Satırları ince
 * dikey çizgi bağlar: göz bir adımın bittiği yerden ötekine iner.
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
 *   <WaterfallChart title="Aylık Gelir Köprüsü" start={{ label: "Kasım", value: 412 }} steps={[…]} endLabel="Aralık" />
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

  return (
    <div className={cn("w-full", className)}>
      <ol aria-label={title} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-x-3 sm:gap-x-4">
        {rows.map((row, i) => {
          const good = row.value > 0 === positiveIsGood;
          const left = at(Math.min(row.a, row.b));
          const width = Math.max(Math.abs(at(row.b) - at(row.a)), 0.75);
          const up = row.value >= 0;
          const last = i === rows.length - 1;
          return (
            <li key={row.key} className={cn("col-span-3 grid min-h-11 grid-cols-subgrid items-center", row.level && "font-semibold")}>
              <span className="min-w-0 py-1.5">
                <span className="block text-small text-strong sm:text-base">{row.label}</span>
                {row.note ? <span className="block text-small font-normal text-body">{row.note}</span> : null}
              </span>
              <span aria-hidden className="relative block h-full">
                {last ? null : <span className="absolute top-1/2 h-full w-px bg-line-strong" style={{ left: `${at(row.b)}%` }} />}
                <m.span
                  className={cn(
                    "absolute top-1/2 h-6 rounded-sm",
                    row.level ? "bg-muted" : row.value === 0 ? "bg-line-strong" : good ? "bg-success" : "bg-danger",
                  )}
                  style={{ left: `${left}%`, width: `${width}%`, originX: row.level || up ? 0 : 1, y: "-50%" }}
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : i * 0.07, ease: EASE }}
                />
              </span>
              <span
                className={cn(
                  "text-right text-small tabular-nums sm:text-base",
                  row.level || row.value === 0 ? "text-strong" : good ? "font-medium text-success" : "font-medium text-danger",
                )}
              >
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
            </li>
          );
        })}
      </ol>
      {low > 0 ? <p className="mt-2 text-small text-muted">Çubuklar {format.format(low)} değerinden başlar.</p> : null}
    </div>
  );
}
