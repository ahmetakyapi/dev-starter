"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/* One month of sample sales, cut into the slabs the three teams disagree on (thousand TL). */
const SLABS = [
  { key: "paid", name: "Tahsil Edilen", value: 3200 },
  { key: "open", name: "Tahsil Bekleyen", value: 450 },
  { key: "back", name: "İade", value: 300 },
  { key: "cancel", name: "İptal", value: 250 },
] as const;

/** A definition counts the first `depth` slabs. */
const DEFINITIONS = [
  { id: "order", name: "Sipariş", depth: 4 },
  { id: "delivery", name: "Teslimat", depth: 2 },
  { id: "cash", name: "Tahsilat", depth: 1 },
] as const;

const TEAMS = [
  { name: "Satış", own: 0 },
  { name: "Stok", own: 1 },
  { name: "Finans", own: 2 },
] as const;

const total = (depth: number) => SLABS.slice(0, depth).reduce((sum, slab) => sum + slab.value, 0);
const money = (thousands: number) => `₺${(thousands * 1000).toLocaleString("tr-TR")}`;
const short = (thousands: number) => `₺${(thousands / 1000).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} Mn`;

export function reportLine(choice: number | null) {
  if (choice === null) {
    const [most, least] = [total(DEFINITIONS[0].depth), total(DEFINITIONS[2].depth)];
    return `Herkes kendi tanımıyla sayıyor: arada ${money(most - least)} fark var.`;
  }
  const { name, depth } = DEFINITIONS[choice];
  return `Üç ekip de ${name} tanımında: Ekim satışı ${money(total(depth))}.`;
}

// Geometry in SVG units. The floor is at FLOOR; the pile is cut low so the gap reads.
const FLOOR = 300;
const SIZE = { paid: 130, open: 44, back: 32, cancel: 28 } as const;
const W = 92;
const D = 22;

const CSS = `
.report-slab { transition: transform .55s var(--ease-brand), opacity .4s; }
.report-level { transition: transform .55s var(--ease-brand), opacity .4s; }
.report-scene { --report-ghost: color-mix(in oklab, var(--primary) 45%, var(--on-brand)); --slab: var(--on-brand); --paid: 88%; --open: 62%; --back: 40%; --cancel: 22%; }
/* The dark theme's primary is itself pale: towards white the four parts were one colour. */
[data-theme="dark"] .report-scene { --report-ghost: color-mix(in oklab, var(--primary) 70%, var(--chart-ink)); --slab: var(--chart-ink); --paid: 100%; --open: 76%; --back: 58%; --cancel: 44%; }
@media (prefers-reduced-motion: reduce) { .report-slab, .report-level { transition: none; } }
`;

const tone = (part: string) => `color-mix(in oklab, var(--primary) var(--${part}), var(--slab))`;
const shade = (color: string, ink: number) => `color-mix(in oklab, ${color}, var(--chart-ink) ${ink}%)`;
const FACE = { paid: tone("paid"), open: tone("open"), back: tone("back"), cancel: tone("cancel") } as const;

function Tower({ x, depth }: { x: number; depth: number }) {
  let y = FLOOR;
  return (
    <>
      {SLABS.map((slab, index) => {
        const h = SIZE[slab.key];
        y -= h;
        const counted = index < depth;
        const face = FACE[slab.key];
        return (
          <g key={slab.key} className="report-slab" style={{ transform: `translateY(${counted ? 0 : -18 - (index - depth) * 8}px)`, opacity: counted ? 1 : 0.55 }}>
            <g style={counted ? undefined : { fill: "transparent", stroke: "var(--report-ghost)", strokeDasharray: "4 4" }}>
              <path style={counted ? { fill: face } : undefined} d={`M${x} ${y}h${W}v${h - 2}h${-W}z`} />
              <path style={counted ? { fill: shade(face, 38) } : undefined} d={`M${x + W} ${y}l${D} ${-D / 2}v${h - 2}l${-D} ${D / 2}z`} />
              <path style={counted ? { fill: shade(face, 8) } : undefined} d={`M${x} ${y}l${D} ${-D / 2}h${W}l${-D} ${D / 2}z`} />
            </g>
            {/* Courses of boxes on the big block, so it reads as stock and money, not a bar. */}
            {slab.key === "paid"
              ? [26, 52, 78, 104].map((row) => <path key={row} d={`M${x} ${y + row}h${W}l${D} ${-D / 2}`} fill="none" style={{ stroke: shade(face, 24) }} />)
              : null}
          </g>
        );
      })}
    </>
  );
}

const top = (depth: number) => FLOOR - SLABS.slice(0, depth).reduce((sum, slab) => sum + SIZE[slab.key], 0);

export function ThreeReports() {
  const [choice, setChoice] = useState<number | null>(null);
  const group = useId();
  const depthOf = (own: number) => DEFINITIONS[choice ?? own].depth;
  const options = [{ name: "Ayrı Ayrı", value: null }, ...DEFINITIONS.map((definition, value) => ({ name: definition.name, value }))];

  return (
    <div className="report-scene w-full max-w-2xl">
      <style href="hero-three-reports" precedence="default">
        {CSS}
      </style>
      <ul className="grid grid-cols-3 text-center text-on-brand">
        {TEAMS.map((team) => (
          <li key={team.name}>
            <span className="block text-small text-on-brand/80">{team.name}</span>
            <span className="block text-title font-semibold tracking-tight tabular-nums">{short(total(depthOf(team.own)))}</span>
          </li>
        ))}
      </ul>

      <svg aria-hidden viewBox="0 0 480 320" className="mt-2 block w-full overflow-visible max-sm:h-44">
        <ellipse cx="240" cy={FLOOR + 4} rx="250" ry="16" className="fill-chart-ink/35" />
        {TEAMS.map((team, index) => (
          <Tower key={team.name} x={23 + index * 160} depth={depthOf(team.own)} />
        ))}
        {/* The level line lands only when all three count the same thing. */}
        <g className="report-level" style={{ transform: `translateY(${top(choice === null ? 4 : DEFINITIONS[choice].depth) - 11}px)`, opacity: choice === null ? 0 : 1 }}>
          <path d="M0 0H480" className="stroke-warning-fill" strokeWidth="2.5" />
        </g>
      </svg>

      <ul aria-hidden className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-small text-on-brand/85">
        {SLABS.map((slab) => (
          <li key={slab.key} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: FACE[slab.key] }} />
            {slab.name}
          </li>
        ))}
      </ul>

      <fieldset className="mt-4">
        <legend className="sr-only">Satış Tanımı</legend>
        <div className="grid grid-cols-4 gap-1 rounded-full bg-chart-ink/45 p-1">
          {options.map((option) => (
            <label
              key={option.name}
              className={cn(
                "relative flex min-h-11 cursor-pointer items-center justify-center rounded-full px-1 text-center text-small font-semibold whitespace-nowrap transition-colors has-focus-visible:ring-2 has-focus-visible:ring-on-brand",
                choice === option.value ? "bg-on-brand text-chart-ink" : "text-on-brand hover:bg-on-brand/15",
              )}
            >
              <input type="radio" name={group} checked={choice === option.value} onChange={() => setChoice(option.value)} className="absolute inset-0 cursor-pointer opacity-0" />
              {option.name}
            </label>
          ))}
        </div>
      </fieldset>
      <p aria-live="polite" className="mt-3 min-h-10 text-center text-small text-on-brand sm:min-h-6">
        {reportLine(choice)}
      </p>
    </div>
  );
}
