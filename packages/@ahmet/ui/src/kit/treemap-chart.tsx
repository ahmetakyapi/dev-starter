// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils";
import type { Series } from "./chart-card";

/**
 * Karo haritası (treemap): bir bütünün kalemleri, alanı değeriyle ORANTILI
 * karolarda. Büyük kalem büyük karo; karoda ad, değer ve pay yüzdesi.
 * Canlı Karo turu.
 *
 * NE ZAMAN: 6-20 kalemli bir dağılımda "en büyük parçalar hangileri, kuyruk
 * ne kadar" sorusu (depolama, bütçe kalemleri, kategori cirosu, portföy).
 * NE ZAMAN DEĞİL: kesin sıralama ve kıyas için `bar-list.tsx` (alan
 * uzunluktan zor kıyaslanır); 2-5 parça için `ring-chart.tsx`; zaman
 * içinde değişim için `stacked-bar-chart.tsx`. Negatif değer çizilmez.
 *
 * DÜZEN "SQUARIFIED": kalemler büyükten küçüğe dizilir, her satır kısa
 * kenara yaslanır ve karolar olabildiğince kareye yakın tutulur
 * (`squarify`, saf ve test edilebilir). Düzen kabın GERÇEK en-boy oranına
 * göre kurulur: kap `ResizeObserver` ile ölçülür; ölçümden önce (sunucu
 * çizimi) 16:9 varsayılır, hidrasyon farkı olmaz.
 *
 * KÜÇÜK DİLİMLER "DİĞER": payı `minShare`in (varsayılan %2) altında kalan
 * kalemler tek karoda toplanır (iki ya da daha fazlaysa); içindekiler
 * ayrıntı balonunda ve listede sayılır. Okunmayan ve dokunulamayan toz
 * karolar oluşmaz. Kapatmak için `minShare={0}`.
 *
 * RENK ZEMİNDE YIKAMA, METİN `text-strong`: karo serinin `--chart-*`
 * renginin soluk yıkaması (iki temada AA), köşede aynı rengin dolu noktası.
 * Seri rengi kimliktir, büyüklük değil: büyüklüğü alan ve yazılı pay söyler.
 * Ad, değer ve pay sığdıkça gösterilir (önce pay, sonra değer, en son ad
 * gizlenir); gizlenen bilgi balonda ve butonun adında durur.
 *
 * VERİ DEĞİŞİNCE karolar yumuşak yer değiştirir: zemin `transform`
 * (kaydırma + ölçek) ile kayar ve boy değiştirir, yazı `transform` ile
 * kayar (düzen animasyonu değil, genişlik/yükseklik canlandırılmaz). Hareketi azaltan kullanıcıda geçiş anında.
 *
 * Erişilebilirlik: harita gerçek bir LİSTE (`ul` + ad); her karo bir buton,
 * adı "Görseller, 38,4 GB, pay %31". Tab ile büyükten küçüğe gezilir;
 * odak ve fare ayrıntı balonunu açar, dokunmada basınca açılır/kapanır,
 * Esc kapatır. `onSelect` verilirse basmak kalemi çağırana iletir.
 * Balon `aria-hidden` (aynı bilgi butonun adında).
 *
 *   <TreemapChart title="Depolama Dağılımı" unit="GB" items={[
 *     { label: "Görseller", value: 38.4 }, { label: "Videolar", value: 31 },
 *   ]} />
 */

export type TreemapItem = {
  label: string;
  value: number;
  /** Seri rengi (`--chart-N`); verilmezse sırayla. */
  series?: Series;
};

export type TreemapRect = { x: number; y: number; w: number; h: number };

/**
 * Squarified düzen: `values` (büyükten küçüğe, pozitif) `width × height`
 * alana yerleştirilir; dönen dikdörtgenler aynı sırada ve aynı birimde.
 * Her adımda satıra bir karo daha eklemek en kötü en-boy oranını
 * bozuyorsa satır kapatılır ve kalan alanın kısa kenarına yaslanır.
 */
export function squarify(values: readonly number[], width: number, height: number): TreemapRect[] {
  const total = values.reduce((a, v) => a + v, 0);
  if (!(total > 0) || !(width > 0) || !(height > 0)) return values.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
  const areas = values.map((v) => (v / total) * width * height);
  const out: TreemapRect[] = [];
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;

  const worst = (row: readonly number[], side: number) => {
    const sum = row.reduce((a, v) => a + v, 0);
    const max = Math.max(...row);
    const min = Math.min(...row);
    return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
  };

  const place = (row: readonly number[]) => {
    const sum = row.reduce((a, v) => a + v, 0);
    if (w >= h) {
      // Sol kenara sütun: karolar üstten alta.
      const cw = sum / h;
      let cy = y;
      for (const a of row) {
        out.push({ x, y: cy, w: cw, h: a / cw });
        cy += a / cw;
      }
      x += cw;
      w -= cw;
    } else {
      // Üst kenara satır: karolar soldan sağa.
      const rh = sum / w;
      let rx = x;
      for (const a of row) {
        out.push({ x: rx, y, w: a / rh, h: rh });
        rx += a / rh;
      }
      y += rh;
      h -= rh;
    }
  };

  let row: number[] = [];
  for (let i = 0; i < areas.length; ) {
    const side = Math.min(w, h);
    if (row.length === 0 || worst([...row, areas[i]], side) <= worst(row, side)) {
      row.push(areas[i]);
      i++;
    } else {
      place(row);
      row = [];
    }
  }
  if (row.length) place(row);
  return out;
}

