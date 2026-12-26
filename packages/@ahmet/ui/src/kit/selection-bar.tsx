// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Seçim çubuğu: tabloda ya da listede birden çok satır seçilince ekranın
 * altından yükselen toplu işlem adası ("3 talep seçildi · Bana Ata ·
 * Çözüldü · Arşivle"). Seçim yokken DOM'da yok; işlemler satırın kendi
 * menüsünde de durur (çubuk hızlandırıcıdır, tek yol değil).
 *
 * YÜKSELEN ADA (2026-11-18): beyaz kart (`bg-overlay`), katmanı gölge
 * (`shadow-modal`) ve ince çerçeve ayırır; koyu temada bir basamak açık gri
 * yüzey. Eskiden TERS adaydı (siyah zemin, beyaz metin, dolgulu kırmızı
 * hap): ekranın en ağır öğesi oluyor, seçili satırlardan çok dikkat
 * çekiyordu; kırmızı dolgu siyah üstünde sıradan bir işlemi alarm gibi
 * gösteriyordu (sahibi: "siyahlıktan emin olamadım"; mistakes.md #115'teki
 * siyah dolgu itirazı). Sayı rozeti paletin açık tonunda; yıkıcı eylem açık
 * kırmızı zeminde koyu kırmızı yazı (iki temada AA), dolgu değil.
 *
 * KLAVYE (WAI-ARIA toolbar): Tab çubuğa bir kez girer, ← → butonlar
 * arasında gezer; Escape seçimi bırakır. Sayı değişince gizli canlı bölge
 * "3 talep seçildi" der; butonlara odak zorla taşınmaz (kullanıcı satır
 * seçmeye devam ediyor olabilir).
 *
 * DAR EKRAN: kabından taşmaz. Telefonda iki satır: üstte sayı ve bırak,
 * altta işlemler (sığmazsa kendi içinde kayar); bırak butonu hep görünür.
 *
 * HAREKET: 16 px aşağıdan ve 0,96 ölçekten yayla gelir, sayı değişince
 * yeniden canlanmaz. Hareketi azaltanda yalnız solar (MotionConfig).
 *
 *   export function TicketSelection() {
 *     const [ids, setIds] = useState(["TLP-214", "TLP-209"]);
 *     return (
 *       <SelectionBar count={ids.length} noun="talep" onClear={() => setIds([])}>
 *         <SelectionAction icon={<Check />} onClick={() => setIds([])}>
 *           Çözüldü
 *         </SelectionAction>
 *         <SelectionAction tone="danger" icon={<Archive />} onClick={() => setIds([])}>
 *           Arşivle
 *         </SelectionAction>
 *       </SelectionBar>
 *     );
 *   }
 */

type SelectionBarProps = {
  count: number;
  /** Seçilen şeyin adı, küçük harf: "talep", "dosya". */
  noun?: string;
  onClear: () => void;
  children: ReactNode;
  /** `fixed` (varsayılan) ekranın altında; `sticky` kendi kabının altında. */
  position?: "fixed" | "sticky";
  className?: string;
};

export function SelectionBar({ count, noun = "öğe", onClear, children, position = "fixed", className }: SelectionBarProps) {
  const bar = useRef<HTMLDivElement>(null);

  // Sayı durulduktan 400 ms sonra bir kez okunur: Shift ile aralık seçmek
  // "1 seçildi, 2 seçildi, …" diye her adımı okutmasın.
  const [announced, setAnnounced] = useState(count);
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(count), 400);
    return () => window.clearTimeout(t);
  }, [count]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClear();
      return;
    }
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const buttons = [...(bar.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    event.preventDefault();
    buttons[(i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }

  return (
    <>
      <span role="status" className="sr-only">
        {announced > 0 ? `${announced} ${noun} seçildi` : ""}
      </span>
      <AnimatePresence>
        {count > 0 ? (
          <m.div
            key="bar"
            ref={bar}
            role="toolbar"
            aria-label={`Seçili ${noun} işlemleri`}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className={cn(
              "z-40 flex flex-wrap items-center gap-1 rounded-2xl bg-overlay p-1.5 text-strong shadow-modal ring-1 ring-line sm:flex-nowrap",
              position === "fixed"
                ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2"
                : "sticky bottom-4 mx-auto w-fit max-w-full",
              className,
            )}
          >
            <span className="flex shrink-0 items-center gap-2 py-1 pr-2 pl-2.5">
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-primary-wash px-1.5 text-small font-semibold text-primary-ink tabular-nums">{count}</span>
              <span className="text-base font-medium whitespace-nowrap">{noun} seçildi</span>
            </span>
            <span aria-hidden className="mx-1 hidden h-6 w-px shrink-0 bg-line sm:block" />
            <div className="order-last flex min-w-0 basis-full items-center gap-1 overflow-x-auto [scrollbar-width:none] sm:order-none sm:basis-auto">{children}</div>
            <span aria-hidden className="mx-1 hidden h-6 w-px shrink-0 bg-line sm:block" />
            <span className="ml-auto flex shrink-0 sm:ml-0">
              <SelectionAction onClick={onClear} icon={<X />} label="Seçimi Bırak" />
            </span>
          </m.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

type SelectionActionProps = {
  children?: ReactNode;
  icon?: ReactNode;
  onClick: () => void;
  tone?: "default" | "danger";
  /** Yalnız ikonlu butonda ad (zorunlu). */
  label?: string;
  disabled?: boolean;
};

export function SelectionAction({ children, icon, onClick, tone = "default", label, disabled }: SelectionActionProps) {
  const iconOnly = !children;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn(
        "inline-flex min-h-10 shrink-0 pointer-coarse:min-h-11 items-center gap-1.5 rounded-xl text-base font-medium whitespace-nowrap transition-[background-color,scale] duration-150 disabled:opacity-40 [&_svg]:size-4",
        // Basış boya bağlı: 40 px ikon .92, etiketli buton .97.
        iconOnly ? "w-10 pointer-coarse:w-11 justify-center active:scale-[0.92]" : "px-3 active:scale-[0.97]",
        tone === "danger" ? "bg-danger-wash text-danger hover:bg-danger/15" : "text-body hover:bg-surface hover:text-strong",
      )}
    >
      {icon}
      {children}
    </button>
  );
}
