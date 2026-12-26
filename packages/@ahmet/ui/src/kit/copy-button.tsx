// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Panoya kopyala. Sonuç İKİ yoldan söylenir: ikon dağişir (gören için) ve
 * görünmez bir canlı bölge "Kopyalandı" der (ekran okuyucu için). Yalnızca
 * ikonun değişmesi, ekran okuyucu kullanıcısına hiçbir şey söylemez.
 *
 * Pano izni yoksa (güvensiz bağlam, iframe, reddedilmiş izin) sessizce
 * başarılı görünmez: "Kopyalanamadı" der. Dürüst geri bildirim.
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): ikon durum değişince yerinde döner:
 * eski ikon kaybolur, yenisi 0,85'ten ölçeklenip belirir (`key` her durumda
 * yeni öğe, giriş CSS anahtar karesiyle). Metinli buton beyaz karo; ikon
 * buton üzerine gelince yumuşak gri.
 *
 * GENİŞLİK DEĞİŞMEZ (metinli buton): bekleme ve sonuç yüzleri aynı ızgara
 * hücresinde üst üste durur, en geniş olanı butonun boyunu verir;
 * "Bağlantıyı Kopyala" "Kopyalandı"ya dönünce komşular kaymaz.
 *
 * BİRİNCİL VE BAŞARI DOLGUSU (Randevu Akışı turu, 19 Aralık 2026):
 * `tone="primary"` ekranın tek asıl eylemi kopyalamaksa (`bg-cta`).
 * `copiedFill` başarıda buton yeşile döner (`bg-success text-page`, iki
 * temada AA), `resetAfter` sonra eski haline. `onCopied(button)` yalnız
 * BAŞARILI kopyada çağrılır; başarı dalgası (`success-bloom`) buradan
 * bağlanır: `onCopied={(button) => bloom({ origin: button })}`.
 *
 * `children` verilirse metinli buton, verilmezse yalnızca ikon (44 piksel).
 *
 * Kullanım:
 *
 *   <CopyButton value="https://ornek.com/davet/7k2m" copiedLabel="Bağlantı Kopyalandı">
 *     Davet Bağlantısını Kopyala
 *   </CopyButton>
 */

/** Onayın ekranda kalma süresi. */
const RESET_AFTER = 1600;

const POP = `@keyframes ui-pop { from { opacity: 0; scale: 0.85; } }`;

type Status = "idle" | "copied" | "failed";

type CopyButtonProps = {
  value: string;
  /** İkon butonun adı ve metinli butonun varsayılan metni. */
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  children?: ReactNode;
  /** Metinli butonun zemini: `default` beyaz karo, `primary` ekranın asıl eylemi. */
  tone?: "default" | "primary";
  /** Başarıda buton yeşil dolguya döner (yalnız metinli buton). */
  copiedFill?: boolean;
  /** Başarılı kopyadan sonra, butonun kendisiyle (başarı dalgasının kaynağı). */
  onCopied?: (button: HTMLButtonElement) => void;
  /** Sonuç yüzünün kalma süresi, ms. */
  resetAfter?: number;
  className?: string;
};

export function CopyButton({
  value,
  label = "Kopyala",
  copiedLabel = "Kopyalandı",
  failedLabel = "Kopyalanamadı",
  children,
  tone = "default",
  copiedFill = false,
  onCopied,
  resetAfter = RESET_AFTER,
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    let next: Status = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    setStatus(next);
    if (next === "copied") onCopied?.(button);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), resetAfter);
  }

  const Glyph = status === "copied" ? Check : status === "failed" ? X : Copy;
  const message = status === "copied" ? copiedLabel : status === "failed" ? failedLabel : "";
  const iconOnly = children === undefined;
  const filled = copiedFill && status === "copied" && !iconOnly;
  const glyphClass = "animate-[ui-pop_200ms_var(--ease-brand)]";

  return (
    <>
      <style href="ui-copy-button" precedence="default">
        {POP}
      </style>
      <button
        type="button"
        onClick={copy}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
        className={cn(
          "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md text-body transition-[background-color,color,scale,filter] duration-150 [&_svg]:size-4",
          iconOnly
            ? "min-w-11 active:scale-[0.92] hover:bg-surface-raised hover:text-strong pointer-fine:min-h-9 pointer-fine:min-w-9"
            : tone === "primary"
              ? "border border-transparent bg-cta px-3.5 text-base font-medium text-on-brand shadow-cta active:scale-[0.97] hover:brightness-110"
              : "border border-line bg-overlay px-3 text-small font-semibold shadow-raised active:scale-[0.97] hover:bg-surface hover:text-strong",
          // On the filled button the check says it; green on the brand colour cannot be read.
          status === "copied" && !filled && (iconOnly || tone !== "primary") && "text-success hover:text-success",
          filled && "bg-success bg-none text-page shadow-none hover:bg-success hover:text-page",
          status === "failed" && (iconOnly || tone !== "primary") && "text-danger hover:text-danger",
          className,
        )}
      >
        {iconOnly ? (
          <Glyph key={status} aria-hidden strokeWidth={1.75} className={glyphClass} />
        ) : (
          <span className="inline-grid place-items-center">
            <span aria-hidden={status !== "idle" || undefined} className={cn("inline-flex items-center gap-2 [grid-area:1/1]", status !== "idle" && "invisible")}>
              <Copy key={status} aria-hidden strokeWidth={1.75} className={glyphClass} />
              {children}
            </span>
            <span aria-hidden={status === "idle" || undefined} className={cn("inline-flex items-center gap-2 [grid-area:1/1]", status === "idle" && "invisible")}>
              <Glyph key={status} aria-hidden strokeWidth={filled ? 2.5 : 1.75} className={glyphClass} />
              {message || copiedLabel}
            </span>
          </span>
        )}
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}
