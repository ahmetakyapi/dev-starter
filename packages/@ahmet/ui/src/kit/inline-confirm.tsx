// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, RotateCcw, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Spinner } from "./spinner";
import { cn } from "../utils";

/**
 * Yerinde onay: "Sil" butonu aynı yerde soruya döner ("Proje silinsin mi?
 * Vazgeç / Sil"). Satırda, araç çubuğunda, ayar listesinde: diyaloğun akışı
 * kesmesine değmeyen ama ikinci bakışı hak eden eylem.
 *
 * HANGİSİ: sonucu bir cümleye sığıyorsa bu; bir paragraf ya da yazarak onay
 * istiyorsa `confirm` diyaloğu (`dialog.tsx`); soruya yer yoksa
 * `hold-button.tsx`; geri alınabiliyorsa hiç sorma, "Geri Al" bildirimi ver.
 *
 * KAZARA ONAY YOK: soru açılınca odak "Vazgeç"e gider (basılı kalan Enter
 * silmez) ve ilk 250 ms'lik tıklama yok sayılır (çift tıklama onay sayılmaz).
 * Escape ve dışarı basmak vazgeçer; odak ilk butona döner. Kendiliğinden
 * kapanan bir sayaç yok: yavaş okuyanın elinden soruyu almaz.
 *
 * SÖZ VEREN İŞ: `onConfirm` Promise dönerse onay butonu bekler (odak yerinde
 * kalır, `aria-busy`); düşerse aynı yerde "Yeniden Dene" der, renk tek işaret
 * değildir. Sonuç `role="status"` ile duyurulur. Dar yerde soru alta sarar.
 *
 *   <InlineConfirm question="Proje silinsin mi?" confirmLabel="Sil" doneLabel="Silindi" onConfirm={() => remove(id)}>
 *     Projeyi Sil
 *   </InlineConfirm>
 */

const GUARD_MS = 250;
const DONE_MS = 1600;
const FACE = `@keyframes ui-inline-confirm { from { opacity: 0; translate: 8px 0; } }`;
const BTN =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md px-3 text-small font-semibold whitespace-nowrap transition-[scale,background-color,color] duration-150 active:scale-[0.97] aria-disabled:cursor-default aria-disabled:active:scale-100 pointer-fine:min-h-9";

type Phase = "idle" | "asking" | "busy" | "failed" | "done";

type InlineConfirmProps = {
  children: ReactNode;
  /** Nesneyi adıyla sor: "Gece Harmanı silinsin mi?", "Emin misin?" değil. */
  question: string;
  /** Eylemin kendisi: "Sil", "Evet" değil. */
  confirmLabel: string;
  onConfirm: () => void | Promise<unknown>;
  cancelLabel?: string;
  doneLabel?: string;
  failedLabel?: string;
  tone?: "danger" | "neutral";
  /** `soft` zeminli buton; `plain` yalnız yazı (yorum altı gibi sessiz yer). */
  look?: "soft" | "plain";
  /** Tetik butonunun ikonu. */
  icon?: LucideIcon;
  /** Tetik butonunun adı, metni satırı ayırt etmiyorsa. Görünen metinle BAŞLAR:
      "İptal Et: Üretim Sunucusu" ("iptal et" yetmez, İ küçülünce eşleşmez). */
  label?: string;
  disabled?: boolean;
  className?: string;
};

export function InlineConfirm({
  children,
  question,
  confirmLabel,
  onConfirm,
  cancelLabel = "Vazgeç",
  doneLabel = "Tamamlandı",
  failedLabel = "Olmadı, tekrar dene",
  tone = "danger",
  look = "soft",
  icon: Icon,
  label,
  disabled = false,
  className,
}: InlineConfirmProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const box = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const openedAt = useRef(0);
  const returnFocus = useRef(false);
  const open = phase === "asking" || phase === "busy" || phase === "failed";

  useEffect(() => {
    if (phase === "asking") cancel.current?.focus();
    if ((phase === "idle" || phase === "done") && returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
    if (phase !== "done") return;
    const timer = window.setTimeout(() => setPhase("idle"), DONE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "asking" && phase !== "failed") return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setPhase("idle");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [phase]);

  function close(next: Phase) {
    returnFocus.current = box.current?.contains(document.activeElement) ?? false;
    setPhase(next);
  }

  async function confirm(event: MouseEvent) {
    if (phase === "busy" || event.timeStamp - openedAt.current < GUARD_MS) return;
    setPhase("busy");
    try {
      await onConfirm();
      close("done");
    } catch {
      setPhase("failed");
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || phase === "busy") return;
    // Üstteki pencere de kapanmasın: Escape önce soruyu kapatır.
    event.stopPropagation();
    close("idle");
  }

  const danger = tone === "danger";
  return (
    <span ref={box} className={cn("inline-flex max-w-full", className)}>
      <style href="ui-inline-confirm" precedence="default">
        {FACE}
      </style>
      {open ? (
        <span
          role="group"
          aria-label={question}
          onKeyDown={onKeyDown}
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg bg-overlay p-1 shadow-raised ring-1 ring-line motion-safe:animate-[ui-inline-confirm_200ms_var(--ease-brand)]"
        >
          <span className={cn("grow px-2 py-1 text-small font-semibold", phase === "failed" ? "text-danger" : "text-strong")}>
            {phase === "failed" ? failedLabel : question}
          </span>
          {/* İki buton birlikte sarar ve satırı eşit doldurur: dar yerde "Sil" tek başına alta düşmez. */}
          <span className="flex grow items-center gap-1 *:grow">
            <button
              ref={cancel}
              type="button"
              aria-disabled={phase === "busy" || undefined}
              onClick={() => (phase === "busy" ? undefined : close("idle"))}
              className={cn(BTN, "bg-surface-raised text-strong hover:bg-surface-sunken")}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              aria-busy={phase === "busy" || undefined}
              aria-disabled={phase === "busy" || undefined}
              onClick={confirm}
              className={cn(BTN, danger ? "bg-danger text-on-primary" : "bg-cta text-on-brand")}
            >
              {phase === "busy" ? <Spinner size="sm" tone="current" label={null} /> : null}
              {phase === "failed" ? <RotateCcw aria-hidden className="size-4" strokeWidth={2.25} /> : null}
              {phase === "failed" ? "Yeniden Dene" : confirmLabel}
            </button>
          </span>
        </span>
      ) : (
        <button
          ref={trigger}
          type="button"
          aria-label={phase === "done" ? undefined : label}
          disabled={disabled}
          onClick={(event) => {
            if (phase !== "idle") return;
            openedAt.current = event.timeStamp;
            setPhase("asking");
          }}
          className={cn(
            BTN,
            "disabled:opacity-50",
            phase === "done"
              ? "bg-success-wash text-success"
              : look === "plain"
                ? danger
                  ? "px-2 text-danger hover:bg-danger-wash"
                  : "px-2 text-body hover:bg-surface-raised hover:text-strong"
                : danger
                  ? "bg-danger-wash text-danger hover:ring-1 hover:ring-danger/30"
                  : "bg-surface-raised text-strong hover:bg-surface-sunken",
          )}
        >
          {phase === "done" ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
          {phase !== "done" && Icon ? <Icon aria-hidden className="size-4" strokeWidth={2} /> : null}
          {phase === "done" ? doneLabel : children}
        </button>
      )}
      <span role="status" className="sr-only">
        {phase === "done" ? doneLabel : phase === "failed" ? failedLabel : ""}
      </span>
    </span>
  );
}
