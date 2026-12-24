// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Veri manzarası: gerçek serileri arka arkaya duran sırtlar olarak çizer.
 * Uzak sırtlar bağlam, öndeki bir ya da iki sırt asıl konu; aralarında görünen
 * toprak farkın kendisidir. Gökte tek disk: açık temada güneş, koyuda ay.
 *
 * NE ZAMAN: ürünün verisi zamanla değişiyorsa ve sayfanın bir TEK büyük
 * sahneye ihtiyacı varsa: tanıtım kahramanı, panonun ilk kartı, sonuç ekranı.
 * Sahne aynı ürünün giriş ve 404 ekranında `labels` olmadan da kullanılır.
 *
 * NE ZAMAN DEĞİL: kesin değer okunacaksa (`area-chart.tsx`, cetveli ve
 * tablosu var); tablo ya da form arkasında zemin olarak; aynı ekranda ikinci
 * kez; veri yoksa. Uydurma eğriyle süs manzarası çizilmez.
 *
 * NET KALIR: buğu, sis, kum ve yumuşak gölge yok. Derinlik, sırtın altına inen
 * DÜZ renkli katmanlardan gelir; her katman bir öncekinden biraz daha açık ve
 * biraz daha yuvarlaktır. Hepsi vektör, her ekran yoğunluğunda keskin.
 *
 * ÖLÇEK: `front: true` olan sırtlar aynı ölçeği paylaşır, yükseklikleri
 * kıyaslanabilir. Ötekilerin yalnız biçimi doğrudur (logaritmik, kendi
 * ölçeğinde); bu yüzden değer etiketi almazlar.
 *
 * `end`: verinin bittiği yer (bugün), genişliğin oranı (telefonda etiket sığsın diye 0.72). Öndeki sırtlar orada
 * dik kesilir, sağda etiketlere yer kalır; uzak sırtlar kenara kadar sürer.
 *
 * ERİŞİLEBİLİRLİK: çizim tek `role="img"`, adı `summary` ("Aselsan ₺83.023,
 * THY ₺15.398"). Etiketler gerçek metin ve kendi zemininde. `children` göğe
 * oturur. Hareket yok; giriş isteniyorsa sarmalayan `reveal` yapar.
 *
 *   <DataLandscape summary="…" end={0.8} ridges={[
 *     { id: "usd", values: usd },
 *     { id: "a", values: a, front: true, tone: 1, label: "Aselsan", value: "₺83.023" },
 *     { id: "b", values: b, front: true, tone: 2, label: "THY", value: "₺15.398" },
 *   ]}><h1>…</h1></DataLandscape>
 */

const COLUMNS = 160;
const LAYERS = 9;
const LAYER_STEP = 46;
const FILL = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"] as const;
const MARK = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"] as const;

export type LandscapeRidge = {
  id: string;
  /** Eskiden yeniye. En az iki değer. */
  values: readonly number[];
  /** Asıl konu: ortak ölçek, `end`de biter, etiket alır. */
  front?: boolean;
  /** Öndeki sırtın palet rengi (1-6). Uzak sırtlar nötrdür. */
  tone?: 1 | 2 | 3 | 4 | 5 | 6;
  label?: string;
  /** Biçimlenmiş son değer: "₺83.023". */
  value?: string;
};

function sample(values: readonly number[], t: number): number {
  const at = Math.min(1, Math.max(0, t)) * (values.length - 1);
  const i = Math.floor(at);
  return values[i] + ((values[i + 1] ?? values[i]) - values[i]) * (at - i);
}

function scaled(values: readonly number[], min: number, max: number, floor: number, top: number, columns: number): number[] {
  const span = max - min;
  return Array.from({ length: columns }, (_, i) => {
    const share = span > 0 ? (sample(values, i / (columns - 1)) - min) / span : 0.5;
    return floor + share * (top - floor);
  });
}

/** Kenarı yuvarlatır: derindeki katman ayrıntıyı unutur. */
function soften(heights: readonly number[], reach: number): number[] {
  if (reach < 1) return [...heights];
  return heights.map((_, i) => {
    let sum = 0;
    for (let k = -reach; k <= reach; k += 1) sum += heights[Math.min(heights.length - 1, Math.max(0, i + k))];
    return sum / (2 * reach + 1);
  });
}

const face = (heights: readonly number[], drop: number, width: number) =>
  `M0 1000${heights.map((h, i) => `L${((i / (heights.length - 1)) * width).toFixed(1)} ${Math.min(1000, 1000 - h * 1000 + drop).toFixed(1)}`).join("")}L${width.toFixed(1)} 1000Z`;

const edge = (heights: readonly number[], width: number) =>
  heights.map((h, i) => `${i ? "L" : "M"}${((i / (heights.length - 1)) * width).toFixed(1)} ${(1000 - h * 1000).toFixed(1)}`).join("");

/** Sona yakın değerlerin etiketleri üst üste binmez. `gap` yüksekliğin oranı. */
export function spreadEnds(heights: readonly number[], gap: number): number[] {
  const order = heights.map((h, i) => ({ h, i })).sort((a, b) => a.h - b.h);
  const groups: { items: number[]; mid: number }[] = [];
  for (const { h, i } of order) {
    let next = { items: [i], mid: h };
    let below = groups.at(-1);
    while (below && next.mid - ((next.items.length - 1) * gap) / 2 - (below.mid + ((below.items.length - 1) * gap) / 2) < gap) {
      groups.pop();
      const items = [...below.items, ...next.items];
      next = { items, mid: items.reduce((sum, at) => sum + heights[at], 0) / items.length };
      below = groups.at(-1);
    }
    groups.push(next);
  }
  const out = [...heights];
  for (const { items, mid } of groups) items.forEach((at, k) => (out[at] = mid - ((items.length - 1) * gap) / 2 + k * gap));
  return out;
}

export function DataLandscape({
  ridges,
  summary,
  end = 0.72,
  top = 0.55,
  sun = [0.84, 0.68],
  className,
  children,
}: {
  /** Uzaktan yakına. */
  ridges: readonly LandscapeRidge[];
  summary: string;
  end?: number;
  /** En yüksek değerin yüksekliği (0-1); üstü `children`a kalan gök. */
  top?: number;
  /** Diskin yeri: soldan ve alttan oran. */
  sun?: readonly [number, number];
  className?: string;
  children?: ReactNode;
}) {
  const usable = ridges.filter((ridge) => ridge.values.length > 1);
  const front = usable.filter((ridge) => ridge.front);
  const all = front.flatMap((ridge) => ridge.values);
  const min = all.reduce((low, value) => Math.min(low, value), Infinity);
  const max = all.reduce((high, value) => Math.max(high, value), -Infinity);
  const far = usable.length - front.length;

  const land = usable.map((ridge, at) => {
    if (ridge.front) return { ridge, width: end * 1000, near: 1, heights: scaled(ridge.values, min, max, 0.16, top, COLUMNS) };
    const logs = ridge.values.map((value) => Math.log(Math.max(value, 1e-6)));
    const depth = usable.slice(0, at).filter((other) => !other.front).length;
    const base = top * (0.82 - (depth / far) * 0.4);
    return { ridge, width: 1000, near: (depth + 1) / (far + 1), heights: scaled(logs, Math.min(...logs), Math.max(...logs), base, base + 0.14, COLUMNS) };
  });
  const ends = land.filter(({ ridge }) => ridge.front);
  const labelAt = spreadEnds(ends.map(({ heights }) => heights[heights.length - 1]), 0.13);

  return (
    <div className={cn("ui-landscape relative isolate overflow-hidden bg-(--landscape-sky) text-strong", className)}>
      <style href="ui-landscape" precedence="default">
        {".ui-landscape{--landscape-ground:var(--color-page);--landscape-sky:color-mix(in oklab,var(--primary) 7%,var(--landscape-ground));--landscape-ink:color-mix(in oklab,color-mix(in oklab,var(--primary) 45%,var(--color-strong)) 46%,var(--landscape-ground));--landscape-sun:oklch(from var(--warning) 0.84 0.11 h)}"}
      </style>
      <span
        aria-hidden
        className="absolute -z-10 size-16 sm:size-24 -translate-x-1/2 translate-y-1/2 rounded-full bg-(--landscape-sun)"
        style={{ left: `${sun[0] * 100}%`, bottom: `${sun[1] * 100}%` }}
      />
      <svg role="img" aria-label={summary} viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full">
        {land.map(({ ridge, heights, width, near }) => {
          const own = ridge.front && ridge.tone ? FILL[ridge.tone - 1] : null;
          const ink = own ? `color-mix(in oklab, ${own} 72%, var(--color-strong))` : `color-mix(in oklab, var(--landscape-ink) ${Math.round(45 + near * 55)}%, var(--landscape-ground))`;
          return (
            <g key={ridge.id}>
              {Array.from({ length: LAYERS }, (_, layer) => (
                <path
                  key={layer}
                  d={face(soften(heights, Math.round(layer * 1.6)), layer * LAYER_STEP, width)}
                  style={{ fill: `color-mix(in oklab, ${ink} ${Math.round(100 * 0.84 ** layer)}%, var(--landscape-ground))` }}
                />
              ))}
              {own ? <path d={edge(heights, width)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2} strokeLinejoin="round" style={{ stroke: own }} /> : null}
            </g>
          );
        })}
      </svg>
      {ends.map(({ ridge, heights }, i) => (
        <div key={ridge.id}>
          <span
            aria-hidden
            className={cn("absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-page", ridge.tone ? MARK[ridge.tone - 1] : "bg-strong")}
            style={{ left: `${end * 100}%`, bottom: `${heights[heights.length - 1] * 100}%` }}
          />
          {ridge.label ? (
            <p className="absolute ml-3 translate-y-1/2 rounded-lg bg-page px-2.5 py-1.5 text-small leading-tight whitespace-nowrap text-body" style={{ left: `min(${end * 100}%, 100% - 8rem)`, bottom: `${labelAt[i] * 100}%` }}>
              {ridge.label}
              {ridge.value ? <span className="block text-base font-semibold text-strong tabular-nums">{ridge.value}</span> : null}
            </p>
          ) : null}
        </div>
      ))}
      {children ? <div className="relative">{children}</div> : null}
    </div>
  );
}
