// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { m, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import {
  createContext,
  useContext,
  useId,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Spinner } from "./spinner";
import { useDelayedFlag } from "./use-delayed-flag";
import { EASE, exitOf } from "../variants";
import { cn } from "../utils";

/**
 * Adım akışı: kurulum ve ilk karşılama ekranlarının kabuğu ve geçiş motoru.
 * Solda içerik sütunu, sağda gri önizleme paneli, altta sabit eylem çubuğu
 * (ikincil solda, birincil sağda). Adım değişince bütün ekran birlikte
 * buğulanıp gider, yeni adımın parçaları yukarıdan aşağı sırayla buğudan
 * çıkar; başlık aynı yerde çapraz geçer. Randevu Akışı turu (19 Aralık
 * 2026).
 *
 * KULLANIM:
 *
 *   export function AccountSetup() {
 *     const [step, setStep] = useState(0);
 *     return (
 *       <StepFlow step={step} total={2} onStepChange={setStep} label="Hesap Kurulumu">
 *         <StepLayout
 *           brand={<span className="text-base font-semibold text-strong">Hesap Kurulumu</span>}
 *           bar={
 *             step === 0 ? (
 *               <StepAction to={1}>Ekibini Davet Et</StepAction>
 *             ) : (
 *               <>
 *                 <StepBack />
 *                 <StepAction arrow={false} onClick={() => setStep(0)}>Kurulumu Bitir</StepAction>
 *               </>
 *             )
 *           }
 *         >
 *           <StepHeading>{step === 0 ? "Deponu Adlandır" : "Ekibini Davet Et"}</StepHeading>
 *           <StepItem order={1}>
 *             <p className="text-base text-muted">{step === 0 ? "Siparişler bu adla etiketlenir." : "Davet bağlantısı e-posta ile gider."}</p>
 *           </StepItem>
 *         </StepLayout>
 *       </StepFlow>
 *     );
 *   }
 *
 * Çubukta bekleyen iş varsa `StepAction task={…}` ile verilir: iş sürerken
 * spinner görünür, bitince bir sonraki adıma geçilir.
 *
 * `step` ve `onStepChange` çağıranındır (adresle ya da durumla sürülür).
 * `StepLayout`un üç bölgesi (içerik, önizleme, çubuk) ve başlık sağı ayrı
 * `StepFrame`lerdir; dördü aynı bağlamdan okuduğu için birlikte geçer.
 * Kendi düzenini kuracaksan bölgeleri `StepFrame` ile sar. `useStepFlow()`
 * adımı, bekleme durumunu, `goTo` ve `back`i verir.
 *
 * NE ZAMAN DEĞİL: sayfa içindeki kısa sihirbaz kartı (`setup-card`), adım
 * göstergesi (`stepper`, `step-rail`), sekmeli ayar (`tabs`). Bu kabuk
 * ekranın tamamıdır; panelin içine konmaz. Adımlar arasında geri dönülüyorsa
 * her adımın durumu çağıranda tutulur: geçişte çıkan adım bir an donmuş
 * haliyle kalır, sonra sökülür.
 *
 * HAREKET (ölçülen, saniye):
 *   Buton beklemesi   iş varsa etiket solar, ortada spinner: 0,1 sn sonra
 *                     çıkar, çıktıysa en az 0,5 sn kalır (`useDelayedFlag`
 *                     100 / 500); adım spinner süresini bekler.
 *   Çıkış             bütün bölgeler birlikte: blur 0 → 8 px, opaklık → 0,
 *                     `exitOf(0.32)` = 0,176 sn, `--ease-brand-in`.
 *   Başlık çaprazı    yeni başlık çıkış bitmeden 0,06 sn önce aynı yerde
 *                     buğudan çıkmaya başlar (kısa süre üst üste).
 *   Giriş             her öğe blur 4 px → 0, y 6 → 0, opaklık; 0,32 sn,
 *                     `--ease-brand`. Kademe `STEP_STAGGER` = 0,05 sn, en
 *                     çok `STEP_MAX_STAGGER_STEPS` = 6 kademe (toplam
 *                     ≤ 0,30 sn); 6.'dan sonraki öğeler son kademede
 *                     birlikte gelir. Liste kuralı (kademe ≤ 0,24 sn)
 *                     burada biraz esner: adım geçişi sayfa düzeyinde bağlam
 *                     değişimidir, ama yine de uzun bekletmez.
 *   Önizleme kartı    `StepCard`: önce boş kart (yalnız opaklık, 0,24 sn),
 *                     içeriği üç kademe (0,15 sn) sonra aynı buğulu girişle.
 *   Çubuk             birincil eylem en son kademede belirir.
 *   Toplam            ~0,6–0,75 sn.
 *   İlk açılış        girişsiz (kart ve panel içinde sayfa yüklenirken
 *                     oynamaz); ekran boyu kabukta `animateFirst`.
 *   Hareket azaltma   çıkış 0,1 sn, giriş 0,15 sn; yalnız opaklık, kademe yok.
 *
 * ERİŞİLEBİLİRLİK: kök `section` + `aria-label`. Adım değişince görünmez
 * `aria-live="polite"` bölgesi "Adım 3 / 8" der (`announce` ile
 * değiştirilir; ilk açılışta susar). Geçiş bitince odak yeni adımın
 * başlığına (`StepHeading`, `tabIndex={-1}`) taşınır: adım butonla ya da
 * `back` ile değiştiyse, ya da odak zaten akışın içindeyse. Kendi kendine
 * oynayan gösterimde odak çalınmaz. Çıkan katman `inert` + `aria-hidden`:
 * Tab ve ekran okuyucu yalnız yeni adımı görür. Bekleyen birincil buton
 * `aria-busy`, ikinci basışı yutar; etiketi erişilebilir adda kalır (yalnız
 * görünüşü solar). Telefonda önizleme içeriğin altına iner, çubuk ekranın
 * altına yapışır; hiçbir şey yatay taşmaz.
 */

