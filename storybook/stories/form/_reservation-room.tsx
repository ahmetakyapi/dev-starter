"use client";

import { cn } from "@/lib/utils";

/**
 * The room that is being asked for, drawn: every preference puts something in it,
 * the arrival time sets the light outside and the guest count the pillows.
 */

const T = "transition-[opacity,transform] duration-500 ease-brand motion-reduce:transition-none";

/** Keeps a part in the drawing and fades it in, so switching a preference is visible. */
function Part({ on, rise, children }: { on: boolean; rise?: boolean; children: React.ReactNode }) {
  return (
    <g className={T} style={{ opacity: on ? 1 : 0, transform: on || !rise ? "none" : "translateY(10px)" }}>
      {children}
    </g>
  );
}

/* The sea has to read as sea on every palette, so it owns its blue (mixed with the page for the dark theme). */
const SEA = "color-mix(in oklab, oklch(0.62 0.11 235) 82%, var(--page-bg))";

const mix = (token: string, amount: number, base = "var(--page-bg)") => `color-mix(in oklab, var(${token}) ${amount}%, ${base})`;

export function Room({ tags, guests, hour, className }: { tags: readonly string[]; guests: number; hour: number; className?: string }) {
  const has = (tag: string) => tags.includes(tag);
  const sea = has("Deniz Manzarası");
  const quiet = has("Sessiz Oda");
  const night = hour >= 19 || hour < 6;
  const sky = night ? mix("--chart-ink", 70) : hour >= 16 ? mix("--warning-fill", 34) : mix("--primary", 14);
  const pillows = Math.min(Math.max(guests, 1), 4);
  return (
    <svg
      role="img"
      aria-label={`Oda çizimi: ${guests} misafir${tags.length ? `, ${tags.join(", ")}` : ""}`}
      viewBox="0 0 400 270"
      className={cn("block w-full", className)}
    >
      <rect width="400" height="270" style={{ fill: mix("--primary", 9) }} />
      <rect y="222" width="400" height="48" style={{ fill: mix("--chart-5", 30) }} />
      <path d="M0 222 H400" className="stroke-line-strong" strokeWidth="2" />

      {/* Window: the view is the courtyard until the sea is asked for. */}
      <g>
        <clipPath id="room-window">
          <path d="M44 150 V74 Q44 26 118 26 Q192 26 192 74 V150 Z" />
        </clipPath>
        <g clipPath="url(#room-window)">
          <rect x="40" y="20" width="160" height="140" style={{ fill: sky }} className="transition-[fill] duration-700" />
          <circle cx="150" cy={night ? 54 : hour >= 16 ? 92 : 56} r="13" className={night ? "fill-surface-solid" : "fill-warning-fill"} />
          {night ? <path d="M66 46h3M90 68h3M122 40h3M176 84h3M78 92h3" className="stroke-surface-solid" strokeWidth="3" strokeLinecap="round" /> : null}
          <Part on={!sea}>
            <path d="M40 112 Q80 80 120 110 Q160 86 200 112 V160 H40 Z" style={{ fill: mix("--success", 45) }} />
            <path d="M70 112v26M146 108v30" className="stroke-success" strokeWidth="4" />
            <circle cx="70" cy="104" r="14" className="fill-success" />
            <circle cx="146" cy="100" r="17" className="fill-success" />
            <rect x="40" y="134" width="160" height="26" style={{ fill: mix("--success", 62) }} />
          </Part>
          <Part on={sea}>
            <rect x="40" y="104" width="160" height="56" style={{ fill: SEA }} />
            <path d="M52 118h26M96 130h34M150 116h22M62 142h40M130 144h38" className="stroke-surface-solid" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
            <path d="M40 104 Q66 84 92 104 Z" style={{ fill: mix("--success", 60) }} />
            <path d="M120 112 L120 84 L140 108 Z" className="fill-surface-solid" />
            <path d="M108 112 H146 L138 120 H116 Z" className="fill-primary" />
          </Part>
        </g>
        <path d="M44 150 V74 Q44 26 118 26 Q192 26 192 74 V150 Z" fill="none" className="stroke-overlay" strokeWidth="7" />
        <path d="M118 28 V150 M46 92 H190" className="stroke-overlay" strokeWidth="4" />
        <rect x="36" y="148" width="164" height="8" rx="3" className="fill-surface-solid stroke-line-strong" />
        {/* Curtains: drawn further when a quiet room is asked for. */}
        {[
          { x: 30, origin: "30px", flip: 1 },
          { x: 206, origin: "206px", flip: -1 },
        ].map((c) => (
          <path
            key={c.x}
            d={`M${c.x} 18 h${24 * c.flip} q${-6 * c.flip} 70 ${4 * c.flip} 140 h${-28 * c.flip} Z`}
            className={T}
            style={{ fill: mix("--primary", 55), transformOrigin: `${c.origin} 18px`, transform: `scaleX(${quiet ? 1.4 : 1})` }}
          />
        ))}
        <path d="M24 18 H212" className="stroke-line-strong" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Wall: clock for an early check-in, parking sign, quiet moon. */}
      <Part on={has("Erken Giriş")} rise>
        <circle cx="244" cy="52" r="22" className="fill-surface-solid stroke-line-strong" strokeWidth="2" />
        <path d="M244 38 V52 L254 58" fill="none" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
      </Part>
      <Part on={has("Otopark")} rise>
        <rect x="282" y="32" width="40" height="40" rx="8" className="fill-primary" />
        <path d="M295 62 V42 H304 a7 7 0 0 1 0 14 H295" fill="none" className="stroke-on-primary" strokeWidth="4" strokeLinejoin="round" />
      </Part>
      <Part on={quiet} rise>
        <path d="M356 18 v14" className="stroke-line-strong" strokeWidth="2" />
        <rect x="338" y="30" width="36" height="46" rx="10" className="fill-surface-solid stroke-line-strong" strokeWidth="1.5" />
        <path d="M356 40 a14 14 0 1 0 13 20 a11 11 0 0 1 -13 -20 Z" className="fill-primary" />
      </Part>

      {/* Bed: headboard, pillows per guest, blanket in the accent. */}
      <rect x="208" y="106" width="166" height="92" rx="14" style={{ fill: mix("--chart-5", 62) }} />
      {Array.from({ length: 4 }, (_, i) => (
        <rect
          key={i}
          x={218 + i * 37.5}
          y="142"
          width="34"
          height="26"
          rx="10"
          className={cn("fill-surface-solid stroke-line-strong", T)}
          style={{ opacity: i < pillows ? 1 : 0, transform: i < pillows ? "none" : "translateY(8px)" }}
        />
      ))}
      <rect x="200" y="162" width="182" height="46" rx="12" className="fill-surface-solid stroke-line-strong" />
      <rect x="200" y="176" width="182" height="36" rx="10" className="fill-primary" />
      <rect x="200" y="176" width="182" height="8" rx="4" className="fill-on-brand" opacity="0.3" />
      <path d="M210 212 v14 M372 212 v14" className="stroke-line-strong" strokeWidth="6" strokeLinecap="round" />
      <Part on={has("Vejetaryen Kahvaltı")} rise>
        <rect x="262" y="180" width="76" height="9" rx="4" className="fill-surface-solid stroke-line-strong" />
        <path d="M270 180 a14 12 0 0 1 28 0 Z" className="fill-success" />
        <circle cx="310" cy="172" r="8" className="fill-warning-fill" />
        <circle cx="325" cy="174" r="6" className="fill-danger" />
        <path d="M310 164 q4 -6 8 -5" fill="none" className="stroke-success" strokeWidth="2.5" />
      </Part>

      {/* Night stand with a lamp that is lit after dark. */}
      <rect x="380" y="184" width="30" height="40" rx="4" style={{ fill: mix("--chart-5", 75) }} />
      <path d="M392 184 V166" className="stroke-line-strong" strokeWidth="3" />
      <path d="M378 168 L384 148 H400 L406 168 Z" className="fill-warning-fill" opacity={night ? 1 : 0.7} />
      {night ? <circle cx="392" cy="168" r="30" className="fill-warning-fill" opacity="0.2" /> : null}

      <Part on={has("Bebek Yatağı")} rise>
        <rect x="94" y="196" width="78" height="30" rx="6" className="fill-surface-solid stroke-line-strong" strokeWidth="2" />
        <path d="M94 180 V236 M172 180 V236 M110 182 V196 M126 182 V196 M142 182 V196 M158 182 V196 M94 182 H172" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
        <circle cx="114" cy="200" r="8" style={{ fill: mix("--chart-5", 45) }} />
      </Part>
      <Part on={has("Evcil Hayvan")} rise>
        <ellipse cx="50" cy="244" rx="34" ry="9" style={{ fill: mix("--primary", 30) }} />
        <path d="M28 242 q4 -26 30 -20 q18 4 14 20 Z" style={{ fill: mix("--chart-ink", 55) }} />
        <path d="M54 224 l3 -12 l8 9 l8 -7 l0 14 a10 10 0 0 1 -19 -4 Z" style={{ fill: mix("--chart-ink", 55) }} />
        <path d="M62 226 h4 M72 226 h2" className="stroke-surface-solid" strokeWidth="2" strokeLinecap="round" />
      </Part>
    </svg>
  );
}
