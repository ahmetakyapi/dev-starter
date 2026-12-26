// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useCallback, type RefObject } from "react";
import { burst } from "./burst";

/**
 * Başarı dalgası: butonun ortasından yumuşak yeşil bir halka ekranı aşacak
 * kadar genişler, geçtiği yerde içerik kısa süre sıvı gibi bükülür, küçük
 * yeşil noktalar dağılır, sayfanın kenarlarında hafif yeşil ton söner.
 * Randevu Akışı turu (19 Aralık 2026).
 *
 * KULLANIM:
 *
 *   export function FinishSetup() {
 *     const pageRef = useRef<HTMLDivElement>(null);
 *     const celebrate = useSuccessBloom(pageRef);
 *     return (
 *       <div ref={pageRef} className="rounded-xl border border-line bg-surface p-6">
 *         <button type="button" onClick={(event) => celebrate(event.currentTarget)} className="min-h-11 rounded-lg bg-primary px-4 text-small font-medium text-on-primary">
 *           Kurulumu Bitir
 *         </button>
 *       </div>
 *     );
 *   }
 *
 * Kanca olmadan, bir işleyiciden:
 * `bloom({ origin: event.currentTarget, ripple: pageRef.current })`.
 * `CopyButton` ile: `onCopied={(button) => celebrate(button)}`.
 *
 * KULLANIM SINIRI: yalnız GERÇEK başarı anı ve eylem başına bir kez:
 * bağlantı ilk kez kopyalandı, ilk rezervasyon geldi, kurulum bitti. Her
 * kaydetmede, her sekme değişiminde ya da sayfa açılışında oynayan dalga iki
 * günde gürültüye döner. Aynı kaynaktan 0,9 sn içinde gelen ikinci çağrı yok
 * sayılır. Hata ve uyarı için değil (`toast`, satır içi hata). Başarıyı
 * dalga değil metin söyler: butonun yüzü ("Kopyalandı") ve canlı bölge.
 * Konfetiden (`burst`) farkı: konfeti kutlar, dalga "tamam, gitti" der;
 * ikisi aynı ekranda kullanılmaz.
 *
 * HAREKET (ölçülen, milisaniye):
 *   Halka     kaynaktan en uzak köşeye kadar, 650, `--ease-brand`; kenarı
 *             bulanık radyal, içi saydam; ölçek .04 → 1, opaklık ilk %15'te
 *             dolar, sonra söner (yoktan büyümez: .04'ten başlar).
 *   Bükülme   `ripple` kabına SVG `feTurbulence` + `feDisplacementMap`;
 *             ölçek 0 → 22 → 0 (yarım sinüs), 380; halka kaba varınca
 *             başlar (mesafeyle orantılı, en çok 250 gecikme).
 *   Noktalar  26 küçük yeşil nokta her yöne, ~1000 ömür (`burst`).
 *   Kenar     sayfa kenarında iç gölge gibi yeşil ton, 1200'de dolup söner.
 *   Buton     yeşile dönüş ve ~2 sn sonra eski haline dönüş butonun işidir
 *             (`copy-button` `copiedFill`, `stateful-button`).
 *
 * ERİŞİLEBİLİRLİK VE MALİYET: bütün katmanlar `aria-hidden` +
 * `pointer-events: none`; altındaki sayfa tıklanır, ekran okuyucu görmez.
 * Hareketi azaltan kullanıcıda HİÇBİR ŞEY çizilmez (halka, bükülme,
 * noktalar yok; yalnız butonun durum değişimi kalır). Bükülme isteğe
 * bağlıdır ve zayıf cihazda atlanır (≤ 4 çekirdek, ≤ 2 GB bellek, veri
 * tasarrufu): büyük kapta süzgeç pahalıdır. Katmanlar iş bitince DOM'dan
 * kalkar; boştayken dinleyici ve kare döngüsü yoktur. Renk `--success`
 * rol değişkeninden: tema ve palet değişince dalga da değişir.
 */

export type BloomOptions = {
  /** Kaynak: öğe (ortası) ya da görünüm alanı koordinatı. Yoksa ekranın ortası. */
  origin?: Element | { x: number; y: number } | null;
  /** Halka geçerken kısa süre bükülecek kap (sayfa, önizleme paneli). Verilmezse bükülme yok. */
  ripple?: Element | null;
  /** Küçük yeşil noktalar. */
  particles?: boolean;
  /** Sayfa kenarındaki yeşil ton. */
  edge?: boolean;
};

const RING_MS = 650;
const RIPPLE_MS = 380;
const RIPPLE_PEAK = 22;
const RIPPLE_MAX_DELAY = 250;
const EDGE_MS = 1200;
const GUARD_MS = 900;
const SVG_NS = "http://www.w3.org/2000/svg";

let lastOrigin: unknown = null;
let lastAt = 0;
let filterSeq = 0;

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Zayıf cihaz: süzgeç bükülmesi atlanır, halka ve noktalar kalır. */
function lowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData === true;
}

