// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ChevronDown, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../utils";
import type { Series } from "./chart-card";

/**
 * Bağlam ölçeri: sohbetin bağlam penceresinin ne kadarının dolduğu. Kapalıyken
 * küçük bir hap (halka + "%62"); basınca AYNI yüzey büyüyerek dökümü
 * gösterir: sistem, mesajlar, araç sonuçları, dosyalar ve kalan pay.
 * Canlı Karo turu.
 *
 * NE ZAMAN: uzun süren sohbet ve ajan oturumlarında, kullanıcı "neden
 * unutmaya başladı / neden özetledi" sorusunu sormadan önce. NE ZAMAN
 * DEĞİL: kota ya da depolama için `meter.tsx` (`SegmentedMeter`); tek
 * isteğin maliyeti için düz metin; her mesajın altına konmaz, sohbet
 * başına BİR tane (yazma alanının köşesi ya da başlık).
 *
 * SAYILARI UYGULAMA VERİR: bileşen token SAYMAZ, tahmin etmez. `parts`
 * modelin/sağlayıcının bildirdiği sayılardır; `used` verilmezse parçaların
 * toplamıdır. `max` modelin bağlam penceresi.
 *
 * EŞİKLER: %80'de `warning`, %95'te `danger` (`thresholds`). Renk tek işaret
 * değil: eşik aşılınca hapta uyarı ikonu çıkar, dökümde durum cümlesi
 * yazar ("Bağlam Dolmak Üzere") ve aynı metin `aria-valuetext`e eklenir.
 * `onCompact` verilirse dökümün altında "Özetle" eylemi görünür; özetlemeyi
 * uygulama yapar.
 *
 * `meter.tsx` İÇERİDE KULLANILMADI: o dosya headless katmana dayanır ve
 * yatay çubuktur; burada halka ve tek yüzeyde açılan döküm gerekiyor.
 * `role="meter"` elle kuruldu, bileşen kite girebilsin diye.
 *
 * YERLEŞİM: varsayılan akış içi (açılınca altındakini iter). `floating`
 * ile yüzey hapın köşesine tutunup ÜSTE açılır (`side`, `align`): yazma
 * alanının köşesinde düzeni oynatmaz; dışına basınca ve Esc ile kapanır.
 * Yüzey genişliği/yüksekliği canlandırılmaz; döküm opaklıkla belirir.
 *
 * Erişilebilirlik: halka `role="meter"` (`aria-valuenow/min/max`,
 * `aria-valuetext` "124.000 / 200.000 token, %62"); hap bir buton,
 * `aria-expanded` + `aria-controls`; döküm `dl`. Buton 44 px. Esc kapatır
 * ve odak butonda kalır.
 *
 *   <ContextMeter
 *     max={200000}
 *     onCompact={() => {}}
 *     parts={[
 *       { label: "Sistem", tokens: 4200 },
 *       { label: "Mesajlar", tokens: 61800 },
 *       { label: "Araç Sonuçları", tokens: 38400 },
 *       { label: "Dosyalar", tokens: 19600 },
 *     ]}
 *   />
 */

export type ContextPart = {
  /** Title Case: "Araç Sonuçları". */
  label: string;
  tokens: number;
  series?: Series;
};

type Level = "ok" | "warn" | "danger";

const DOT = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"] as const;
const RING: Record<Level, string> = { ok: "stroke-primary", warn: "stroke-warning", danger: "stroke-danger" };
const INK: Record<Level, string> = { ok: "text-strong", warn: "text-warning", danger: "text-danger" };
const R = 8;
const C = 2 * Math.PI * R;

const number = new Intl.NumberFormat("tr-TR");

