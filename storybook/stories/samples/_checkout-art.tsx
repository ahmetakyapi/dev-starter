"use client";

import { Check, Package } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LampRoom, type ColorId } from "./_shop";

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
      <LampRoom color={color} level={100} className="aspect-[4/3] rounded-lg" />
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
