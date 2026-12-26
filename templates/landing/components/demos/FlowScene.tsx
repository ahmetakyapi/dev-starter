"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Portrait } from "@/components/demos/Portrait";
import { steps, type StepScene } from "@/lib/content";
import { DUR, EASE, STAGGER } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
 * "How It Works" scene: ONE request followed through three states (arrived,
 * matched a rule, closed). The request card stays put and only its status
 * changes; the rows below belong to the current step.
 *
 * `animated`: in the sticky stage rows enter 60 ms apart when the state changes
 * (`mode="wait"`, so two states never overlap). The inline version (phone,
 * reduced motion) is static under each step.
 */
const TONE = {
  warning: "bg-warning-wash text-warning",
  success: "bg-success-wash text-success",
} as const;

function Rows({ scene }: { scene: StepScene }) {
  return scene.rows.map((row, index) => {
    const match = "match" in row && row.match;
    return (
      <m.li
        key={row.label}
        className={cn("flex min-h-14 items-center gap-3 rounded-xl px-3 py-2", match && "bg-primary-wash")}
        variants={{
          hidden: { opacity: 0, y: 10 },
          show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE } },
          exit: { opacity: 0, y: -6, transition: { duration: DUR.fast, ease: EASE } },
        }}
      >
        {scene.kind === "connect" ? (
          <>
            <span className="relative h-5 w-9 shrink-0 rounded-full bg-primary">
              <span className="absolute top-0.5 right-0.5 size-4 rounded-full bg-overlay shadow-raised" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-strong">{row.label}</span>
              <span className="block truncate text-small text-muted">{row.detail}</span>
            </span>
            {"badge" in scene ? <span className="shrink-0 text-small font-medium text-success">{scene.badge}</span> : null}
          </>
        ) : null}
        {scene.kind === "rules" ? (
          <>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full font-mono text-micro", match ? "bg-primary text-on-primary" : "bg-surface-raised text-body")}>
              {match ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn("min-w-0 flex-1 text-base font-medium", match ? "text-strong" : "text-muted")}>{row.label}</span>
            <span className={cn("shrink-0 text-small font-medium", match ? "text-primary-ink" : "text-muted")}>{row.detail}</span>
          </>
        ) : null}
        {scene.kind === "track" ? (
          <>
            {/* The dots and the line between them make the three rows one timeline. */}
            <span className="relative grid size-6 shrink-0 place-items-center">
              {index ? <span className="absolute bottom-1/2 h-10 w-0.5 bg-primary" /> : null}
              <span className="relative size-3 rounded-full bg-primary ring-4 ring-overlay" />
            </span>
            <span className="min-w-0 flex-1 text-base font-medium text-strong">{row.label}</span>
            <span className="shrink-0 text-small text-muted tabular-nums">{row.detail}</span>
          </>
        ) : null}
      </m.li>
    );
  });
}

function Request({ scene }: { scene: StepScene }) {
  const { from, subject, message, look } = steps.request;
  return (
    <div className="mt-4 rounded-xl bg-surface p-4">
      <div className="flex items-center gap-3">
        <Portrait look={look} className="size-11 shrink-0 rounded-full" />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-strong text-balance">{subject}</span>
          <span className="block text-small text-muted">{from}</span>
        </span>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-small font-medium transition-colors", TONE[scene.status.tone])}>{scene.status.label}</span>
      </div>
      <p className="mt-2 text-base text-body">{message}</p>
    </div>
  );
}

export function FlowScene({
  title,
  scene,
  step,
  total,
  animated = false,
  className,
}: {
  title: string;
  scene: StepScene;
  step: number;
  total: number;
  animated?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl bg-overlay p-5 shadow-floating sm:p-6", className)}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-base font-semibold text-strong">{title}</span>
        <span className="flex gap-1">
          {Array.from({ length: total }, (_, index) => (
            <span key={index} className="h-1 w-6 overflow-hidden rounded-full bg-surface-raised">
              <span
                className={cn(
                  "block h-full origin-left rounded-full bg-primary transition-transform duration-500",
                  index <= step ? "scale-x-100" : "scale-x-0",
                )}
              />
            </span>
          ))}
        </span>
      </div>
      <Request scene={scene} />
      <div className="mt-3">
        {animated ? (
          <AnimatePresence mode="wait" initial={false}>
            <m.ul
              key={scene.kind}
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{ show: { transition: { staggerChildren: STAGGER } } }}
            >
              <Rows scene={scene} />
            </m.ul>
          </AnimatePresence>
        ) : (
          <m.ul initial={false} animate="show">
            <Rows scene={scene} />
          </m.ul>
        )}
      </div>
      <p className="mt-3 flex items-center gap-2 border-t border-line-soft pt-4 text-small text-muted">
        <CheckCircle2 aria-hidden className="size-4 shrink-0 text-success" />
        {scene.note}
      </p>
    </div>
  );
}
