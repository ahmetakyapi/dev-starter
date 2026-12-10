// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils";

/**
 * İzometrik ağ: CSS 3B ile yatırılmış bir ızgara düzlemi, üstünde kalın
 * alt kenarlı yuvarlak karolar ve hepsinin kesik çizgiyle bağlandığı TEK
 * merkez karo. "Seni birçok yere bağlıyoruz" diyen kahramanın sağında ya da
 * altında süs sahnesi: entegrasyon, dağıtım kanalı, gönderim noktası.
 * Işıltı turu (10 Aralık 2026), yalnız dil ve davranış.
 *
 * NE ZAMAN: tanıtım sayfasında bir kez, ürünün "merkez" olduğunu anlatan
 * bölümde. NE ZAMAN DEĞİL: gerçek bağlantı durumunu göstermek için (karolar
 * tıklanmaz, durum taşımaz; canlı durum için `signal-hub`), içerik
 * sayfasında, aynı ekranda ikinci bir illüstrasyonla yan yana.
 *
 * NASIL: düzlem `rotateX(55deg) rotateZ(-45deg)` ile yatar; karo konumu
 * ızgara birimiyle (`x`, `y`, 0'dan başlar). Kalın alt kenar katmanlı
 * `box-shadow` (birincil rengin kenar çizgisine karışımı), ikon karonun
 * üstüne düz basılır ve 45 derece geri döndürülür: yukarı bakar. Bağlantı
 * çizgileri düzlemin içindeki SVG'de, her karodan merkeze dik açılı yol;
 * `flow` verilirse kesikler yavaşça merkeze akar. Merkez karo daha büyük,
 * koyu (`--text-strong`) ve kenarı birincil renkte parlar. `badges`
 * düzlemin DIŞINDA, yatırılmadan durur (`x`, `y` yüzde); yüzdeye göre kendi
 * genişliğini de kaydırdığı için kenarda taşmaz. Kenarlar maskeyle solar.
 * Hücre boyu kabın genişliğinden hesaplanır (`cqi`): telefonda küçülür,
 * yatay taşma olmaz. Sunucu bileşeni, JavaScript yok; hareket CSS.
 *
 * ERİŞİLEBİLİRLİK: sahne süs (`aria-hidden`); yerine tek görünmez cümle
 * okunur (`label`, verilmezse merkez ve karo adlarından kurulur). Hareketi
 * azaltan kullanıcıda kesikler ve rozetler durur.
 *
 *   <IsoGrid
 *     hub={{ icon: <Send />, label: "Gönderim Merkezi" }}
 *     tiles={[{ id: "posta", icon: <Mail />, x: 0, y: 1, label: "E-posta" }, { id: "sms", icon: <MessageSquare />, x: 5, y: 0, label: "SMS", tone: "accent" }]}
 *     badges={[{ label: "Gönderildi", x: 82, y: 22 }]}
 *     flow
 *   />
 */

export type IsoTileData = {
  id: string;
  icon: ReactNode;
  /** Izgara sütunu, 0'dan. */
  x: number;
  /** Izgara satırı, 0'dan. */
  y: number;
  label: string;
  tone?: "plain" | "accent";
};

export type IsoBadgeData = {
  label: string;
  /** Sahnenin genişliğine göre yüzde (0-100). */
  x: number;
  /** Sahnenin yüksekliğine göre yüzde (0-100). */
  y: number;
};

export type IsoGridProps = {
  tiles: readonly IsoTileData[];
  /** Merkez karo; konumu verilmezse ızgaranın ortası. */
  hub: { icon: ReactNode; label: string; x?: number; y?: number };
  badges?: readonly IsoBadgeData[];
  columns?: number;
  rows?: number;
  /** Kesikler merkeze doğru yavaşça akar (hareketi azaltanda durur). */
  flow?: boolean;
  /** Ekran okuyucunun okuyacağı tek cümle. */
  label?: string;
  className?: string;
};

