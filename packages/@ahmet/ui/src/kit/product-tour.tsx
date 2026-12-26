// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";

/**
 * Ürün turu: yeni kullanıcıya ekranın önemli parçalarını sırayla gösterir.
 * Sayfa karartılır, hedef öğe bir "pencere" ile açıkta kalır; yanında kısa
 * başlık + bir cümle, "2 / 4", Geri ve sıradaki adımı söyleyen buton. Dört-beş adımı geçme: uzun
 * tur okunmaz, atlanır. Tur bir kez gösterilir; tekrar açma yolu (bir
 * "Turu Başlat" butonu) ekranda kalır.
 *
 * HEDEF `data-tour` ya da seçici: `target: "ozet"` → `[data-tour="ozet"]`;
 * `target: "a[href*=inbox]"` gibi seçici de olur. Bulunamayan adım
 * atlanır (ekran değişmiş olabilir).
 *
 * PENCERE tek bir sabit kutu: `box-shadow` ile çevresi karartılır, hedef
 * karartmanın DIŞINDA kalır. Konum ve boy adımlar arasında 300 ms ile kayar;
 * bu tek öğe ve kısa bir geçiş, düzen hesabı yalnız onda. Hedef önce
 * görünür alana kaydırılır, ölçü kaydırma bitince (`scrollend`, yedek
 * zamanlayıcı) ve boyut değişince yeniden alınır.
 *
 * KART bir diyalog (`role="dialog"`, ad başlık): açılınca odak karta
 * gelir, Tab kartın içinde döner, ← → adım değiştirir, Escape turu kapatır
 * ve odak turu açan öğeye döner. Telefonda kart ekranın altına yaslanır.
 * Karartma tıklamayı yutar: tur sırasında sayfa kazara değişmez.
 *
 *   export function DashboardTour() {
 *     const [open, setOpen] = useState(false);
 *     return (
 *       <div className="grid justify-items-start gap-3">
 *         <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-lg border border-line px-4 text-small font-medium text-strong">
 *           Turu Başlat
 *         </button>
 *         <p data-tour="ozet" className="text-strong">Bu ay 42 kayıt açıldı.</p>
 *         <p data-tour="rapor" className="text-strong">Haftalık rapor her pazartesi hazırlanır.</p>
 *         <ProductTour
 *           open={open}
 *           onOpenChange={setOpen}
 *           steps={[
 *             { target: "ozet", title: "Özet", body: "Ayın sayıları burada görünür." },
 *             { target: "rapor", title: "Rapor", body: "Raporun hazırlanma gününü buradan takip et." },
 *           ]}
 *         />
 *       </div>
 *     );
 *   }
 */

export type TourStep = { target: string; title: string; body: string };

/* Açan öğe: Safari (macOS) tıklanan butona odak VERMEZ; `activeElement`
   gövde kalır ve kapanışta odak sayfanın başına düşerdi. Son basılan
   odaklanabilir öğe yakalama evresinde saklanır, odak yoksa o kullanılır. */
let lastPressed: HTMLElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button, a[href], [role='button'], [tabindex]") : null;
      if (target) lastPressed = target;
    },
    true,
  );
}
function openerOf(): HTMLElement | null {
  const active = document.activeElement; // davranis-ok: Safari yedeği aşağıda (lastPressed)
  if (active instanceof HTMLElement && active !== document.body) return active;
  return lastPressed?.isConnected ? lastPressed : null;
}

