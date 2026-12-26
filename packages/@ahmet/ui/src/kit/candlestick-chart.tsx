// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "../utils";

/**
 * Mum grafiği: her dönem (gün, saat) için açılış, en yüksek, en düşük ve
 * kapanış (AYDK) tek bir mumda. Gövde açılışla kapanış arasını, fitil
 * dönemin uçlarını gösterir. Altında isteğe bağlı hacim çubukları, son
 * kapanışta yatay kesik çizgi ve etiketi, gezinince artı imleç.
 * Canlı Karo turu.
 *
 * NE ZAMAN: bir dönemin İÇİNDEKİ hareket de önemliyse (fiyat, kur, emtia,
 * gün içi yük/gecikme aralığı). NE ZAMAN DEĞİL: yalnız gidişat okunacaksa
 * `line-chart.tsx` / `area-chart.tsx` daha sakin; tek sayının küçük izi
 * için `sparkline.tsx`. 120'den fazla mum telefonda okunmaz: veriyi
 * çağıran seyreltir (günlük → haftalık).
 *
 * YALNIZ RENK DEĞİL: yükselen mum İÇİ BOŞ (çerçeve, `success`), düşen mum
 * DOLU (`danger`); açılış = kapanış ise ince yatay çizgi (`chart-ink`).
 * Gri baskıda ve renk körlüğünde yön gövdenin dolu/boş olmasından okunur.
 * Hacim çubukları aynı ayrımı taşır (boş/dolu).
 *
 * EKSEN SIFIRDAN BAŞLAMAZ: fiyat ekseni verinin en düşük ve en yükseğine
 * göre "yuvarlak" adımlarla kurulur (`priceTicks`); sıfır tabanlı eksende
 * mumlar çizgiye döner. Eksen SAĞDA (son fiyat etiketi son mumun yanında
 * durur), hacim ayrı bir şeritte ve kendi ölçeğinde.
 *
 * ÇİZİM SVG, `viewBox` ile esner (`preserveAspectRatio="none"` +
 * `non-scaling-stroke`): kap ölçülmez, sunucu ve istemci aynı HTML'i basar.
 * Eksen yazıları, imleç ve okuma satırı HTML (esnemede yamulmasınlar).
 *
 * OKUMA SATIRI ÜSTTE, BALON YOK: imleçteki (yoksa son) mumun tarihi ve
 * A / Y / D / K değerleri grafiğin üstündeki satırda; balon mumların
 * üstünü kapatmaz. Yatay imleç farede işaretçinin, klavyede kapanışın
 * hizasında durur ve sağ eksende fiyatını yazar.
 *
 * Etkileşim: fare, dokunma (`touch-action: pan-y`) ve klavye (odaklan,
 * ← → Home End, Esc). Erişilebilirlik: çizim `aria-hidden`; dönemin özeti
 * (ilk/son kapanış, değişim, uçlar) ve bütün mumlar `sr-only` özet + tablo;
 * klavyeyle seçilen mum canlı bölgede okunur. Giriş animasyonu yok;
 * imleç geçişi hareket azaltmada anında.
 *
 * Biçim `Intl.NumberFormatOptions` olarak gelir, fonksiyon değil (istemci
 * bileşenine sunucudan fonksiyon geçmez). `date` `YYYY-AA-GG` ise tr-TR
 * biçimlenir (UTC); başka bir metinse ("09:30") olduğu gibi yazılır.
 *
 *   <CandlestickChart
 *     title="Karo Endeksi Günlük"
 *     unit="₺"
 *     data={[
 *       { date: "2026-11-16", open: 102.4, high: 104.1, low: 101.8, close: 103.6, volume: 12400 },
 *       { date: "2026-11-17", open: 103.6, high: 105.2, low: 103.0, close: 104.8, volume: 15100 },
 *       { date: "2026-11-18", open: 104.8, high: 105.0, low: 102.2, close: 102.9, volume: 18300 },
 *       { date: "2026-11-19", open: 102.9, high: 103.9, low: 102.1, close: 103.4, volume: 9800 },
 *     ]}
 *   />
 */