type Tile = { key: string; label: string; value: number; series: Series | null; members: readonly TreemapItem[] };

/** Sıralar, pozitif olmayanları atar, küçük dilimleri "Diğer"de toplar. Saf. */
export function treemapTiles(items: readonly TreemapItem[], minShare: number, otherLabel: string): Tile[] {
  const sorted = items.filter((it) => it.value > 0).sort((a, b) => b.value - a.value);
  const total = sorted.reduce((a, it) => a + it.value, 0);
  const small = minShare > 0 ? sorted.filter((it) => it.value / total < minShare) : [];
  const grouped = small.length >= 2 ? new Set(small) : new Set<TreemapItem>();
  const tiles: Tile[] = sorted
    .filter((it) => !grouped.has(it))
    .map((it, i) => ({ key: it.label, label: it.label, value: it.value, series: it.series ?? (((i % 6) + 1) as Series), members: [] }));
  if (grouped.size) {
    tiles.push({ key: "__other", label: otherLabel, value: small.reduce((a, it) => a + it.value, 0), series: null, members: small });
    tiles.sort((a, b) => b.value - a.value);
  }
  return tiles;
}

const WASH = ["bg-chart-1/20", "bg-chart-2/20", "bg-chart-3/20", "bg-chart-4/20", "bg-chart-5/20", "bg-chart-6/20"] as const;
const DOT = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"] as const;
const SLIDE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

