"use client";

import { Camera, FileText, KeyRound, MapPin, Truck, Wifi, Zap, type LucideIcon } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useId } from "react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { TASKS, type TaskId } from "./_moving-data";

/**
 * The road from the old home to the new one: progress as a place, not a percentage.
 * Every task is a stop that lights when it is ticked, the truck drives on and one box
 * moves over. Hidden from readers: the list below says the same in words.
 */
const PATH = "M92 128 C 170 128, 176 74, 258 78 S 372 134, 452 112 S 548 70, 628 96";
/** Yol uzunluğuna göre nokta bulmak için her parçadan alınan örnek sayısı. */
const SAMPLES = 60;

function cubic(p0: number, p1: number, p2: number, p3: number, t: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}
const SEGMENTS = [
  [92, 128, 170, 128, 176, 74, 258, 78],
  [258, 78, 340, 82, 372, 134, 452, 112],
  [452, 112, 532, 90, 548, 70, 628, 96],
] as const;
const POINTS = SEGMENTS.flatMap(([ax, ay, bx, by, cx, cy, dx, dy], i) =>
  Array.from({ length: SAMPLES + (i === 2 ? 1 : 0) }, (_, k) => {
    const t = k / SAMPLES;
    return { x: cubic(ax, bx, cx, dx, t), y: cubic(ay, by, cy, dy, t) };
  }),
);
const LENGTHS = POINTS.reduce<number[]>((acc, p, i) => {
  const prev = POINTS[i - 1];
  acc.push(prev ? (acc[i - 1] ?? 0) + Math.hypot(p.x - prev.x, p.y - prev.y) : 0);
  return acc;
}, []);
const TOTAL = LENGTHS[LENGTHS.length - 1] ?? 1;

function at(ratio: number) {
  const i = LENGTHS.findIndex((l) => l >= ratio * TOTAL);
  return POINTS[i < 0 ? POINTS.length - 1 : i] ?? { x: 0, y: 0 };
}

const ICONS: Record<TaskId, LucideIcon> = { carrier: Truck, lease: FileText, internet: Wifi, power: Zap, meters: Camera, keys: KeyRound, address: MapPin };

/** A stack of moving boxes, two abreast. It shrinks at the old home and grows at the new one. */
function Boxes({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} className="transition-opacity duration-500 motion-reduce:transition-none" style={{ opacity: i < count ? 1 : 0 }}>
          <rect x={x + (i % 2) * 13} y={y - 11 - Math.floor(i / 2) * 11} width="12" height="10" rx="2" className="fill-chart-5" />
          <path d={`M${x + (i % 2) * 13 + 6} ${y - 11 - Math.floor(i / 2) * 11}v10`} className="stroke-on-brand" strokeOpacity=".5" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

function House({ x, y, lit, tall }: { x: number; y: number; lit: boolean; tall?: boolean }) {
  const h = tall ? 62 : 44;
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <rect x="0" y="0" width="56" height={h} rx="4" className="fill-overlay stroke-line-strong" strokeWidth="1.25" />
      <path d="M-6 2 L28 -22 L62 2 Z" className="fill-overlay stroke-line-strong" strokeWidth="1.25" strokeLinejoin="round" />
      <rect x="22" y={h - 22} width="13" height="22" rx="2" className={cn("transition-colors duration-500", lit ? "fill-primary" : "fill-line-strong")} />
      {(tall ? [10, 28] : [10]).map((wy) => (
        <g key={wy}>
          <rect x="9" y={wy} width="10" height="9" rx="1.5" className={cn("transition-colors duration-500", lit ? "fill-primary-soft" : "fill-surface-sunken")} />
          <rect x="37" y={wy} width="10" height="9" rx="1.5" className={cn("transition-colors duration-500", lit ? "fill-primary-soft" : "fill-surface-sunken")} />
        </g>
      ))}
    </g>
  );
}

export function Route({ done: ticked, className }: { done: ReadonlySet<TaskId>; className?: string }) {
  const done = ticked.size;
  const total = TASKS.length;
  const reduced = useReducedMotion() ?? false;
  const clip = useId();
  const ratio = total ? done / total : 0;
  const here = at(ratio);
  const move = reduced ? { duration: 0 } : { duration: 0.9, ease: EASE };
  return (
    <svg viewBox="0 0 720 168" aria-hidden className={cn("block w-full", className)}>
      <defs>
        <clipPath id={clip}>
          <rect width="720" height="168" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <path d="M0 136 C 120 120, 240 146, 360 134 S 600 122, 720 134 V168 H0 Z" className="fill-primary/8" />
        <House x={44} y={134} lit={done < total} />
        <Boxes x={10} y={135} count={total - done} />
        <House x={622} y={130} lit={done === total} tall />
        <Boxes x={688} y={132} count={done} />
        <path d={PATH} fill="none" className="stroke-line-strong" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 8" />
        <m.path d={PATH} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: ratio, opacity: ratio ? 1 : 0 }} transition={move} />
        {TASKS.map((task, i) => {
          const p = at((i + 0.7) / (total + 0.4));
          const on = ticked.has(task.id);
          const Icon = ICONS[task.id];
          return (
            <g key={task.id} data-lit={on}>
              <circle cx={p.x} cy={p.y} r="12" className={cn("transition-colors duration-500", on ? "fill-primary stroke-primary" : "fill-overlay stroke-line-strong")} strokeWidth="1.5" />
              <Icon x={p.x - 7} y={p.y - 7} width={14} height={14} strokeWidth={2.25} className={on ? "text-on-primary" : "text-muted"} />
            </g>
          );
        })}
        {/* The truck drives over the stops; its wheels sit just above the road. */}
        <m.g initial={false} animate={{ x: here.x, y: here.y }} transition={move}>
          <g transform="translate(-24 -44)">
            <rect x="0" y="2" width="30" height="22" rx="3" className="fill-primary" />
            <path d="M31 9 h9 l8 9 v6 H31 Z" className="fill-primary" />
            <path d="M34 12 h5 l5 6 H34 Z" className="fill-overlay" />
            <path d="M6 9 h18 M6 15 h12" className="stroke-on-primary" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
            <circle cx="9" cy="26" r="4.5" className="fill-chart-ink stroke-overlay" strokeWidth="1.5" />
            <circle cx="38" cy="26" r="4.5" className="fill-chart-ink stroke-overlay" strokeWidth="1.5" />
          </g>
        </m.g>
      </g>
    </svg>
  );
}