export function ContextMeter({
  parts,
  max,
  used,
  label = "Bağlam Penceresi",
  unit = "token",
  remainingLabel = "Kalan",
  thresholds = { warn: 0.8, danger: 0.95 },
  statusText = { warn: "Bağlam Dolmak Üzere", danger: "Bağlam Neredeyse Dolu" },
  onCompact,
  compactLabel = "Özetle",
  compactHint = "Eski mesajlar kısa bir özete indirilir.",
  defaultOpen = false,
  floating = false,
  side = "top",
  align = "end",
  className,
}: {
  /** Dökümün kalemleri; sayılar uygulamadan. */
  parts: readonly ContextPart[];
  /** Bağlam penceresinin boyu. */
  max: number;
  /** Toplam kullanım; verilmezse `parts` toplamı. */
  used?: number;
  label?: string;
  unit?: string;
  remainingLabel?: string;
  /** Oran (0-1) eşikleri. */
  thresholds?: { warn: number; danger: number };
  statusText?: { warn: string; danger: string };
  /** Verilirse dökümde "Özetle" eylemi. */
  onCompact?: () => void;
  compactLabel?: string;
  compactHint?: string;
  defaultOpen?: boolean;
  /** Yüzey hapın köşesine tutunur, düzeni itmez. */
  floating?: boolean;
  side?: "top" | "bottom";
  align?: "start" | "end";
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);

  // Yüzen yüzey dışına basılınca kapanır.
  useEffect(() => {
    if (!open || !floating) return;
    const onDown = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, floating]);

  const total = used ?? parts.reduce((a, p) => a + p.tokens, 0);
  const ratio = max > 0 ? Math.min(1, Math.max(0, total / max)) : 0;
  const level: Level = ratio >= thresholds.danger ? "danger" : ratio >= thresholds.warn ? "warn" : "ok";
  const status = level === "ok" ? null : statusText[level];
  // Aşağı yuvarla: %99,6 "%100" diye yazılmasın.
  const percent = `%${Math.floor(ratio * 100)}`;
  const remaining = Math.max(0, max - total);
  const share = (v: number) => {
    const p = max > 0 ? (v / max) * 100 : 0;
    return p > 0 && p < 1 ? "<1" : String(Math.round(p));
  };
  const valueText = `${number.format(total)} / ${number.format(max)} ${unit}, ${percent}${status ? `, ${status}` : ""}`;

  // Yüzen ve üste açılan yüzeyde döküm hapın ÜSTÜNDE durur: ayırıcı çizgi alta geçer.
  const flipped = floating && side === "top";

  const pill = (
    <span className="relative flex min-h-11 items-center gap-2 px-3">
      <svg
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(total, max)}
        aria-valuetext={valueText}
        viewBox="0 0 20 20"
        className="size-5 shrink-0 -rotate-90"
      >
        <circle cx={10} cy={10} r={R} fill="none" strokeWidth={3} className="stroke-chart-track" />
        <circle
          cx={10}
          cy={10}
          r={R}
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${Math.max(ratio * C, 0.01)} ${C}`}
          className={cn("transition-[stroke-dasharray,stroke] duration-300 motion-reduce:transition-none", RING[level])}
        />
      </svg>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full text-small font-semibold text-strong tabular-nums outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
      >
        {status ? <TriangleAlert aria-hidden className={cn("size-3.5", INK[level])} /> : null}
        {percent}
        <span className="sr-only"> {label}, Dökümü Göster</span>
        <ChevronDown aria-hidden className={cn("size-3.5 text-muted transition-[rotate] duration-200", open && "rotate-180")} />
      </button>
    </span>
  );

  const panel = (
    <div id={`${id}-panel`} hidden={!open} className={cn("w-72 max-w-[calc(100vw-2rem)] px-3", flipped ? "pt-3" : "pb-3")}>
      <div className={cn("border-line-soft", flipped ? "border-b pb-3" : "border-t pt-3")}>
        <p className="text-small font-medium text-strong">{label}</p>
        <p className="mt-0.5 text-small text-muted tabular-nums">
          {number.format(total)} / {number.format(max)} {unit}
        </p>
        {status ? (
          <p className={cn("mt-1.5 flex items-center gap-1.5 text-small font-semibold", INK[level])}>
            <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
            {status}
          </p>
        ) : null}

        {/* Yığılı çubuk: parçalar + kalan iz. Okunan sayılar aşağıdaki dl'de. */}
        <div aria-hidden className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-chart-track">
          {parts.map((p, i) =>
            p.tokens > 0 ? (
              <span
                key={p.label}
                className={cn("h-full min-w-0.5 shrink-0", DOT[(p.series ?? ((i % 6) + 1)) - 1])}
                style={{ flexBasis: `${max > 0 ? Math.min(100, (p.tokens / max) * 100) : 0}%` }}
              />
            ) : null,
          )}
        </div>

        <dl className="mt-3 grid gap-1.5">
          {parts.map((p, i) => (
            <div key={p.label} className="grid grid-cols-[minmax(0,1fr)_auto_2.75rem] items-baseline gap-x-3 text-small">
              <dt className="flex min-w-0 items-center gap-2 text-body">
                <span aria-hidden className={cn("size-2 shrink-0 rounded-[3px]", DOT[(p.series ?? ((i % 6) + 1)) - 1])} />
                <span className="truncate">{p.label}</span>
              </dt>
              <dd className="text-right font-medium text-strong tabular-nums">{number.format(p.tokens)}</dd>
              <dd className="text-right text-muted tabular-nums">%{share(p.tokens)}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[minmax(0,1fr)_auto_2.75rem] items-baseline gap-x-3 border-t border-line-soft pt-1.5 text-small">
            <dt className="flex min-w-0 items-center gap-2 text-body">
              <span aria-hidden className="size-2 shrink-0 rounded-[3px] bg-chart-track ring-1 ring-line" />
              <span className="truncate">{remainingLabel}</span>
            </dt>
            <dd className="text-right font-medium text-strong tabular-nums">{number.format(remaining)}</dd>
            <dd className="text-right text-muted tabular-nums">%{share(remaining)}</dd>
          </div>
        </dl>

        {onCompact ? (
          <div className="mt-3 grid gap-1.5">
            <button
              type="button"
              onClick={onCompact}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-3 text-small font-semibold text-strong transition-[background-color,scale] duration-150 hover:bg-surface-raised active:scale-[0.97] motion-reduce:active:scale-100"
            >
              {compactLabel}
            </button>
            {compactHint ? <p className="text-micro text-muted">{compactHint}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );

  const surface = cn(
    "overflow-hidden bg-overlay ring-1 ring-line transition-shadow duration-200",
    open ? "rounded-xl shadow-floating" : "rounded-full shadow-raised",
  );

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    setOpen(false);
    root.current?.querySelector<HTMLElement>("button[aria-expanded]")?.focus();
  }

  if (!floating) {
    return (
      <div ref={root} data-level={level} onKeyDown={onKeyDown} className={cn("inline-block max-w-full align-top", className)}>
        <div className={surface}>
          {pill}
          {panel}
        </div>
      </div>
    );
  }

  // Yüzen: akışta görünmez bir hap yer tutar; asıl yüzey köşeye tutunur ve üste/alta büyür.
  return (
    <div ref={root} data-level={level} onKeyDown={onKeyDown} className={cn("relative inline-block align-top", className)}>
      <span aria-hidden className="invisible flex min-h-11 items-center gap-2 px-3 text-small font-semibold tabular-nums">
        <span className="size-5" />
        {status ? <span className="size-3.5" /> : null}
        {percent}
        <span className="size-3.5" />
      </span>
      <div
        className={cn(
          surface,
          "absolute z-30 flex",
          side === "top" ? "bottom-0 flex-col-reverse" : "top-0 flex-col",
          align === "end" ? "right-0 items-end" : "left-0 items-start",
        )}
      >
        {pill}
        {panel}
      </div>
    </div>
  );
}