/** Tek öğenin giriş süresi, saniye. */
export const STEP_ENTER = 0.32;
/** Öğeler arası kademe, saniye. */
export const STEP_STAGGER = 0.05;
/** Kademe tavanı: 6. kademeden sonrası son kademede birlikte gelir. */
export const STEP_MAX_STAGGER_STEPS = 6;

const EXIT = exitOf(STEP_ENTER);
const EXIT_S = EXIT.duration ?? 0.18;
/** Başlık çaprazı: yeni başlık eski başlık bitmeden bu kadar önce başlar. */
const CROSS_S = 0.06;
const ENTER_AT = Math.max(0, EXIT_S - CROSS_S);
const REDUCED_EXIT_S = 0.1;
const REDUCED_ENTER_S = 0.15;
/** Buton içi spinner (davranış zanaatı § 2): 100 ms sonra, en az 500 ms. */
const SPIN_DELAY = 100;
const SPIN_MIN = 500;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

type StepFlowContextValue = {
  step: number;
  total: number;
  /** Birincil eylemin işi sürüyor (gösterge gecikse de hemen true). */
  busy: boolean;
  /** Buton içi spinner görünsün mü (100 / 500 kuralı). */
  spinning: boolean;
  /** Bekleyen işi başlatan eylemin kimliği (spinner yalnız onda döner). */
  pending: string | null;
  reduced: boolean;
  /** İlk adım, henüz geçiş olmadı ve `animateFirst` kapalı: öğeler girişsiz çizilir. */
  still: boolean;
  /** İş varsa bekler, spinner alt sınırını gözetir, sonra adımı değiştirir. */
  goTo: (to: number, task?: () => unknown, source?: string) => Promise<void>;
  back: () => void;
  canBack: boolean;
};

const StepFlowContext = createContext<StepFlowContextValue | null>(null);
/** Çıkan katmanın içindeki öğeler giriş oynatmaz, olduğu gibi solar. */
const LeavingContext = createContext(false);

export function useStepFlow(): StepFlowContextValue {
  const value = useContext(StepFlowContext);
  if (!value) throw new Error("useStepFlow yalnız <StepFlow> içinde kullanılır.");
  return value;
}

const defaultAnnounce = (step: number, total: number) => `Adım ${step + 1} / ${total}`;