export type Candle = {
  /** `YYYY-AA-GG` ya da hazır kısa etiket ("09:30"). */
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

const W = 600;
const H = 200;
const VH = 40;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const shortDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const toUTC = (iso: string) => {
  const [y, mo, d] = iso.split("-").map(Number);
  return Date.UTC(y, mo - 1, d);
};
const short = (date: string) => (ISO.test(date) ? shortDate.format(toUTC(date)).replace(".", "") : date);
const long = (date: string) => (ISO.test(date) ? longDate.format(toUTC(date)) : date);

/** Sıfırdan başlamayan "yuvarlak" eksen: 1, 2, 2,5, 5 × 10ⁿ adımlarla `min`i ve `max`ı kapsar. Saf. */
export function priceTicks(min: number, max: number, count = 4): number[] {
  if (!(max > min)) return [min - 1, min, min + 1];
  const raw = (max - min) / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((s) => s * pow >= raw) ?? 10) * pow;
  const from = Math.floor(min / step) * step;
  const to = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Math.round((from + i * step) * 1e6) / 1e6);
}

type Direction = "up" | "down" | "flat";
const directionOf = (c: Candle): Direction => (c.close > c.open ? "up" : c.close < c.open ? "down" : "flat");
const DIRECTION_TEXT: Record<Direction, string> = { up: "yükseldi", down: "düştü", flat: "değişmedi" };

