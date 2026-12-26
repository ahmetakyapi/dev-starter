// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { MouseEvent, ReactNode } from "react";
import { cn } from "../utils";

/**
 * Kutlama parçacıkları, iki kullanım:
 *
 *   // (a) herhangi bir işleyiciden: bir noktadan ya da öğeden konfeti
 *   await pay();
 *   burst({ origin: buttonRef.current });
 *
 *   <ClickBurst>
 *     <button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary">
 *       Görevi Tamamla
 *     </button>
 *   </ClickBurst>
 *
 * KULLANIM SINIRI: yalnız GERÇEK başarı anı (ödeme tamamlandı, hedefe
 * ulaşıldı, son adım bitti, ilk kayıt oluşturuldu). Sayfa başına tek yer.
 * Her kaydetmede, her tıkta ya da sayfa açılışında atılan konfeti iki günde
 * gürültüye döner ve asıl kutlamanın değerini düşürür. Hata, uyarı ve
 * sıradan onay için değil: orada `toast`. `ClickBurst` yalnız olumlu ve
 * isteğe bağlı bir eylemi (beğen, kaydet, tamamla) sarar; gezinme ve yıkıcı
 * eylem butonunu sarmaz.
 *
 * NASIL ÇALIŞIR: bütün patlamalar TEK `canvas`a çizilir. Tuval ilk parçayla
 * `body`ye eklenir, son parça sönünce kaldırılır: boştayken DOM'da tuval,
 * dinleyici ya da kare döngüsü yoktur. Parçalar bir açı yelpazesine atılır,
 * yerçekimi ve hava direnciyle düşer, ömrünün son çeyreğinde solar. Renkler
 * token'lardan okunur (`--color-chart-1…6`, `--color-primary`;
 * `getComputedStyle`, kaynak öğenin kapsamından): palet ya da tema değişince
 * konfeti de değişir. `colors` ile başka özel değişken adları verilebilir.
 *
 * ERİŞİLEBİLİRLİK: hareketi azaltan kullanıcıda HİÇ çizmez (tuval bile
 * oluşmaz); başarıyı konfeti değil metin söylemeli, kutlama yalnız süs.
 * Tuval `aria-hidden` ve `pointer-events: none`: altındaki sayfa tıklanır,
 * ekran okuyucu görmez. `ClickBurst` sarmaladığı öğenin tıklamasını yutmaz,
 * odak ve rol eklemez; klavyeyle tetiklenen tıklamada serpinti öğenin
 * ortasından çıkar.
 *
 * Canlı Karo turu.
 */

type Shape = "rect" | "dot" | "star";

export type BurstOptions = {
  /** Kaynak: öğe (ortası) ya da görünüm alanı koordinatı. Yoksa ekranın alt ortası. */
  origin?: Element | { x: number; y: number } | null;
  /** Renk token'larının okunacağı kapsam (iç içe tema). Yoksa kaynak öğe ya da belge kökü. */
  scope?: Element | null;
  /** Parça sayısı. Varsayılan 64; 200'le sınırlanır. */
  count?: number;
  /** Atış yönü, derece (90 yukarı). */
  angle?: number;
  /** Yelpaze genişliği, derece (360 her yöne). */
  spread?: number;
  /** İlk hız, piksel/saniye. */
  power?: number;
  /** Yerçekimi, piksel/saniye². */
  gravity?: number;
  /** Parça ömrü, milisaniye. */
  duration?: number;
  /** Parça boyu, piksel. */
  size?: number;
  shapes?: readonly Shape[];
  /** Renk okunacak CSS özel değişkenleri. Varsayılan grafik renkleri + birincil. */
  colors?: readonly string[];
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: Shape;
  spin: number;
  turn: number;
  tilt: number;
  wobble: number;
  gravity: number;
  age: number;
  life: number;
};

const TOKENS = [
  "--color-chart-1",
  "--color-chart-2",
  "--color-chart-3",
  "--color-chart-4",
  "--color-chart-5",
  "--color-chart-6",
  "--color-primary",
] as const;
const MAX_COUNT = 200;
const MAX_ALIVE = 600;
const DRAG = 2.2;

let canvas: HTMLCanvasElement | null = null;
let context: CanvasRenderingContext2D | null = null;
let particles: Particle[] = [];
let frame = 0;
let previous = 0;

function readColors(scope: Element, names: readonly string[]) {
  const style = getComputedStyle(scope);
  const found = names
    .map((name) => style.getPropertyValue(name).trim())
    .filter((value) => value && CSS.supports("color", value));
  // Token tanımsızsa (kit dışı sayfa) metin rengi: yine sabit renk yok.
  return found.length ? found : [getComputedStyle(document.body).color];
}