type StepFlowProps = {
  /** Gösterilen adım, 0'dan başlar. */
  step: number;
  /** Adım sayısı (duyuru ve `back` sınırı için). */
  total: number;
  onStepChange: (to: number) => void;
  /** Bölgenin adı: "Hesap Kurulumu". */
  label: string;
  /** Adım değişince okunan cümle. Varsayılan "Adım X / Y". */
  announce?: (step: number, total: number) => string;
  /** `back` bu adımın altına inmez. */
  minStep?: number;
  /** İlk açılışta da kademeli giriş (ekran boyu kabuk). Kapalıyken ilk adım
   *  olduğu gibi çizilir; panel ya da kart içinde akış sayfa yüklenirken oynamaz. */
  animateFirst?: boolean;
  children: ReactNode;
  className?: string;
};

export function StepFlow({ step, total, onStepChange, label, announce = defaultAnnounce, minStep = 0, animateFirst = false, children, className }: StepFlowProps) {
  const reduced = useReducedMotion() ?? false;
  // İlk geçiş, adımın değiştiği çizimde işaretlenir (etkide değil): yeni
  // adımın öğeleri bu çizimde kurulur ve girişlerini oynatmalıdır.
  const [startStep] = useState(step);
  const [moved, setMoved] = useState(false);
  if (!moved && step !== startStep) setMoved(true);
  const still = !moved && (!animateFirst || reduced); // reduced motion: the first paint is never faded
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const spinning = useDelayedFlag(busy, SPIN_DELAY, SPIN_MIN);
  const [message, setMessage] = useState("");
  const root = useRef<HTMLElement>(null);
  const run = useRef(0);
  const userMove = useRef(false);
  const focusInside = useRef(false);
  const shownStep = useRef(step);
  const change = useRef(onStepChange);

  useLayoutEffect(() => {
    change.current = onStepChange;
  });

  useEffect(
    () => () => {
      run.current += 1; // sökülen akışın bekleyen işi adım yazmasın
    },
    [],
  );

  // Odak akışın içinde mi: dışarıdaki bir öğeye geçince false. Katman `inert`
  // olunca odak `body`ye düşer (relatedTarget yok); bu "çıktı" sayılmaz.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onIn = () => {
      focusInside.current = true;
    };
    const onOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && !el.contains(next)) focusInside.current = false;
    };
    el.addEventListener("focusin", onIn);
    el.addEventListener("focusout", onOut);
    return () => {
      el.removeEventListener("focusin", onIn);
      el.removeEventListener("focusout", onOut);
    };
  }, []);

  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    setMessage(announce(step, total));
    const moveFocus = userMove.current || focusInside.current;
    userMove.current = false;
    if (!moveFocus) return;
    const timer = window.setTimeout(
      () => {
        // Kullanıcı yeni adımda bir alana çoktan geçtiyse odağı geri çekme:
        // yazarken başlığa sıçramak harf kaybettirir.
        const layer = root.current?.querySelector<HTMLElement>('[data-step-layer="current"]');
        if (layer?.contains(document.activeElement)) return;
        layer?.querySelector<HTMLElement>("[data-step-heading]")?.focus();
      },
      (reduced ? REDUCED_EXIT_S : EXIT_S) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [step, total, announce, reduced]);

  const value = useMemo<StepFlowContextValue>(() => {
    async function goTo(to: number, task?: () => unknown, source?: string) {
      if (busy) return;
      const mine = ++run.current;
      if (task) {
        setBusy(true);
        setPending(source ?? null);
        const started = performance.now();
        try {
          await task();
        } catch {
          if (mine === run.current) {
            setBusy(false);
            setPending(null);
          }
          return;
        }
        // Spinner çıktıysa alt sınırını doldurmadan adım değişmez.
        const elapsed = performance.now() - started;
        if (elapsed > SPIN_DELAY && elapsed < SPIN_DELAY + SPIN_MIN) await wait(SPIN_DELAY + SPIN_MIN - elapsed);
      }
      if (mine !== run.current) return;
      userMove.current = true;
      change.current(to);
      setBusy(false);
      setPending(null);
    }
    return {
      step,
      total,
      busy,
      spinning,
      pending,
      reduced,
      still,
      goTo,
      back: () => {
        if (busy || step <= minStep) return;
        run.current += 1;
        userMove.current = true;
        change.current(step - 1);
      },
      canBack: step > minStep,
    };
  }, [step, total, busy, spinning, pending, reduced, still, minStep]);

  return (
    <StepFlowContext.Provider value={value}>
      <section ref={root} aria-label={label} className={cn("relative", className)}>
        {children}
        <p aria-live="polite" data-step-announce="" className="sr-only">
          {message}
        </p>
      </section>
    </StepFlowContext.Provider>
  );
}