type ProductTourProps = {
  steps: readonly TourStep[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gösterilecek adım kalmayınca "Turu Bitir"e basılınca (Escape ya da Geç ile kapatmada değil). */
  onFinish?: () => void;
  /** Turun adı (ekran okuyucu): "Pano Turu". */
  label?: string;
};

type Box = { top: number; left: number; width: number; height: number };

const PAD = 8;
const find = (target: string) =>
  document.querySelector<HTMLElement>(/^[a-z0-9-]+$/i.test(target) ? `[data-tour="${target}"]` : target);
/** `from`dan sonra hedefi sayfada olan ilk adım; yoksa -1. */
const nextWithTarget = (steps: ProductTourProps["steps"], from: number) =>
  steps.findIndex((s, i) => i > from && find(s.target) !== null);
/** `from`dan önce hedefi sayfada olan en yakın adım; yoksa -1. */
function previousWithTarget(steps: ProductTourProps["steps"], from: number) {
  for (let i = from - 1; i >= 0; i--) if (find(steps[i].target)) return i;
  return -1;
}

export function ProductTour({ steps, open, onOpenChange, onFinish, label = "Ürün Turu" }: ProductTourProps) {
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [vw, setVw] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const step = steps[index];

  const measure = useCallback(() => {
    if (!step) return;
    const el = find(step.target);
    setVw(window.innerWidth);
    if (!el) {
      setBox(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, [step]);

  // Açılış: açanı hatırla, ilk adıma dön. Kapanış: odağı geri ver.
  // Durum sıfırlaması çizim sırasında; odak (DOM) efektte.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setIndex(0);
    else setBox(null);
  }
  useEffect(() => {
    if (open) opener.current = openerOf();
    else opener.current?.focus?.();
  }, [open]);

  // Adım değişince hedefi görünür alana getir, kaydırma bitince ölç.
  useLayoutEffect(() => {
    if (!open || !step) return;
    const el = find(step.target);
    if (!el) {
      // Hedef yok: bir kare bekle (geç çizilen hedef yetişsin), hâlâ yoksa adımı atla;
      // sonrasında hedefi olan adım kalmadıysa turu kapat.
      const frame = requestAnimationFrame(() => {
        if (find(step.target)) return measure();
        const following = nextWithTarget(steps, index);
        if (following === -1) onOpenChange(false);
        else setIndex(following);
      });
      return () => cancelAnimationFrame(frame);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    // İlk ölçüm de gözlemciden gelir: `observe` ilk çağrısını boyamadan önce yapar.
    const done = () => measure();
    window.addEventListener("scrollend", done, { capture: true, passive: true });
    const fallback = window.setTimeout(done, 450);
    const ro = new ResizeObserver(done);
    ro.observe(el);
    window.addEventListener("resize", done);
    return () => {
      window.removeEventListener("scrollend", done, { capture: true });
      window.removeEventListener("resize", done);
      window.clearTimeout(fallback);
      ro.disconnect();
    };
  }, [open, step, index, steps, measure, onOpenChange]);

  useEffect(() => {
    if (open) card.current?.focus();
  }, [open, index]);

  function next() {
    const following = nextWithTarget(steps, index);
    if (following !== -1) return setIndex(following);
    // Kalan adımların hedefi sayfada yoksa da tur bitmiştir.
    onFinish?.();
    onOpenChange(false);
  }

  function back() {
    const before = previousWithTarget(steps, index);
    if (before !== -1) setIndex(before);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onOpenChange(false);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      back();
    } else if (event.key === "Tab") {
      const items = [...(card.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === card.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  if (!open || !step || typeof document === "undefined") return null;

  // Kart: yer varsa hedefin altına, yoksa üstüne; telefonda alta yaslı.
  const narrow = vw > 0 && vw < 640;
  const below = box ? window.innerHeight - (box.top + box.height) > 220 : true;
  const cardStyle: CSSProperties | undefined =
    narrow || !box
      ? undefined
      : {
          top: below ? box.top + box.height + 12 : undefined,
          bottom: below ? undefined : window.innerHeight - box.top + 12,
          left: Math.min(Math.max(16, box.left), vw - 16 - 352),
        };
  const titleId = `tour-title-${index}`;
  // Hedefi olmayan adım sayılmaz: buton gerçekten gidilecek adımı söyler.
  const following = nextWithTarget(steps, index);
  const canGoBack = previousWithTarget(steps, index) !== -1;

  return createPortal(
    <div className="fixed inset-0 z-[90]">
      {/* Karartma: tıklamayı yutar. Pencere varsa karartmayı o çizer. */}
      <div aria-hidden className={cn("absolute inset-0", box ? "bg-transparent" : "bg-scrim")} />
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-xl outline-2 outline-offset-0 outline-primary transition-[top,left,width,height] duration-300 ease-(--ease-brand) motion-reduce:transition-none"
          style={{ ...box, boxShadow: "0 0 0 200vmax var(--scrim)" }}
        />
      ) : null}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-body`}
        aria-roledescription={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        style={cardStyle}
        className={cn(
          "fixed w-[min(22rem,calc(100vw-2rem))] rounded-2xl bg-overlay p-5 text-body shadow-modal outline-none", /* davranis-ok: kart programla odaklanır; halka içteki butonlarda */
          narrow || !box ? "inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] mx-auto w-auto max-w-md" : "",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-small text-muted tabular-nums">
            {index + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Turu Kapat"
            className="-mt-2.5 -mr-2.5 grid size-11 place-items-center rounded-full pointer-fine:-mt-1.5 pointer-fine:-mr-1.5 pointer-fine:size-9 text-muted transition-colors hover:bg-surface-raised hover:text-strong"
          >
            <X aria-hidden className="size-4" strokeWidth={2} />
          </button>
        </div>
        <h2 id={titleId} className="mt-1 text-title font-semibold text-strong">
          {step.title}
        </h2>
        <p id={`${titleId}-body`} className="mt-1.5 text-base">
          {step.body}
        </p>
        {/* Uzun başlıkta butonlar noktaların altına iner, orada da sığmayan ad kısalır. */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div aria-hidden className="flex shrink-0 gap-1">
            {steps.map((s, i) => (
              <span key={s.title} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", i === index ? "w-4 bg-primary" : "w-1.5 bg-line-strong")} /* davranis-ok: adım noktası etkin olunca uzar; 6 px'lik tek öğe */ />
            ))}
          </div>
          <div className="ml-auto flex max-w-full min-w-0 gap-2">
            {canGoBack ? (
              <button
                type="button"
                onClick={back}
                className="min-h-11 shrink-0 rounded-full px-3 pointer-fine:min-h-10 text-base font-medium text-body transition-colors hover:bg-surface-raised hover:text-strong"
              >
                Geri
              </button>
            ) : null}
            <button
              type="button"
              onClick={next}
              className="min-h-11 min-w-0 rounded-full bg-primary px-4 pointer-fine:min-h-10 text-base font-semibold text-on-primary shadow-cta transition-[background-color,scale] duration-150 hover:bg-primary-hover active:scale-[0.97]"
            >
              <span className="block truncate">{following === -1 ? "Turu Bitir" : `Sırada: ${steps[following].title}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
