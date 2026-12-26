"use client";

import { m } from "motion/react";
import { EASE, EASE_MOVE } from "@/lib/motion";
import { SPOTS } from "./StreetScene";

const fill = (name: string) => ({ fill: `var(--st-${name})` });
const swap = { duration: 0.6, ease: EASE };

/** The overflowing container; once emptied its lid closes and the bags are gone. */
export function Bin({ fixed }: { fixed: boolean }) {
  return (
    <g transform={`translate(${SPOTS.bin.x} 340)`}>
      <m.g initial={false} animate={{ opacity: fixed ? 0 : 1, y: fixed ? -14 : 0 }} transition={swap}>
        <path d="M-30-34C-34-50-18-58-10-48C-6-62 14-62 16-48C26-56 38-44 32-34Z" style={fill("ink")} opacity="0.72" />
        <path d="M34 0C28-12 34-24 44-22L46-27L50-21C62-20 64-6 58 0Z" style={fill("ink")} opacity="0.72" />
        <path d="M-52 0L-50-10L-38-9L-36 0ZM-60 1l6-4 3 4z" style={fill("accent")} />
      </m.g>
      <path d="M-34-34H34L30-2H-30Z" style={fill("bin")} />
      <path d="M-20-28L-18-8M0-28V-8M20-28L18-8" style={{ stroke: "var(--st-ink)" }} strokeOpacity="0.22" strokeWidth="2.500" strokeLinecap="round" />
      <circle cx="-22" cy="0" r="4" style={fill("ink")} />
      <circle cx="22" cy="0" r="4" style={fill("ink")} />
      <m.path d="M-38-34H38L32-42H-32Z" style={{ ...fill("bin"), originX: "0%", originY: "100%" }} initial={false} animate={{ rotate: fixed ? 0 : -38 }} transition={swap} />
    </g>
  );
}

/** The hole in the road; repaired asphalt keeps its slightly darker patch, as it does in life. */
export function Hole({ fixed }: { fixed: boolean }) {
  const { x, y } = SPOTS.hole;
  return (
    <g transform={`translate(${x} ${y})`}>
      <m.path d="M-46 2L-38-7L-12-11L16-10L42-6L48 3L30 11L-6 13L-34 10Z" style={fill("patch")} initial={false} animate={{ opacity: fixed ? 1 : 0 }} transition={swap} />
      <m.g initial={false} animate={{ opacity: fixed ? 0 : 1, scale: fixed ? 0.5 : 1 }} transition={swap}>
        <path d="M-44 1L-34-7L-20-6L-8-11L14-9L26-10L42-3L46 4L28 11L10 9L-8 13L-30 9Z" style={fill("ink")} opacity="0.78" />
        <path d="M-34 1L-22-3L0-5L24-4L36 1L22 3L-4 1L-20 4Z" style={fill("ink")} />
        <path d="M-60-6l8-2 3 5zM54 8l9-1-2 5zM-54 12l6 1-1 3z" style={fill("ink")} opacity="0.5" />
      </m.g>
    </g>
  );
}

/** The lamp that does not burn; fixed, it throws a cone on the pavement. */
export function Lamp({ fixed }: { fixed: boolean }) {
  const { x } = SPOTS.lamp;
  return (
    <g transform={`translate(${x} 0)`}>
      <m.path d="M-14 190L-66 352H78L20 190Z" fill="url(#st-cone)" initial={false} animate={{ opacity: fixed ? 1 : 0 }} transition={{ ...swap, delay: fixed ? 0.15 : 0 }} />
      <path d="M44 340V176C44 158 34 150 18 152" fill="none" style={{ stroke: "var(--st-roof)" }} strokeWidth="6" strokeLinecap="round" />
      <path d="M36 340L38 318H50L52 340Z" style={fill("roof")} />
      <path d="M-18 178C-16 160-6 152 4 152C14 152 24 160 26 178Z" style={fill("roof")} />
      <path d="M-14 178H22C20 188 12 192 4 192C-4 192-12 188-14 178Z" style={fill("glass")} />
      <m.path d="M-14 178H22C20 188 12 192 4 192C-4 192-12 188-14 178Z" style={fill("light")} initial={false} animate={{ opacity: fixed ? 1 : 0 }} transition={swap} />
    </g>
  );
}

/** The crew's van: drives to the problem, works with its beacon on, leaves to the right. */
export function Van({ x, travel, working }: { x: number; travel: number; working: boolean }) {
  return (
    <m.g initial={false} animate={{ x }} transition={{ duration: travel, ease: EASE_MOVE }}>
      <g transform="translate(0 392)">
        <ellipse cx="0" cy="3" rx="76" ry="5" style={fill("ink")} opacity="0.14" />
        <path d="M-72-8V-56A8 8 0 0 1-64-64H22V-8Z" style={fill("trim")} />
        <path d="M22-54H46C52-54 56-51 59-46L70-28C72-25 73-22 73-18V-8H22Z" style={fill("accent")} />
        <path d="M30-47H45C48-47 50-46 52-43L61-28H30Z" style={fill("glass")} />
        <path d="M-72-30H22V-20H-72Z" style={fill("accent")} />
        <path d="M-52-48L-44-40M-44-48L-52-40M-34-44H4" style={{ stroke: "var(--st-roof)" }} strokeWidth="3.500" strokeLinecap="round" />
        <path d="M-72-8H73V-4H-72Z" style={fill("roof")} />
        {[-44, 46].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="-4" r="11" style={fill("ink")} />
            <circle cx={cx} cy="-4" r="4.500" style={fill("trim")} />
          </g>
        ))}
        <rect x="6" y="-71" width="14" height="7" rx="3" style={fill("light")} className={working ? "st-beacon" : undefined} />
      </g>
    </m.g>
  );
}