type Snapshot = { step: number; node: ReactNode };

/**
 * Bir bölgenin geçişi: adım değişince eski içerik aynı hücrede donar ve
 * buğulanıp gider, yenisi altında girer. Eski katman ANAHTARIYLA korunur:
 * yeniden kurulmaz, iç durumu (oynayan sohbet, yazılan metin) son haliyle
 * solar.
 */
export function StepFrame({ children, className }: { children: ReactNode; className?: string }) {
  const { step, reduced } = useStepFlow();
  const [shown, setShown] = useState<Snapshot>({ step, node: children });
  const [leaving, setLeaving] = useState<Snapshot | null>(null);

  // Adım değiştiği çizimde eski düğüm hemen yakalanır: arada bir kare bile
  // eski katman sökülmesin (sökülürse durumunu kaybeder, yeniden oynar).
  if (shown.step !== step) setLeaving(shown);
  if (shown.step !== step || !Object.is(shown.node, children)) setShown({ step, node: children });

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(null), (reduced ? REDUCED_EXIT_S : EXIT_S) * 1000);
    return () => window.clearTimeout(timer);
  }, [leaving, reduced]);

  return (
    <div className={cn("grid min-w-0", className)}>
      {leaving && leaving.step !== step ? (
        <Layer key={`step-${leaving.step}`} leaving>
          {leaving.node}
        </Layer>
      ) : null}
      <Layer key={`step-${step}`}>{children}</Layer>
    </div>
  );
}

function Layer({ leaving = false, children }: { leaving?: boolean; children: ReactNode }) {
  const { reduced } = useStepFlow();
  return (
    <LeavingContext.Provider value={leaving}>
      <m.div
        data-step-layer={leaving ? "leaving" : "current"}
        aria-hidden={leaving || undefined}
        inert={leaving || undefined}
        initial={false}
        animate={leaving ? (reduced ? { opacity: 0 } : { opacity: 0, filter: ["blur(0px)", "blur(8px)"] }) : { opacity: 1 }}
        transition={reduced ? { duration: REDUCED_EXIT_S } : EXIT}
        className={cn("min-w-0 [grid-area:1/1]", leaving && "pointer-events-none")}
      >
        {children}
      </m.div>
    </LeavingContext.Provider>
  );
}

const delayOf = (order: number) => ENTER_AT + Math.min(Math.max(order, 0), STEP_MAX_STAGGER_STEPS) * STEP_STAGGER;

type StepItemProps = {
  /** Kademe sırası: 0 başlık, yukarıdan aşağı artar; 6'dan sonrası 6 sayılır. */
  order?: number;
  as?: "div" | "li";
  className?: string;
  children: ReactNode;
};

