"use client";

import { m, useReducedMotion } from "motion/react";
import { useId } from "react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Eski evden yeni eve giden yol: ilerlemeyi yüzde yerine yerle anlatır.
 * Bir iş bitince yol o iş kadar uzar ve kutu yeni noktaya yürür (tek hareket,
 * tek saat). Süs değil: aynı bilgi altta yazıyla da durur, bu yüzden gizli.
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

export function Route({ done, total, className }: { done: number; total: number; className?: string }) {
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
        <House x={28} y={134} lit={done < total} />
        <House x={632} y={130} lit={done === total} tall />
        <path d={PATH} fill="none" className="stroke-line-strong" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 8" />
        <m.path d={PATH} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: ratio, opacity: ratio ? 1 : 0 }} transition={move} />
        {Array.from({ length: total - 1 }, (_, i) => {
          const p = at((i + 1) / total);
          return <circle key={`stop-${p.x}`} cx={p.x} cy={p.y} r="4" className={cn("stroke-overlay transition-colors duration-500", i < done ? "fill-primary" : "fill-line-strong")} strokeWidth="2" />;
        })}
        <m.g initial={false} animate={{ x: here.x, y: here.y }} transition={move}>
          <g transform="translate(-15 -34)">
            <rect width="30" height="26" rx="4" className="fill-primary" />
            <path d="M0 9 H30 M15 0 V9" className="stroke-on-primary" strokeOpacity=".55" strokeWidth="1.5" />
            <path d="M15 26 V34" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
          </g>
        </m.g>
      </g>
    </svg>
  );
}