const CSS = `
.ui-iso { position: relative; container-type: inline-size; overflow: clip;
  --cell: min(4.5rem, calc(100cqi * 1.3 / (var(--cols) + var(--rows))));
  height: calc((var(--cols) + var(--rows)) * var(--cell) * 0.41 + 5rem); }
.ui-iso-field { position: absolute; inset: 0;
  -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, black 62%, transparent 100%);
  mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, black 62%, transparent 100%); }
.ui-iso-plane { position: absolute; left: 50%; top: 50%; width: calc(var(--cols) * var(--cell)); height: calc(var(--rows) * var(--cell));
  transform: translate(-50%, -50%) rotateX(55deg) rotateZ(-45deg);
  background-image: linear-gradient(to right, var(--line-soft) 1px, transparent 1px), linear-gradient(to bottom, var(--line-soft) 1px, transparent 1px);
  background-size: var(--cell) var(--cell); }
.ui-iso-wire { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.ui-iso-wire path { fill: none; stroke: var(--line-strong); stroke-width: 0.045; stroke-dasharray: 0.12 0.12; stroke-linecap: round; }
.ui-iso[data-flow] .ui-iso-wire path { animation: ui-iso-flow 7s linear infinite; }
@keyframes ui-iso-flow { to { stroke-dashoffset: -2.4; } }
.ui-iso-tile { position: absolute; display: grid; place-items: center; border-radius: 22%;
  --edge: color-mix(in oklab, var(--primary) 18%, var(--line-strong));
  left: calc((var(--x) + 0.14) * var(--cell)); top: calc((var(--y) + 0.14) * var(--cell)); width: calc(var(--cell) * 0.72); height: calc(var(--cell) * 0.72);
  background: var(--overlay); color: var(--text-strong);
  box-shadow: inset 0 0 0 1px var(--line-soft), -1px 1px 0 var(--edge), -2px 2px 0 var(--edge), -3px 3px 0 var(--edge), -4px 4px 0 var(--edge),
    -5px 5px 0 var(--edge), -6px 6px 0 var(--edge), -10px 10px 16px -4px color-mix(in oklab, var(--text-strong) 22%, transparent); }
.ui-iso-tile[data-tone="accent"] { background: var(--primary-wash); color: var(--primary-ink); --edge: color-mix(in oklab, var(--primary) 45%, var(--line-strong)); }
.ui-iso-tile[data-hub] { left: calc((var(--x) - 0.3) * var(--cell)); top: calc((var(--y) - 0.3) * var(--cell)); width: calc(var(--cell) * 1.6); height: calc(var(--cell) * 1.6);
  background: var(--text-strong); color: var(--page-bg); --edge: color-mix(in oklab, var(--primary) 55%, var(--text-strong));
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--primary) 40%, transparent), -1px 1px 0 var(--edge), -2px 2px 0 var(--edge), -3px 3px 0 var(--edge), -4px 4px 0 var(--edge),
    -5px 5px 0 var(--edge), -6px 6px 0 var(--edge), -7px 7px 0 var(--edge), -8px 8px 0 var(--edge), -8px 8px 28px 2px color-mix(in oklab, var(--primary) 55%, transparent); }
.ui-iso-glyph { display: grid; place-items: center; width: 46%; height: 46%; transform: rotate(45deg); }
.ui-iso-glyph > svg { width: 100%; height: 100%; }
.ui-iso-badge { position: absolute; left: var(--bx); top: var(--by); translate: calc(var(--bx) * -1) -50%; }
.ui-iso-badge > span { animation: ui-iso-bob 6s ease-in-out infinite; animation-delay: var(--bd); }
@keyframes ui-iso-bob { 50% { translate: 0 -5px; } }
@media (prefers-reduced-motion: reduce) { .ui-iso[data-flow] .ui-iso-wire path, .ui-iso-badge > span { animation: none; } }`;

function Style() {
  return (
    <style href="ui-iso-grid" precedence="default">
      {CSS}
    </style>
  );
}

export type IsoTileProps = {
  icon: ReactNode;
  x: number;
  y: number;
  tone?: "plain" | "accent";
  /** Merkez karo: büyük, koyu, kenarı birincil renkte parlar. */
  hub?: boolean;
};

/** Düzlemin içindeki tek karo; yalnız `IsoGrid` içinde anlamlı (konumu hücre biriminde). */
export function IsoTile({ icon, x, y, tone = "plain", hub }: IsoTileProps) {
  return (
    <span
      className="ui-iso-tile"
      data-hub={hub || undefined}
      data-tone={!hub && tone === "accent" ? "accent" : undefined}
      style={{ "--x": x, "--y": y } as CSSProperties}
    >
      <span className="ui-iso-glyph">{icon}</span>
    </span>
  );
}

/** Onay hapı ("Gönderildi"); sahnenin dışında da tek başına kullanılabilir. */
export function IsoBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("flex w-max max-w-full items-center gap-2 rounded-full bg-overlay py-1.5 pr-4 pl-1.5 text-base font-medium whitespace-nowrap text-strong shadow-floating ring-1 ring-inset ring-line-soft", className)}>
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-strong text-page">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
      {children}
    </span>
  );
}

export function IsoGrid({ tiles, hub, badges = [], columns = 7, rows = 7, flow = false, label, className }: IsoGridProps) {
  const hx = hub.x ?? Math.floor((columns - 1) / 2);
  const hy = hub.y ?? Math.floor((rows - 1) / 2);
  const summary = label ?? `${hub.label} şunlara bağlı: ${tiles.map((t) => t.label).join(", ")}.`;

  return (
    <div
      className={cn("ui-iso w-full", className)}
      data-flow={flow || undefined}
      style={{ "--cols": columns, "--rows": rows } as CSSProperties}
    >
      <Style />
      <p className="sr-only">{summary}</p>
      <div aria-hidden className="ui-iso-field">
        <div className="ui-iso-plane">
          <svg className="ui-iso-wire" viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none">
            {tiles.map((t) => (
              // Karodan merkeze dik açılı yol: önce yatay, sonra dikey (akış yönü merkeze).
              <path key={t.id} d={`M${t.x + 0.5} ${t.y + 0.5} H${hx + 0.5} V${hy + 0.5}`} />
            ))}
          </svg>
          {tiles.map((t) => (
            <IsoTile key={t.id} icon={t.icon} x={t.x} y={t.y} tone={t.tone} />
          ))}
          <IsoTile icon={hub.icon} x={hx} y={hy} hub />
        </div>
      </div>
      {badges.length ? (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {badges.map((b, i) => (
            <span
              key={`${b.label}-${i}`}
              className="ui-iso-badge"
              style={{ "--bx": `${Math.max(0, Math.min(100, b.x))}%`, "--by": `${Math.max(0, Math.min(100, b.y))}%`, "--bd": `${i * -1.7}s` } as CSSProperties}
            >
              <IsoBadge>{b.label}</IsoBadge>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
