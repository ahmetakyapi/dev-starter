// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Angry, CircleCheck, Frown, Laugh, Meh, MessageSquareText, Smile, X, type LucideIcon } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Spinner } from "./spinner";
import { useDelayedFlag } from "./use-delayed-flag";
import { EASE } from "../variants";
import { cn } from "../utils";

/**
 * Geri bildirim kutusu: köşede duran küçük "Geri Bildirim" hapı tıklanınca
 * aynı köşeden büyüyerek kısa bir forma dönüşür: kademeli memnuniyet seçimi,
 * isteğe bağlı mesaj, gönder. Ürünün her sayfasında, kullanıcıyı akışından
 * çıkarmadan görüş toplamak için.
 *
 * NE ZAMAN DEĞİL: destek talebi (yanıt beklenen iş) ayrı bir form ve kayıt
 * numarası ister. Tek bir içeriğe tepki için `reactions` ya da `rating`;
 * çok sorulu anket için `quick-poll` ya da tam sayfa form. Sayfa başına TEK
 * kutu: iki köşede iki kutu kullanıcıyı sıkıştırır. `corner-mascot` ile aynı
 * köşeye konmaz.
 *
 * NASIL ÇALIŞIR: hap ve form aynı kabın iki halidir; form hapın köşesinden
 * 0.9 ölçekten büyür (hareket azaltmada yalnız solar); kapanış anlıktır:
 * hap ile form bir an bile yan yana durmaz. `onSubmit` bir
 * Promise döndürür: beklerken alanlar kilitlenir ve buton "Gönderiliyor"
 * der; çözülünce teşekkür görünür ve `successDuration` sonra kutu
 * kendiliğinden kapanır; reddedilirse hata satırı çıkar, yazılanlar durur
 * ve buton "Yeniden Dene" olur. Kutuyu kapatmak taslağı SİLMEZ (yanlışlıkla
 * Escape yazdığını götürmesin); taslak yalnız başarılı gönderimde temizlenir.
 * Puan ya da mesajdan en az biri dolmadan gönderilmez.
 *
 * ERİŞİLEBİLİRLİK: form `role="dialog"` (kipsiz: sayfa kullanılmaya devam
 * eder, odak hapsedilmez) ve başlığıyla adlanır. Açılınca odak ilk puana
 * gider; Escape kapatır ve odak hapa döner. Puanlar yerel radyo grubudur:
 * oklar gezer, her kademenin adı okunur ("Çok İyi"). İkonlar `lucide`
 * yüzleridir, emoji değil; seçim yalnız renkle değil dolgu karoyla ayrılır.
 * Teşekkür `role="status"`, hata `role="alert"`. Hedefler 44 piksel.
 *
 * KONUM: varsayılan `position: fixed`, sağ alt köşe (`placement`), güvenli
 * alan payıyla. `inline` verilirse akış içinde çizilir (ayar sayfası, kart
 * altı, belge sonu).
 *
 *   <FeedbackWidget onSubmit={(data) => sendFeedback(data)} />
 *
 * Canlı Karo turu (yalnız davranış ve yapı).
 */

export type FeedbackData = { rating: number | null; message: string };

type Scale = 3 | 4 | 5;

