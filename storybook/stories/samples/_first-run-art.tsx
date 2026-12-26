"use client";

import { m, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * What the empty panels will hold, drawn faintly, and the small moment when a
 * setup step is finished. The sketches are decoration; the titles say the same.
 */

const bar = "h-2 rounded-full bg-line-strong/60";

export function GhostInvoices({ customer }: { customer?: string }) {
  return (
    <div aria-hidden className="w-full max-w-sm">
      {[0, 1, 2].map((i) => (
        <div key={i} className={cn("flex items-center gap-3 rounded-lg border border-dashed border-line-strong px-3 py-2.5", i > 0 && "mt-1.5")} style={{ opacity: 1 - i * 0.32 }}>
          <svg viewBox="0 0 24 28" className="w-6 shrink-0">
            <path d="M3 1h13l6 6v20H3Z" className="fill-primary-wash stroke-primary/50" />
            <path d="M7 12h11M7 17h11M7 22h6" className="stroke-primary/60" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="min-w-0 flex-1 text-left">
            {i === 0 && customer ? <span className="block truncate text-small text-body">{customer}</span> : <span className={cn("block w-2/3", bar)} />}
            <span className={cn("mt-1.5 block w-1/3", bar)} />
          </span>
          <span className={cn("w-12 shrink-0", bar)} />
        </div>
      ))}
    </div>
  );
}

export function GhostCollection() {
  return (
    <svg aria-hidden viewBox="0 0 160 90" className="w-40">
      {[28, 46, 34, 62, 52].map((h, i) => (
        <rect key={i} x={8 + i * 30} y={82 - h} width="20" height={h} rx="5" fill="none" className="stroke-line-strong" strokeWidth="1.5" strokeDasharray="4 4" />
      ))}
      <rect x="98" y="20" width="20" height="62" rx="5" className="fill-primary-wash" />
      <path d="M4 82h152" className="stroke-line-strong" strokeWidth="1.5" />
    </svg>
  );
}

export function StepDone({ title, next, className }: { title: string; next?: string; className?: string }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <m.div
      role="status"
      initial={reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className={cn("flex items-center gap-3 rounded-lg bg-success-wash px-3 py-2.5", className)}
    >
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-success text-on-primary">
        <svg viewBox="0 0 24 24" className="size-5" fill="none">
          <m.path
            d="M5 12.5 L10 17 L19 7"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
          />
        </svg>
      </span>
      <p className="min-w-0 text-base text-strong">
        <strong className="font-semibold">{title}</strong> tamam.
        {next ? <span className="text-body"> Sıradaki: {next}.</span> : <span className="text-body"> Kurulum bitti, paneller senin.</span>}
      </p>
    </m.div>
  );
}