/** Adımın kademeli giren parçası. */
export function StepItem({ order = 0, as = "div", className, children }: StepItemProps) {
  const leaving = useContext(LeavingContext);
  const { reduced, still } = useStepFlow();
  const Tag = as === "li" ? m.li : m.div;
  return (
    <Tag
      initial={leaving || still ? false : reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
      // Bittikten sonra `filter` kalkar: kalsaydı sabit konumlu alt öğeler için kap olurdu.
      animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
      transition={reduced ? { duration: REDUCED_ENTER_S } : { duration: STEP_ENTER, ease: EASE, delay: delayOf(order) }}
      className={className}
    >
      {children}
    </Tag>
  );
}

type StepHeadingProps = {
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  /** Başlığın altındaki tek satır açıklama (cümle düzeni). */
  description?: ReactNode;
  /** `page` ekran başlığı (kabukta), `section` kart ya da panel içindeki akış. */
  size?: "page" | "section";
  className?: string;
};

/** Adımın başlığı: kademe 0, geçişten sonra odak buraya gelir. */
export function StepHeading({ children, as: Tag = "h1", description, size = "page", className }: StepHeadingProps) {
  return (
    <StepItem order={0} className={className}>
      <Tag
        tabIndex={-1}
        data-step-heading=""
        className={cn(
          "font-medium text-balance text-strong outline-none", // davranis-ok: tabIndex -1 başlık yalnız programla odaklanır, sekme durağı değil; halka gürültü olurdu
          size === "page" ? "text-heading lg:text-[1.75rem] lg:leading-tight" : "text-title",
        )}
      >
        {children}
      </Tag>
      {description ? <p className={cn("text-base text-muted", size === "page" ? "mt-2" : "mt-1")}>{description}</p> : null}
    </StepItem>
  );
}

type StepCardProps = {
  order?: number;
  className?: string;
  /** İç dolgu ve düzen; kartın kendisi `className`. */
  bodyClassName?: string;
  children: ReactNode;
};

/** Önizleme kartı: önce boş kart, içeriği kısa süre sonra buğudan çıkar. */
export function StepCard({ order = 1, className, bodyClassName, children }: StepCardProps) {
  const leaving = useContext(LeavingContext);
  const { reduced, still } = useStepFlow();
  return (
    <m.div
      initial={leaving || still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? { duration: REDUCED_ENTER_S } : { duration: 0.24, ease: EASE, delay: delayOf(order) }}
      className={cn("rounded-xl bg-overlay shadow-raised ring-1 ring-line-soft", className)}
    >
      <StepItem order={order + 3} className={bodyClassName}>
        {children}
      </StepItem>
    </m.div>
  );
}

type StepActionProps = {
  children: ReactNode;
  /** Gidilecek adım. Verilmezse yalnız `onClick` çalışır. */
  to?: number;
  /** Adım değişmeden önce beklenen iş (kaydet, doğrula). Reddederse adım kalır. */
  task?: () => unknown;
  onClick?: () => void;
  /** Sağdaki ok. */
  arrow?: boolean;
  disabled?: boolean;
  /** Kademe; çubukta varsayılan son kademe (en son belirir). */
  order?: number;
  className?: string;
};

/** Çubuğun birincil eylemi: tek renk (`bg-cta`), bekleyince ortada spinner, genişlik değişmez. */
export function StepAction({ children, to, task, onClick, arrow = true, disabled = false, order = STEP_MAX_STAGGER_STEPS, className }: StepActionProps) {
  const { busy, spinning: anySpinning, pending, goTo } = useStepFlow();
  const leaving = useContext(LeavingContext);
  const id = useId();
  const mine = pending === id;
  const spinning = anySpinning && mine;
  const inert = disabled || busy;
  return (
    <StepItem order={order} className={className}>
      <button
        type="button"
        data-step-primary=""
        aria-busy={(busy && mine && !leaving) || undefined}
        aria-disabled={inert || undefined}
        onClick={() => {
          if (inert) return;
          onClick?.();
          if (to !== undefined) void goTo(to, task, id);
        }}
        className={cn(
          "inline-grid min-h-11 w-full place-items-center rounded-lg px-4 text-base font-medium whitespace-nowrap pointer-fine:min-h-10",
          "transition-[filter,opacity,scale] duration-150",
          disabled ? "cursor-default bg-surface-raised text-muted" : "bg-cta text-on-brand shadow-cta",
          !inert && "hover:brightness-110 active:scale-[0.97]",
          mine && !disabled && "cursor-progress",
        )}
      >
        {/* Etiket solar ama erişilebilir adda kalır (`invisible` adı silerdi). */}
        <span className={cn("inline-flex items-center gap-1.5 transition-opacity duration-150 [grid-area:1/1]", spinning && !leaving && "opacity-0")}>
          {children}
          {arrow ? <ArrowRight aria-hidden className="size-4" strokeWidth={2} /> : null}
        </span>
        {spinning && !leaving ? (
          <span className="[grid-area:1/1]">
            <Spinner size="sm" tone="current" label={null} />
          </span>
        ) : null}
      </button>
    </StepItem>
  );
}

/** Geri: çubuğun solunda, sessiz metin buton. */
export function StepBack({ children = "Geri", className }: { children?: ReactNode; className?: string }) {
  const { back, canBack, busy } = useStepFlow();
  if (!canBack) return null;
  return (
    <button
      type="button"
      onClick={back}
      aria-disabled={busy || undefined}
      className={cn(
        "-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-base font-medium text-body transition-[color,background-color,scale] duration-150 hover:bg-surface hover:text-strong active:scale-[0.97] pointer-fine:min-h-9",
        className,
      )}
    >
      <ChevronLeft aria-hidden className="size-4" strokeWidth={2} />
      {children}
    </button>
  );
}

type StepLayoutProps = {
  /** Sol üstte marka (küçük işaret + ad). Geçişe girmez. */
  brand: ReactNode;
  /** Başlık sırasının sağı (ana sayfa gezintisi, "Yeni Rezervasyon" rozeti); adımla geçer. */
  aside?: ReactNode;
  /** Sol sütunun içeriği. */
  children: ReactNode;
  /** Sağ gri paneldeki önizleme; telefonda içeriğin altına iner. */
  preview?: ReactNode;
  /** Önizleme bölgesinin adı. */
  previewLabel?: string;
  /** Alt çubuk: ikincil solda, birincil sağda (`justify-between` hazır). */
  bar?: ReactNode;
  className?: string;
};

/**
 * İki sütunlu kabuk. Masaüstünde ekran boyu: sol sütun ve sağ panel kendi
 * içinde kayar, çubuk sol sütunun altında sabit. Telefonda tek sütun:
 * içerik → önizleme → ekranın altına yapışan çubuk.
 */
export function StepLayout({ brand, aside, children, preview, previewLabel = "Önizleme", bar, className }: StepLayoutProps) {
  const { step, reduced } = useStepFlow();
  const main = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);

  // Yeni adım üstten başlar: çıkış bitince iki kayan bölge başa döner.
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        main.current?.scrollTo({ top: 0 });
        side.current?.scrollTo({ top: 0 });
      },
      (reduced ? REDUCED_EXIT_S : EXIT_S) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [step, reduced]);

  return (
    <div
      className={cn(
        "grid min-h-dvh grid-cols-1 grid-rows-[auto_auto_auto_auto] bg-page [grid-template-areas:'head'_'main'_'preview'_'bar']",
        "lg:h-dvh lg:min-h-[36rem] lg:grid-cols-[minmax(26rem,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:[grid-template-areas:'head_preview'_'main_preview'_'bar_preview']",
        className,
      )}
    >
      <header className="flex min-h-16 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-5 [grid-area:head] sm:px-10 lg:pt-7">
        <div className="shrink-0">{brand}</div>
        {aside ? <StepFrame className="min-w-0 justify-items-end">{aside}</StepFrame> : null}
      </header>
      <div ref={main} className="min-w-0 [grid-area:main] lg:overflow-y-auto">
        <div className="w-full max-w-[30rem] px-5 pt-8 pb-10 sm:px-10 lg:pt-14">
          <StepFrame>{children}</StepFrame>
        </div>
      </div>
      {preview ? (
        <aside
          ref={side}
          aria-label={previewLabel}
          className="grid min-w-0 bg-surface px-5 py-8 [grid-area:preview] sm:px-10 lg:place-items-center lg:overflow-y-auto lg:p-12"
        >
          <StepFrame className="w-full max-w-[36rem] justify-self-center">{preview}</StepFrame>
        </aside>
      ) : (
        <div aria-hidden className="hidden bg-surface [grid-area:preview] lg:block" />
      )}
      {bar ? (
        <div className="sticky bottom-0 z-10 border-t border-line-soft bg-page px-5 py-3 [grid-area:bar] sm:px-10 lg:static lg:py-4">
          <StepFrame>
            <div className="flex min-h-11 items-center justify-between gap-3">{bar}</div>
          </StepFrame>
        </div>
      ) : null}
    </div>
  );
}