type FeedbackWidgetProps = {
  onSubmit: (data: FeedbackData) => Promise<unknown>;
  /** Memnuniyet kademesi sayısı. */
  scale?: Scale;
  triggerLabel?: string;
  title?: string;
  ratingLabel?: string;
  /** Kademe adları, kötüden iyiye; `scale` kadar öğe. */
  ratingLabels?: readonly string[];
  messageLabel?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
  submittingLabel?: string;
  retryLabel?: string;
  closeLabel?: string;
  successTitle?: string;
  successText?: string;
  errorText?: string;
  /** Teşekkürden sonra kendiliğinden kapanma süresi (ms). */
  successDuration?: number;
  placement?: "bottom-right" | "bottom-left";
  /** Akış içinde çiz (`position: fixed` yerine). */
  inline?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

const FACES: Record<Scale, { Icon: LucideIcon; label: string }[]> = {
  3: [
    { Icon: Frown, label: "Kötü" },
    { Icon: Meh, label: "Orta" },
    { Icon: Smile, label: "İyi" },
  ],
  4: [
    { Icon: Angry, label: "Çok Kötü" },
    { Icon: Frown, label: "Kötü" },
    { Icon: Smile, label: "İyi" },
    { Icon: Laugh, label: "Çok İyi" },
  ],
  5: [
    { Icon: Angry, label: "Çok Kötü" },
    { Icon: Frown, label: "Kötü" },
    { Icon: Meh, label: "Orta" },
    { Icon: Smile, label: "İyi" },
    { Icon: Laugh, label: "Çok İyi" },
  ],
};

type Status = "idle" | "submitting" | "success" | "error";

export function FeedbackWidget({
  onSubmit,
  scale = 5,
  triggerLabel = "Geri Bildirim",
  title = "Görüşünü Paylaş",
  ratingLabel = "Deneyimin Nasıldı?",
  ratingLabels,
  messageLabel = "Mesajın",
  messagePlaceholder = "Neyi daha iyi yapabiliriz?",
  submitLabel = "Geri Bildirimi Gönder",
  submittingLabel = "Gönderiliyor",
  retryLabel = "Yeniden Dene",
  closeLabel = "Geri Bildirimi Kapat",
  successTitle = "Teşekkürler",
  successText = "Görüşün ekibe ulaştı.",
  errorText = "Gönderilemedi. Bağlantını kontrol edip yeniden dene.",
  successDuration = 2400,
  placement = "bottom-right",
  inline = false,
  defaultOpen = false,
  onOpenChange,
  className,
}: FeedbackWidgetProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const messageId = `${id}-message`;
  const reduce = useReducedMotion();

  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState<Status>("idle");
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(defaultOpen);
  const alive = useRef(true);
  const faces = FACES[scale];
  const busy = status === "submitting";
  // Buton içi spinner 100 ms sonra, çıktıysa en az 500 ms.
  const spinning = useDelayedFlag(busy, 100, 500);
  const canSend = !busy && (rating !== null || message.trim() !== "");
  const right = placement === "bottom-right";

  function change(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Açılınca odak ilk puana (seçiliyse ona); kapanınca hapa geri. `defaultOpen`
  // ile ilk çizimde açıksa odak çalınmaz: sayfa o kutuya kayardı (ölçüldü).
  const mounted = useRef(false);
  useEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    if (open && first) {
      wasOpen.current = open;
      return;
    }
    if (open) {
      const first = panel.current?.querySelector<HTMLInputElement>("input[type=radio]:checked, input[type=radio]");
      (first ?? panel.current)?.focus();
    } else if (wasOpen.current && (!document.activeElement || document.activeElement === document.body)) { // davranis-ok: odağın kapanan panelle kaybolup kaybolmadığı
      // Panel kaldırılınca içindeki odak gövdeye düşer: o zaman hapa döner. Kullanıcı bu
      // arada başka bir alana geçtiyse odağı ondan alınmaz.
      trigger.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  // `onOpenChange` kimliği değişse de teşekkür sayacı yeniden başlamasın.
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  // Teşekkür kendiliğinden kapanır; taslak burada temizlenir.
  useEffect(() => {
    if (status !== "success") return;
    const timer = setTimeout(() => {
      setStatus("idle");
      setRating(null);
      setMessage("");
      setOpen(false);
      onOpenChangeRef.current?.(false);
    }, successDuration);
    return () => clearTimeout(timer);
  }, [status, successDuration]);

  function close() {
    if (status === "success") {
      setStatus("idle");
      setRating(null);
      setMessage("");
    }
    change(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    setStatus("submitting");
    try {
      await onSubmit({ rating, message: message.trim() });
      if (alive.current) setStatus("success");
    } catch {
      if (alive.current) setStatus("error");
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    close();
  }

  const origin = right ? "bottom right" : "bottom left";

  return (
    <div
      className={cn(
        inline
          ? "relative flex w-full max-w-sm flex-col"
          : "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex max-w-[calc(100vw-2rem)] flex-col",
        inline ? "items-start" : right ? "right-4 items-end sm:right-6" : "left-4 items-start sm:left-6",
        className,
      )}
    >
      <button
        ref={trigger}
        type="button"
        hidden={open}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => change(true)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-overlay pr-4 pl-3.5 text-small font-semibold text-strong shadow-floating transition-[background-color,scale] duration-150 hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:scale-[0.97] motion-reduce:active:scale-100"
      >
        <MessageSquareText aria-hidden className="size-4 text-primary-ink" />
        {triggerLabel}
      </button>

      {open ? (
          <m.div
            ref={panel}
            role="dialog"
            aria-labelledby={titleId}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.24, ease: EASE }}
            style={{ transformOrigin: origin }}
            className="w-[min(22rem,calc(100vw-2rem))] max-w-full rounded-xl border border-line bg-overlay p-4 shadow-modal outline-none" /* davranis-ok: kap programla odaklanır; halka içteki denetimlerde */
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="pt-1 text-base font-semibold text-strong">
                {title}
              </h2>
              <button
                type="button"
                aria-label={closeLabel}
                onClick={close}
                className="-mt-1.5 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:text-strong focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-line-focus"
              >
                <X aria-hidden className="size-4" strokeWidth={2.25} />
              </button>
            </div>

            {status === "success" ? (
              <div role="status" className="grid justify-items-center gap-1 px-2 pt-3 pb-5 text-center">
                <CircleCheck aria-hidden className="mb-1 size-8 text-success" />
                <p className="text-base font-semibold text-strong">{successTitle}</p>
                <p className="text-small text-body">{successText}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-2 grid gap-3.5" noValidate>
                <fieldset disabled={busy} className="grid min-w-0 gap-2">
                  <legend className="mb-2 text-small font-medium text-body">{ratingLabel}</legend>
                  <div className="flex gap-1.5">
                    {faces.map(({ Icon, label }, index) => {
                      const name = ratingLabels?.[index] ?? label;
                      const value = index + 1;
                      return (
                        <label
                          key={value}
                          title={name}
                          className="relative grid h-11 flex-1 cursor-pointer place-items-center rounded-lg bg-surface text-body transition-colors hover:text-strong has-checked:bg-primary-wash has-checked:text-primary-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-focus has-disabled:cursor-default has-disabled:opacity-60"
                        >
                          <input
                            type="radio"
                            name={`${id}-rating`}
                            value={value}
                            checked={rating === value}
                            onChange={() => setRating(value)}
                            aria-label={name}
                            className="absolute inset-0 cursor-pointer appearance-none rounded-lg outline-none" /* davranis-ok: halka etikette (has-focus-visible) */
                          />
                          <Icon aria-hidden className="pointer-events-none size-6" strokeWidth={rating === value ? 2.25 : 1.75} />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-1.5">
                  <label htmlFor={messageId} className="text-small font-medium text-body">
                    {messageLabel}
                  </label>
                  <textarea
                    id={messageId}
                    rows={3}
                    value={message}
                    disabled={busy}
                    placeholder={messagePlaceholder}
                    onChange={(event) => setMessage(event.target.value)}
                    className="min-h-20 w-full resize-none rounded-md border border-line-strong bg-surface-sunken px-3 py-2 text-base text-strong shadow-well outline-none transition-[border-color,box-shadow] placeholder:text-muted focus-visible:border-line-focus focus-visible:shadow-focus focus-visible:outline-2 focus-visible:outline-line-focus disabled:opacity-60"
                  />
                </div>

                {status === "error" ? (
                  <p role="alert" className="rounded-md bg-danger-wash px-3 py-2 text-small text-strong">
                    {errorText}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={!canSend}
                  aria-busy={busy || undefined}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-cta px-4 text-small font-semibold text-on-brand shadow-cta transition-[opacity,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:scale-[0.97] disabled:cursor-default disabled:opacity-50 motion-reduce:active:scale-100"
                >
                  {spinning ? <Spinner size="sm" tone="current" label={null} /> : null}
                  {busy ? submittingLabel : status === "error" ? retryLabel : submitLabel}
                </button>
              </form>
            )}
          </m.div>
      ) : null}
    </div>
  );
}
