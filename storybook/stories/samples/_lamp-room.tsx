import { LampArt, type ColorId } from "./_shop";

/**
 * The front picture of the lamp: an unlit room that only the lamp lights.
 * `level` (0-100) is the dimmer; the body colour tints the wall it throws light
 * back on. The room owns its dark colours (it is a photograph, not a surface).
 */

const TINT: Record<ColorId, string> = { kehribar: "var(--chart-5)", yosun: "var(--chart-1)", gece: "var(--chart-2)" };

export function LampRoom({ color, level }: { color: ColorId; level: number }) {
  const lit = level / 100;
  const tint = TINT[color];
  const glow = `color-mix(in oklab, var(--warning-fill) 55%, ${tint})`;
  const fade = "transition-opacity duration-200 motion-reduce:transition-none";
  return (
    <div className="relative size-full" style={{ background: `color-mix(in oklab, ${tint} 16%, black)` }}>
      {/* wall light, then the pool under the shade */}
      <div className={`absolute inset-0 ${fade}`} style={{ opacity: lit, background: `radial-gradient(120% 100% at 50% 45%, color-mix(in oklab, ${glow} 75%, white), color-mix(in oklab, ${glow} 45%, black) 55%, transparent 95%)` }} />
      <div className="absolute inset-x-0 top-[81%] bottom-0" style={{ background: `color-mix(in oklab, ${tint} 24%, black)` }} />
      <div className={`absolute inset-x-[12%] top-[79%] bottom-0 ${fade}`} style={{ opacity: lit * 0.9, background: `radial-gradient(50% 55% at 50% 25%, ${glow}, transparent 100%)` }} />
      <div className="absolute inset-[6%]">
        <LampArt color={color} light={false} />
      </div>
      <svg aria-hidden viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" className={`absolute inset-[6%] size-[88%] ${fade}`} style={{ opacity: lit }}>
        <path d="M118 184 40 344H360L282 184Z" fill={glow} opacity="0.22" />
        <path d="M140 184 96 344H304L260 184Z" fill={glow} opacity="0.24" />
        <rect x="112" y="174" width="176" height="11" rx="5.5" fill={`color-mix(in oklab, ${glow} 40%, white)`} />
      </svg>
    </div>
  );
}