/** Eğri token'dan okunur; WAAPI `var()` anlamaz. */
function curve(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "ease-out";
}

function point(origin: BloomOptions["origin"]) {
  if (origin instanceof Element) {
    const box = origin.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }
  return origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function place<T extends HTMLElement>(el: T, styles: Partial<CSSStyleDeclaration>): T {
  Object.assign(el.style, styles);
  return el;
}

function ripple(target: HTMLElement | SVGElement, delay: number) {
  const id = `ui-bloom-ripple-${++filterSeq}`;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  const filter = document.createElementNS(SVG_NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("x", "-5%");
  filter.setAttribute("y", "-5%");
  filter.setAttribute("width", "110%");
  filter.setAttribute("height", "110%");
  const noise = document.createElementNS(SVG_NS, "feTurbulence");
  noise.setAttribute("type", "turbulence");
  noise.setAttribute("baseFrequency", "0.006 0.014");
  noise.setAttribute("numOctaves", "2");
  noise.setAttribute("seed", String(filterSeq % 7));
  noise.setAttribute("result", "noise");
  const shift = document.createElementNS(SVG_NS, "feDisplacementMap");
  shift.setAttribute("in", "SourceGraphic");
  shift.setAttribute("in2", "noise");
  shift.setAttribute("scale", "0");
  shift.setAttribute("xChannelSelector", "R");
  shift.setAttribute("yChannelSelector", "G");
  filter.append(noise, shift);
  svg.append(filter);
  document.body.append(svg);

  const before = target.style.filter;
  window.setTimeout(() => {
    target.style.filter = `url(#${id})`;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / RIPPLE_MS);
      shift.setAttribute("scale", (Math.sin(Math.PI * t) * RIPPLE_PEAK).toFixed(2));
      if (t < 1) requestAnimationFrame(step);
      else {
        target.style.filter = before;
        svg.remove();
      }
    };
    requestAnimationFrame(step);
  }, delay);
}

/** Başarı dalgası. Hareketi azaltan kullanıcıda ve sunucuda hiçbir şey yapmaz. */
export function bloom(options: BloomOptions = {}): void {
  if (typeof window === "undefined" || prefersReduced()) return;
  const { origin = null, particles = true, edge = true } = options;
  const now = performance.now();
  if (origin && origin === lastOrigin && now - lastAt < GUARD_MS) return;
  lastOrigin = origin;
  lastAt = now;

  const { x, y } = point(origin);
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Halka en uzak köşeye kadar: ekranı mutlaka aşar.
  const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

  const layer = place(document.createElement("div"), { position: "fixed", inset: "0", overflow: "hidden", pointerEvents: "none" });
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.bloom = "";
  layer.className = "z-70";

  const ring = place(document.createElement("div"), {
    position: "absolute",
    left: `${x - reach}px`,
    top: `${y - reach}px`,
    width: `${reach * 2}px`,
    height: `${reach * 2}px`,
    borderRadius: "50%",
    background:
      "radial-gradient(closest-side, transparent 56%, color-mix(in oklab, var(--success) 40%, transparent) 76%, color-mix(in oklab, var(--success) 16%, transparent) 90%, transparent 100%)",
    transform: "scale(0.04)",
    opacity: "0",
  });
  layer.append(ring);

  let tint: HTMLDivElement | null = null;
  if (edge) {
    tint = place(document.createElement("div"), {
      position: "absolute",
      inset: "0",
      boxShadow: "inset 0 0 min(16vw, 14rem) color-mix(in oklab, var(--success) 26%, transparent)",
      opacity: "0",
    });
    layer.append(tint);
  }
  document.body.append(layer);

  ring.animate(
    [
      { transform: "scale(0.04)", opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: RING_MS, easing: curve("--ease-brand"), fill: "forwards" },
  );
  tint?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: EDGE_MS, easing: curve("--ease-loop"), fill: "forwards" });
  window.setTimeout(() => layer.remove(), Math.max(RING_MS, edge ? EDGE_MS : 0) + 50);

  if (particles) {
    burst({
      origin: origin ?? { x, y },
      colors: ["--success"],
      count: 26,
      spread: 360,
      power: 320,
      gravity: 280,
      duration: 1000,
      size: 5,
      shapes: ["dot"],
    });
  }

  const target = options.ripple;
  if (target && (target instanceof HTMLElement || target instanceof SVGElement) && !lowPower()) {
    const box = target.getBoundingClientRect();
    const distance = Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y);
    ripple(target, Math.min(RIPPLE_MAX_DELAY, (distance / reach) * RING_MS * 0.6));
  }
}

/** Kanca: bükülecek kap ref'ten okunur; dönen işlev kaynağı alır. */
export function useSuccessBloom(rippleRef?: RefObject<Element | null>, options?: Omit<BloomOptions, "origin" | "ripple">) {
  const particles = options?.particles;
  const edge = options?.edge;
  return useCallback(
    (origin?: BloomOptions["origin"]) => bloom({ origin, ripple: rippleRef?.current ?? null, particles, edge }),
    [rippleRef, particles, edge],
  );
}