export function TreemapChart({
  items,
  title,
  valueFormat,
  unit,
  minShare = 0.02,
  otherLabel = "Diğer",
  height = "h-72",
  onSelect,
  className,
}: {
  /** Kalemler; sıra önemli değil (büyükten küçüğe dizilir). */
  items: readonly TreemapItem[];
  /** Listenin adı: "Depolama Dağılımı". */
  title: string;
  valueFormat?: Intl.NumberFormatOptions;
  /** Değerin ardına: "GB", "₺". */
  unit?: string;
  /** Bu payın altındaki kalemler "Diğer"de toplanır (0-1); 0 kapatır. */
  minShare?: number;
  otherLabel?: string;
  /** Harita yüksekliği: Tailwind sınıfı. */
  height?: string;
  /** Karoya basılınca; "Diğer" karosunda çağrılmaz. */
  onSelect?: (item: TreemapItem) => void;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  // Ölçümden önce 16:9; ilk çizim sunucuyla aynı.
  const [size, setSize] = useState({ w: 640, h: 360 });
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height: h } = entry.contentRect;
      if (width > 0 && h > 0) setSize((s) => (Math.abs(s.w - width) < 1 && Math.abs(s.h - h) < 1 ? s : { w: width, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const number = new Intl.NumberFormat("tr-TR", valueFormat);
  // Para simgesi başa ("₺209 bin"), birim sona ("38 GB").
  const fmt = (v: number) => (unit === "₺" ? `₺${number.format(v)}` : number.format(v) + (unit ? ` ${unit}` : ""));
  const tiles = treemapTiles(items, minShare, otherLabel);
  const total = tiles.reduce((a, t) => a + t.value, 0);
  const share = (v: number) => {
    const p = total ? (v / total) * 100 : 0;
    return p < 10 ? p.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) : String(Math.round(p));
  };
  const rects = squarify(
    tiles.map((t) => t.value),
    size.w,
    size.h,
  );
  const current = tiles.findIndex((t) => t.key === active);

  if (tiles.length === 0) return null;

  return (
    <figure className={cn("w-full", className)}>
      <div ref={frame} className={cn("relative w-full", height)} onKeyDown={(e) => e.key === "Escape" && setActive(null)}>
        {/* Zeminler: tam boy katman translate + scale ile yerine oturur (düzen tetiklemez);
            köşe yarıçapı ölçeğin tersiyle düzeltilir, karo her boyda aynı yuvarlaklıkta kalır. */}
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          {tiles.map((tile, i) => {
            const r = rects[i];
            const sx = Math.max(r.w - 2, 0.5) / size.w;
            const sy = Math.max(r.h - 2, 0.5) / size.h;
            return (
              <span
                key={tile.key}
                className={cn("absolute inset-0 origin-top-left transition-[transform,border-radius]", SLIDE, tile.series ? WASH[tile.series - 1] : "bg-chart-track")}
                style={{
                  transform: `translate(${(((r.x + 1) / size.w) * 100).toFixed(3)}%, ${(((r.y + 1) / size.h) * 100).toFixed(3)}%) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`,
                  borderRadius: `${(8 / sx).toFixed(2)}px / ${(8 / sy).toFixed(2)}px`,
                }}
              />
            );
          })}
        </div>

        <ul aria-label={title} role="list" className="absolute inset-0 overflow-hidden">
          {tiles.map((tile, i) => {
            const r = rects[i];
            const showLabel = r.w >= 56 && r.h >= 30;
            // Dar karoda nokta yerini ada bırakır: renk zaten zeminde, ad kesilmesin.
            const showDot = r.w >= 84;
            // A cut number is a wrong number ("4,1…"): it is written only where it fits (~7.4 px a digit).
            const showValue = showLabel && r.h >= 52 && r.w >= 18 + fmt(tile.value).length * 7.4;
            const showShare = showValue && r.h >= 74 && r.w >= 72;
            const item = tile.series ? items.find((it) => it.label === tile.label) : undefined;
            const name =
              `${tile.label}, ${fmt(tile.value)}, pay %${share(tile.value)}` +
              (tile.members.length ? `. İçindekiler: ${tile.members.map((mb) => `${mb.label} ${fmt(mb.value)}`).join(", ")}` : "");
            return (
              <li
                key={tile.key}
                className={cn("pointer-events-none absolute inset-0 transition-transform", SLIDE)}
                style={{ transform: `translate(${((r.x / size.w) * 100).toFixed(3)}%, ${((r.y / size.h) * 100).toFixed(3)}%)` }}
              >
                <button
                  type="button"
                  data-tile={tile.key}
                  onClick={() => {
                    setActive((a) => (a === tile.key && !onSelect ? null : tile.key));
                    if (item && onSelect) onSelect(item);
                  }}
                  onFocus={() => setActive(tile.key)}
                  onBlur={() => setActive((a) => (a === tile.key ? null : a))}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(tile.key)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setActive((a) => (a === tile.key ? null : a))}
                  className={cn(
                    "pointer-events-auto absolute top-px left-px flex flex-col items-stretch justify-start overflow-hidden rounded-lg p-2 text-left outline-offset-[-2px]",
                    active === tile.key && "ring-2 ring-line-strong ring-inset",
                  )}
                  style={{ width: `calc(${((r.w / size.w) * 100).toFixed(3)}% - 2px)`, height: `calc(${((r.h / size.h) * 100).toFixed(3)}% - 2px)` }}
                >
                  <span className="sr-only">{name}</span>
                  {showLabel ? (
                    <span aria-hidden className="flex min-w-0 items-center gap-1.5 text-small font-medium text-strong">
                      {tile.series && showDot ? <span className={cn("size-2 shrink-0 rounded-[3px]", DOT[tile.series - 1])} /> : null}
                      <span className="truncate">{tile.label}</span>
                    </span>
                  ) : null}
                  {showValue ? (
                    <span aria-hidden className="mt-0.5 block truncate text-base font-semibold text-strong tabular-nums">
                      {fmt(tile.value)}
                      {!showShare && r.w >= 148 ? <span className="ml-1.5 text-small font-normal text-body">%{share(tile.value)}</span> : null}
                    </span>
                  ) : null}
                  {showShare ? (
                    <span aria-hidden className="block text-small text-body tabular-nums">
                      %{share(tile.value)}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        {current >= 0 ? (
          <Detail
            rect={rects[current]}
            size={size}
            label={tiles[current].label}
            value={fmt(tiles[current].value)}
            share={share(tiles[current].value)}
            members={tiles[current].members.map((mb) => ({ label: mb.label, value: fmt(mb.value) }))}
          />
        ) : null}
      </div>
    </figure>
  );
}

/** Ayrıntı balonu: karonun üstünde, üst kenara yakınsa altında; yatayda kabın içinde kalır. */
function Detail({
  rect,
  size,
  label,
  value,
  share,
  members,
}: {
  rect: TreemapRect;
  size: { w: number; h: number };
  label: string;
  value: string;
  share: string;
  members: readonly { label: string; value: string }[];
}) {
  const center = ((rect.x + rect.w / 2) / size.w) * 100;
  const below = rect.y < 72;
  const align = center < 22 ? "translate-x-0" : center > 78 ? "-translate-x-full" : "-translate-x-1/2";
  const left = center < 22 ? (rect.x / size.w) * 100 : center > 78 ? ((rect.x + rect.w) / size.w) * 100 : center;
  return (
    <div
      aria-hidden
      data-detail
      className={cn(
        "pointer-events-none absolute z-20 max-w-64 rounded-md bg-overlay px-2.5 py-1.5 shadow-floating ring-1 ring-line",
        align,
        below ? "translate-y-1.5" : "-translate-y-[calc(100%+6px)]",
      )}
      style={{ left: `${left}%`, top: `${((below ? rect.y + Math.min(rect.h, 40) : rect.y) / size.h) * 100}%` }}
    >
      <p className="text-small font-semibold whitespace-nowrap text-strong">{label}</p>
      <p className="text-micro whitespace-nowrap text-muted tabular-nums">
        {value} · %{share}
      </p>
      {members.length ? (
        <ul className="mt-1 space-y-0.5 border-t border-line-soft pt-1">
          {members.map((mb) => (
            <li key={mb.label} className="flex justify-between gap-3 text-micro text-muted tabular-nums">
              <span className="truncate">{mb.label}</span>
              <span className="shrink-0 text-strong">{mb.value}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