export function CandlestickChart({
  data,
  title,
  valueFormat = { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  unit,
  volume = true,
  volumeUnit = "adet",
  lastPrice = true,
  height = "h-56",
  className,
}: {
  /** Eskiden yeniye sıralı mumlar. */
  data: readonly Candle[];
  /** Grafiğin, özetin ve tablonun adı: "Karo Endeksi Günlük". */
  title: string;
  /** Fiyat biçimi; varsayılan iki ondalık. */
  valueFormat?: Intl.NumberFormatOptions;
  /** Fiyatın ardına: "₺", "puan". */
  unit?: string;
  /** Hacim şeridi (veride `volume` varsa). */
  volume?: boolean;
  volumeUnit?: string;
  /** Son kapanışta yatay çizgi ve eksende etiketi. */
  lastPrice?: boolean;
  /** Fiyat alanının yüksekliği: Tailwind sınıfı. */
  height?: string;
  className?: string;
}) {
  const plot = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  // Yatay imlecin fiyatı: farede işaretçi, klavyede kapanış (null).
  const [hoverPrice, setHoverPrice] = useState<number | null>(null);
  const [live, setLive] = useState("");

  const price = new Intl.NumberFormat("tr-TR", valueFormat);
  const axis = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: valueFormat.maximumFractionDigits ?? 2 });
  const compact = new Intl.NumberFormat("tr-TR", { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
  const whole = new Intl.NumberFormat("tr-TR");
  const percent = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fmt = (v: number) => price.format(v) + (unit ? ` ${unit}` : "");

  const n = data.length;
  if (n === 0) return null;

  const ticks = priceTicks(Math.min(...data.map((c) => c.low)), Math.max(...data.map((c) => c.high)));
  const lo = ticks[0];
  const hi = ticks.at(-1)!;
  const span = hi - lo || 1;
  const y = (v: number) => H - ((v - lo) / span) * H;
  const top = (v: number) => (1 - (v - lo) / span) * 100;
  const slot = W / n;
  const body = Math.max(1, slot * 0.62);
  const cx = (i: number) => (i + 0.5) * slot;
  const pct = (i: number) => ((i + 0.5) / n) * 100;

  const hasVolume = volume && data.some((c) => typeof c.volume === "number");
  const maxVolume = Math.max(...data.map((c) => c.volume ?? 0), 1);

  const last = data[n - 1];
  const first = data[0];
  const lastDirection = directionOf(last);
  const change = first.open ? ((last.close - first.open) / first.open) * 100 : 0;
  const shown = data[active ?? n - 1];
  const shownDirection = directionOf(shown);
  const cross = active === null ? null : (hoverPrice ?? data[active].close);

  const describe = (c: Candle) =>
    `${long(c.date)}: açılış ${fmt(c.open)}, en yüksek ${fmt(c.high)}, en düşük ${fmt(c.low)}, kapanış ${fmt(c.close)}, ${DIRECTION_TEXT[directionOf(c)]}` +
    (hasVolume && typeof c.volume === "number" ? `, hacim ${whole.format(c.volume)} ${volumeUnit}` : "");

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width));
    setActive(Math.floor(ratio * n));
    const area = plot.current?.getBoundingClientRect();
    if (!area || event.clientY < area.top || event.clientY > area.bottom) return setHoverPrice(null);
    setHoverPrice(hi - ((event.clientY - area.top) / area.height) * span);
  }

  function leave() {
    setActive(null);
    setHoverPrice(null);
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let next: number | null = null;
    if (event.key in map) next = Math.min(n - 1, Math.max(0, (active ?? (map[event.key] > 0 ? n - 2 : n)) + map[event.key]));
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else if (event.key === "Escape") return leave();
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    setHoverPrice(null);
    setLive(describe(data[next]));
  }

  // X ekseni: en çok ~5 etiket, her biri kendi mumunun altında.
  const step = Math.max(1, Math.ceil(n / 5));
  const labelled = (i: number) => i % step === Math.floor(step / 2);

  const tone = { up: "text-success", down: "text-danger", flat: "text-strong" } as const;
  const sign = { up: "▲", down: "▼", flat: "■" } as const;

  return (
    <figure className={cn("w-full", className)}>
      <div className="sr-only">
        <p>
          {title}: {whole.format(n)} dönem, {long(first.date)} ile {long(last.date)} arası. Son kapanış {fmt(last.close)}, dönem başına göre{" "}
          {change > 0 ? "artış" : change < 0 ? "düşüş" : "değişim"} %{percent.format(Math.abs(change))}. En yüksek{" "}
          {fmt(Math.max(...data.map((c) => c.high)))}, en düşük {fmt(Math.min(...data.map((c) => c.low)))}.
        </p>
        {/* sr-only kap DIŞTA: <table> width: 1px'i yok sayar, uzun etiketle sayfayı yana taşırır. */}
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Dönem</th>
              <th scope="col">Açılış</th>
              <th scope="col">En Yüksek</th>
              <th scope="col">En Düşük</th>
              <th scope="col">Kapanış</th>
              {hasVolume ? <th scope="col">Hacim</th> : null}
            </tr>
          </thead>
          <tbody>
            {data.map((c, i) => (
              <tr key={c.date + i}>
                <th scope="row">{long(c.date)}</th>
                <td>{fmt(c.open)}</td>
                <td>{fmt(c.high)}</td>
                <td>{fmt(c.low)}</td>
                <td>{fmt(c.close)}</td>
                {hasVolume ? <td>{typeof c.volume === "number" ? `${whole.format(c.volume)} ${volumeUnit}` : "—"}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Okuma satırı: imleçteki (yoksa son) mum. */}
      <div aria-hidden data-readout className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-small tabular-nums">
        <span className="font-medium text-strong">{long(shown.date)}</span>
        {(
          [
            ["A", shown.open],
            ["Y", shown.high],
            ["D", shown.low],
            ["K", shown.close],
          ] as const
        ).map(([key, value]) => (
          <span key={key} className="whitespace-nowrap">
            <span className="text-muted">{key}</span>{" "}
            <span className={cn("font-semibold", key === "K" ? tone[shownDirection] : "text-strong")}>{price.format(value)}</span>
          </span>
        ))}
        {hasVolume && typeof shown.volume === "number" ? (
          <span className="whitespace-nowrap">
            <span className="text-muted">Hacim</span> <span className="font-semibold text-strong">{compact.format(shown.volume).replace(/\sB$/, " bin")}</span>
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex gap-2">
        <div className="min-w-0 flex-1">
          <div
            role="group"
            aria-label={`${title}: ok tuşlarıyla mumlar arasında gezin`}
            tabIndex={0}
            onKeyDown={onKey}
            onBlur={leave}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
            className="relative touch-pan-y rounded-sm select-none"
          >
            <div ref={plot} className={cn("relative", height)}>
              <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                {ticks.map((t) => (
                  <line key={t} x1={0} x2={W} y1={y(t)} y2={y(t)} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" className="stroke-line-soft" />
                ))}
                {data.map((c, i) => {
                  const direction = directionOf(c);
                  const x = cx(i);
                  const bodyTop = y(Math.max(c.open, c.close));
                  const bodyBottom = y(Math.min(c.open, c.close));
                  const stroke = direction === "up" ? "stroke-success" : direction === "down" ? "stroke-danger" : "stroke-chart-ink";
                  return (
                    <g key={c.date + i} className={stroke} strokeWidth={1.5} strokeLinecap="round">
                      {/* Fitil iki parça: içi boş gövdenin içinden geçmesin. */}
                      <line x1={x} x2={x} y1={y(c.high)} y2={bodyTop} vectorEffect="non-scaling-stroke" />
                      <line x1={x} x2={x} y1={bodyBottom} y2={y(c.low)} vectorEffect="non-scaling-stroke" />
                      {direction === "flat" ? (
                        <line x1={x - body / 2} x2={x + body / 2} y1={bodyTop} y2={bodyTop} vectorEffect="non-scaling-stroke" />
                      ) : (
                        <rect
                          x={x - body / 2}
                          y={bodyTop}
                          width={body}
                          height={Math.max(bodyBottom - bodyTop, 0.5)}
                          vectorEffect="non-scaling-stroke"
                          className={direction === "up" ? "fill-transparent" : "fill-danger"}
                        />
                      )}
                    </g>
                  );
                })}
                {lastPrice ? (
                  <line
                    x1={0}
                    x2={W}
                    y1={y(last.close)}
                    y2={y(last.close)}
                    strokeDasharray="5 4"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-chart-ink"
                  />
                ) : null}
              </svg>

              {/* Yatay imleç */}
              {cross !== null ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 h-px bg-line-strong"
                  style={{ top: `${Math.min(100, Math.max(0, top(cross)))}%` }}
                />
              ) : null}
            </div>

            {hasVolume ? (
              <svg aria-hidden viewBox={`0 0 ${W} ${VH}`} preserveAspectRatio="none" className="mt-2 block h-10 w-full">
                <line x1={0} x2={W} y1={VH} y2={VH} vectorEffect="non-scaling-stroke" className="stroke-line" />
                {data.map((c, i) => {
                  const h = ((c.volume ?? 0) / maxVolume) * (VH - 2);
                  if (h <= 0) return null;
                  const direction = directionOf(c);
                  return (
                    <rect
                      key={c.date + i}
                      x={cx(i) - body / 2}
                      y={VH - h}
                      width={body}
                      height={h}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                      className={
                        direction === "up"
                          ? "fill-success/15 stroke-success"
                          : direction === "down"
                            ? "fill-danger/60 stroke-danger"
                            : "fill-chart-track stroke-chart-ink"
                      }
                    />
                  );
                })}
              </svg>
            ) : null}

            {/* Dikey imleç: fiyat ve hacim şeridini birlikte keser; sıfır genişlik katman `left` ile kayar (tam genişlik katman sağ kenarda sayfayı taşırıyordu). */}
            {active !== null ? (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-0 transition-[left] duration-100 ease-out motion-reduce:transition-none"
                style={{ left: `${pct(active)}%` }}
              >
                <span className="absolute inset-y-0 left-0 w-px -translate-x-1/2 bg-line-strong" />
              </div>
            ) : null}
          </div>

          <div aria-hidden className="relative mt-2 h-4 text-micro text-muted">
            {data.map((c, i) =>
              labelled(i) ? (
                <span key={c.date + i} className="absolute top-0 -translate-x-1/2 whitespace-nowrap" style={{ left: `${pct(i)}%` }}>
                  {short(c.date)}
                </span>
              ) : null,
            )}
          </div>
        </div>

        {/* Fiyat ekseni sağda; son fiyat ve imleç etiketi burada. */}
        <div aria-hidden className={cn("relative w-14 shrink-0 text-micro text-muted tabular-nums", height)}>
          {ticks.map((t) => (
            <span key={t} className="absolute left-0 -translate-y-1/2" style={{ top: `${top(t)}%` }}>
              {axis.format(t)}
            </span>
          ))}
          {lastPrice ? (
            <span
              data-last-price
              className="absolute left-0 flex -translate-y-1/2 items-center gap-1 rounded-sm bg-overlay px-1 py-0.5 font-semibold whitespace-nowrap text-strong shadow-raised ring-1 ring-line"
              style={{ top: `${top(last.close)}%` }}
            >
              <span className={tone[lastDirection]}>{sign[lastDirection]}</span>
              {price.format(last.close)}
            </span>
          ) : null}
          {cross !== null ? (
            <span
              className="absolute left-0 -translate-y-1/2 rounded-sm bg-surface-raised px-1 py-0.5 font-semibold whitespace-nowrap text-strong ring-1 ring-line-strong"
              style={{ top: `${Math.min(100, Math.max(0, top(cross)))}%` }}
            >
              {price.format(cross)}
            </span>
          ) : null}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </figure>
  );
}
