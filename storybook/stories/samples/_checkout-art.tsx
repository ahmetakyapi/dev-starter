"use client";

import { Check, Package } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LampArt, type ColorId } from "./_shop";

/** The room the lamp will stand in: it gets brighter as the order is filled in. */
export function LampRoom({ color, level, className }: { color: ColorId; level: number; className?: string }) {
  const glow = "transition-opacity duration-700 motion-reduce:transition-none";
  return (
    <div className={cn("relative overflow-hidden rounded-lg", className)} style={{ background: "color-mix(in oklab, var(--text-strong) 12%, var(--page-bg))" }}>
      <svg aria-hidden viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        <g className={glow} style={{ opacity: level }}>
          <rect width="400" height="220" style={{ fill: "color-mix(in oklab, var(--warning-fill) 24%, transparent)" }} />
          <path d="M170 82 L80 190 H320 L230 82 Z" className="fill-warning-fill" opacity="0.32" />
          <path d="M184 82 L130 190 H270 L216 82 Z" className="fill-warning-fill" opacity="0.3" />
        </g>
        {/* Frame on the wall and a small plant: they make it a room, not a product shot. */}
        <rect x="68" y="42" width="62" height="78" rx="4" className="fill-overlay stroke-line-strong" strokeWidth="1.5" />
        <path d="M76 108 L94 82 L106 98 L114 90 L122 108 Z" className="fill-primary/55" />
        <circle cx="110" cy="62" r="7" className="fill-warning-fill" />
        <g transform="translate(-24 0)">
  <path d="M322 190 V150 M322 162 q-22 -4 -26 -24 q22 2 26 24 M322 154 q20 -4 24 -22 q-22 0 -24 22 M322 172 q18 0 26 -16" className="fill-success stroke-success" strokeWidth="2" strokeLinecap="round" />
          <path d="M307 172 h30 l-4 18 h-22 z" className="fill-chart-5" />
        </g>
        <rect x="0" y="190" width="400" height="30" style={{ fill: "color-mix(in oklab, var(--text-strong) 24%, var(--page-bg))" }} />
        <rect x="0" y="190" width="400" height="4" className="fill-line-strong" />
      </svg>
      <LampArt color={color} light={false} viewBox="90 60 220 296" className="absolute inset-x-0 bottom-[11%] mx-auto !h-[78%] !w-auto" />
    </div>
  );
}

/** The sample's "today": Saturday 26 December 2026. */
export const DELIVERY = {
  standart: { from: 2, to: 4, label: "29-31 Aralık" },
  hizli: { from: 1, to: 1, label: "28 Aralık" },
} as const;

const DAYS = [
  { day: "26", name: "Cmt", off: true, business: 0 },
  { day: "27", name: "Paz", off: true, business: 0 },
  { day: "28", name: "Pzt", off: false, business: 1 },
  { day: "29", name: "Sal", off: false, business: 2 },
  { day: "30", name: "Çar", off: false, business: 3 },
  { day: "31", name: "Per", off: false, business: 4 },
];

/** Six days from today: the chosen delivery lights its window and the parcel moves there. */
export function DeliveryWeek({ method, className }: { method: keyof typeof DELIVERY; className?: string }) {
  const reduced = useReducedMotion() ?? false;
  const window_ = DELIVERY[method];
  const first = DAYS.findIndex((d) => d.business === window_.from);
  return (
    <div className={className}>
      <ul aria-label="Teslimat Takvimi" className="relative grid grid-cols-6 gap-1 rounded-lg bg-surface p-1.5">
        {DAYS.map((d) => {
          const arrives = d.business >= window_.from && d.business <= window_.to;
          return (
            <li key={d.day} aria-current={arrives ? "date" : undefined} className={cn("flex flex-col items-center gap-0.5 rounded-md py-2 transition-colors duration-300", arrives ? "bg-primary text-on-primary" : d.off ? "text-muted" : "text-body")}>
              <span className="text-micro">{d.name}</span>
              <span className="text-read font-semibold tabular-nums">{d.day}</span>
              {d.day === "26" ? <span className="text-micro">Bugün</span> : <span className="h-4" aria-hidden />}
            </li>
          );
        })}
      </ul>
      <div aria-hidden className="relative mt-1.5 h-6">
        <span className="absolute inset-x-[8%] top-1/2 border-t border-dashed border-line-strong" />
        <m.span
          className="absolute top-0 -ml-3 grid size-6 place-items-center rounded-md bg-primary text-on-primary"
          initial={false}
          animate={{ left: `${((first + 0.5) / 6) * 100}%` }}
          transition={reduced ? { duration: 0 } : { duration: 0.6, ease: EASE }}
        >
          <Package className="size-3.5" />
        </m.span>
      </div>
    </div>
  );
}

/** The paid state's picture: the lamp lit, a parcel sliding in and the tick drawing itself. */
export function PaidScene({ color }: { color: ColorId }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="relative">
      <LampRoom color={color} level={1} className="aspect-[4/3] w-full" />
      <m.div
        aria-hidden
        className="absolute bottom-[9%] left-[10%] w-1/4"
        initial={reduced ? false : { x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
      >
        <svg viewBox="0 0 80 62" className="block w-full">
          <rect x="4" y="14" width="72" height="46" rx="4" className="fill-chart-5" />
          <rect x="4" y="14" width="72" height="11" rx="3" style={{ fill: "color-mix(in oklab, var(--chart-5) 75%, black)" }} />
          <rect x="33" y="14" width="14" height="46" className="fill-primary" />
          <path d="M40 14 C28 14 22 2 32 4 C38 5 40 10 40 14 C40 10 42 5 48 4 C58 2 52 14 40 14" className="fill-primary" />
        </svg>
      </m.div>
      <m.span
        aria-hidden
        className="absolute top-4 right-4 grid size-14 place-items-center rounded-full bg-success text-on-primary shadow-floating"
        initial={reduced ? false : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.55, ease: EASE }}
      >
        <Check className="size-7" strokeWidth={2.5} />
      </m.span>
    </div>
  );
}