function fit() {
  if (!canvas || !context) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function mount() {
  if (canvas) return true;
  const el = document.createElement("canvas");
  const ctx = el.getContext("2d");
  if (!ctx) return false;
  el.setAttribute("aria-hidden", "true");
  el.dataset.burst = "";
  el.className = "pointer-events-none fixed inset-0 z-70 size-full";
  document.body.append(el);
  canvas = el;
  context = ctx;
  fit();
  window.addEventListener("resize", fit);
  return true;
}

function unmount() {
  cancelAnimationFrame(frame);
  frame = 0;
  window.removeEventListener("resize", fit);
  canvas?.remove();
  canvas = null;
  context = null;
  particles = [];
}

function star(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  ctx.closePath();
  ctx.fill();
}

function tick(now: number) {
  if (!canvas || !context) return;
  // Sekme arkadayken biriken süre tek karede oynatılmasın.
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  const ctx = context;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const floor = window.innerHeight + 40;

  particles = particles.filter((p) => {
    p.age += dt * 1000;
    if (p.age >= p.life || p.y > floor) return false;
    const slow = Math.exp(-DRAG * dt);
    p.vx *= slow;
    p.vy = p.vy * slow + p.gravity * dt;
    p.x += p.vx * dt + Math.sin(p.age / 140 + p.wobble) * 0.5;
    p.y += p.vy * dt;
    p.turn += p.spin * dt;
    p.tilt += dt * 7;

    const left = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.min(1, left * 4);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.turn);
    ctx.fillStyle = p.color;
    if (p.shape === "dot") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === "star") {
      star(ctx, p.size * 0.7);
    } else {
      // Kağıt şerit: dönerken inceliyor gibi görünsün.
      ctx.scale(1, 0.35 + Math.abs(Math.cos(p.tilt + p.wobble)) * 0.65);
      ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
    }
    ctx.restore();
    return true;
  });

  if (particles.length) frame = requestAnimationFrame(tick);
  else unmount();
}

/** Konfeti at. Hareketi azaltan kullanıcıda ve sunucuda hiçbir şey yapmaz. */
export function burst(options: BurstOptions = {}): void {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const {
    origin,
    count = 64,
    angle = 90,
    spread = 70,
    power = 720,
    gravity = 1100,
    duration = 2200,
    size = 9,
    shapes = ["rect", "rect", "dot"],
    colors = TOKENS,
  } = options;

  let x = window.innerWidth / 2;
  let y = window.innerHeight * 0.9;
  let scope: Element = options.scope ?? document.documentElement;
  if (origin instanceof Element) {
    const box = origin.getBoundingClientRect();
    x = box.left + box.width / 2;
    y = box.top + box.height / 2;
    scope = options.scope ?? origin;
  } else if (origin) {
    x = origin.x;
    y = origin.y;
  }

  const palette = readColors(scope, colors);
  const total = Math.max(0, Math.min(MAX_COUNT, Math.round(count), MAX_ALIVE - particles.length));
  if (!total || !shapes.length || !mount()) return;

  for (let i = 0; i < total; i++) {
    const direction = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const speed = power * (0.45 + Math.random() * 0.55);
    particles.push({
      x,
      y,
      vx: Math.cos(direction) * speed,
      vy: -Math.sin(direction) * speed,
      size: size * (0.7 + Math.random() * 0.6),
      color: palette[i % palette.length],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      spin: (Math.random() - 0.5) * 10,
      turn: Math.random() * Math.PI * 2,
      tilt: 0,
      wobble: Math.random() * Math.PI * 2,
      gravity,
      age: 0,
      life: duration * (0.7 + Math.random() * 0.3),
    });
  }

  if (!frame) {
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

type ClickBurstProps = {
  children: ReactNode;
  /** Parça sayısı. */
  count?: number;
  /** Serpinti seçenekleri; `origin` tıklanan noktadır. */
  options?: Omit<BurstOptions, "origin" | "count">;
  disabled?: boolean;
  className?: string;
};

/** Sarmaladığı öğeye tıklanınca o noktadan küçük yıldız ve nokta serpintisi atar. */
export function ClickBurst({ children, count = 14, options, disabled = false, className }: ClickBurstProps) {
  function onClick(event: MouseEvent<HTMLSpanElement>) {
    if (disabled) return;
    // Klavyeyle tetiklenen tıklamanın koordinatı yoktur: öğenin ortası.
    const origin = event.detail === 0 ? event.currentTarget : { x: event.clientX, y: event.clientY };
    burst({
      spread: 360,
      power: 260,
      gravity: 520,
      duration: 800,
      size: 8,
      shapes: ["star", "dot", "dot"],
      scope: event.currentTarget,
      ...options,
      origin,
      count,
    });
  }

  return (
    // Yalnız dinler: rol, odak ve klavye davranışı sarmalanan öğenindir.
    <span onClick={onClick} className={cn("inline-flex", className)}>{/* davranis-ok: tıklama içteki gerçek butondan kabarcıklanır; sarmalayıcı yalnız dinler */}
      {children}
    </span>
  );
}
