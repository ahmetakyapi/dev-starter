"use client";

import { Check, Clock, MapPin, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useReducer, type ReactNode } from "react";
import type { StatementScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Bin, Hole, Lamp, Van } from "./StreetProblems";
import { SPOTS } from "./StreetScene";

type Id = StatementScene["issues"][number]["id"];
/** 0 reported · 1 crew on its way · 2 fixed. Not in the map: nobody has reported it. */
type State = { steps: Partial<Record<Id, 0 | 1 | 2>>; queue: readonly Id[]; last: Id | null };
type Action = { type: "report"; id: Id } | { type: "leave" | "fix" | "reset" };

const START: State = { steps: {}, queue: [], last: null };
/** The drawing starts at the highest roof; `LIFT` is how far each pin floats over its problem. */
const TOP = 46;
const LIFT: Record<Id, number> = { bin: 78, hole: 44, lamp: 50 };
const AWAY = { before: -240, after: 1720 };

function reduce(state: State, action: Action): State {
  const [now, ...rest] = state.queue;
  switch (action.type) {
    case "report":
      if (action.id in state.steps) return { ...state, last: action.id };
      return { steps: { ...state.steps, [action.id]: 0 }, queue: [...state.queue, action.id], last: action.id };
    case "leave":
      return now ? { ...state, steps: { ...state.steps, [now]: 1 }, last: now } : state;
    case "fix":
      return now ? { ...state, steps: { ...state.steps, [now]: 2 }, queue: rest } : state;
    case "reset":
      return START;
  }
}

/**
 * The headline, playable: the visitor presses a problem in the street, the crew drives there and
 * the drawing itself changes. The line above follows the last report. `houses` comes from the
 * server, only the moving parts are client code.
 */
export function StatementStreet({ scene, houses, actions, meta }: { scene: StatementScene; houses: ReactNode; actions: ReactNode; meta: string }) {
  const still = useReducedMotion();
  const [state, send] = useReducer(reduce, START);
  const { steps, queue, last } = state;
  const at = queue[0];
  const step = at ? steps[at] : undefined;
  const fixed = (id: Id) => steps[id] === 2;
  const allDone = scene.issues.every(({ id }) => fixed(id));

  useEffect(() => {
    if (!at) return;
    const timer = setTimeout(() => send({ type: step === 0 ? "leave" : "fix" }), still ? 700 : step === 0 ? 650 : 2300);
    return () => clearTimeout(timer);
  }, [at, step, still]);

  const shown = scene.issues.find(({ id }) => id === last);
  const van = at && step === 1 ? SPOTS[at].x - (at === "hole" ? 130 : 96) : Object.values(steps).includes(2) ? AWAY.after : AWAY.before;

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mt-8 flex flex-col gap-6 border-t border-line pt-5 md:flex-row md:items-center md:justify-between">
          <div className="min-h-[4.25rem] min-w-0 md:min-h-12" role="status">
            {allDone ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="flex items-center gap-2 text-read font-medium text-strong">
                  <Check aria-hidden className="size-5 text-success" /> {scene.done}
                </p>
                <button type="button" onClick={() => send({ type: "reset" })} className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-primary-ink underline-offset-4 hover:underline">
                  <RotateCcw aria-hidden className="size-4" /> {scene.again}
                </button>
              </div>
            ) : shown ? (
              <>
                <p className="text-read font-medium text-strong">
                  {shown.name} <span className="font-normal text-muted tabular-nums">· {shown.place} · No {shown.ticket}</span>
                </p>
                <ol className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
                  {scene.steps.map((label, i) => {
                    const reached = (steps[shown.id] ?? 0) >= i;
                    return (
                      <li key={label} aria-hidden={!reached} className={cn("flex items-center gap-1.5 text-base transition-colors duration-300", reached ? "font-medium text-primary-ink" : "text-muted")}>
                        <span className={cn("grid size-4 place-items-center rounded-full transition-colors duration-300", reached ? "bg-primary text-on-primary" : "bg-surface-raised")}>
                          {reached ? <Check aria-hidden className="size-3" strokeWidth={3} /> : null}
                        </span>
                        {label}
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 text-read font-medium text-strong">
                  <MapPin aria-hidden className="size-5 shrink-0 text-primary-ink" /> {scene.hint}
                </p>
                <p className="mt-1 text-base text-muted">{meta}</p>
              </>
            )}
          </div>
          {actions}
        </div>
      </div>

      <div className="street relative mt-auto flex justify-center overflow-hidden pt-8" data-evening={allDone || undefined}>
        <div className="relative w-[max(100%,70rem)] shrink-0">
          <svg aria-hidden viewBox={`0 ${TOP} 1440 ${420 - TOP}`} className="block w-full">
            <defs>
              <linearGradient id="st-cone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: "var(--st-light)" }} stopOpacity="0.75" />
                <stop offset="1" style={{ stopColor: "var(--st-light)" }} stopOpacity="0.08" />
              </linearGradient>
            </defs>
            {houses}
            <Lamp fixed={fixed("lamp")} />
            <Bin fixed={fixed("bin")} />
            <Hole fixed={fixed("hole")} />
            <Van x={van} travel={still ? 0 : 1.5} working={!still && step === 1} />
          </svg>
          {scene.issues.map(({ id, name }) => {
            const reported = id in steps;
            return (
              <button
                key={id}
                type="button"
                aria-label={`Bildir: ${name}`}
                aria-disabled={reported}
                onClick={() => send({ type: "report", id })}
                style={{ left: `${(SPOTS[id].x / 1440) * 100}%`, top: `${((SPOTS[id].y - LIFT[id] - TOP) / (420 - TOP)) * 100}%` }}
                className={cn(
                  "group/pin absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 text-base font-semibold whitespace-nowrap shadow-floating transition-[scale,background-color,color] duration-200 active:scale-95 max-md:size-11 max-md:justify-center max-md:p-0",
                  "bg-overlay",
                  reported ? "text-muted" : "text-strong hover:bg-surface",
                )}
              >
                {reported ? null : <span aria-hidden className="st-ping absolute inset-0 rounded-full ring-2 ring-primary" />}
                <span
                  aria-hidden
                  className={cn(
                    "relative grid size-7 place-items-center rounded-full transition-colors duration-200 [&_svg]:size-4",
                    fixed(id) ? "bg-success-wash text-success" : reported ? "bg-primary-wash text-primary-ink" : "bg-primary text-on-primary",
                  )}
                >
                  {fixed(id) ? <Check /> : reported ? <Clock /> : <MapPin />}
                </span>
                <span className="relative max-md:sr-only">{name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <style href="hero-street" precedence="default">{CSS}</style>
    </>
  );
}

/* The drawing's own tones, mixed from the palette and the ground. Evening warms the windows. */
const CSS = `
.street-title { font-size: clamp(2.75rem, min(9.5vw, 13.5svh), 8.25rem); line-height: 1; letter-spacing: -0.035em; }
.street {
  --st-wall-1: color-mix(in oklab, var(--primary) 13%, var(--page-bg));
  --st-wall-2: color-mix(in oklab, var(--primary) 27%, var(--page-bg));
  --st-wall-3: color-mix(in oklab, var(--primary) 46%, var(--page-bg));
  --st-wall-4: color-mix(in oklab, var(--text-strong) 9%, var(--page-bg));
  --st-roof: color-mix(in oklab, var(--primary) 46%, var(--chart-ink));
  --st-accent: var(--primary);
  --st-glass: color-mix(in oklab, var(--primary) 36%, color-mix(in oklab, var(--text-strong) 24%, var(--page-bg)));
  --st-trim: var(--page-bg);
  --st-ink: var(--chart-ink);
  --st-bin: color-mix(in oklab, var(--chart-1) 82%, var(--chart-ink));
  --st-leaf: color-mix(in oklab, var(--chart-1) 62%, color-mix(in oklab, var(--primary) 30%, var(--page-bg)));
  --st-leaf-lit: color-mix(in oklab, var(--chart-1) 45%, var(--page-bg));
  --st-pavement: color-mix(in oklab, var(--text-strong) 13%, var(--page-bg));
  --st-road: color-mix(in oklab, var(--text-strong) 26%, var(--page-bg));
  --st-patch: color-mix(in oklab, var(--text-strong) 38%, var(--page-bg));
  --st-light: var(--warning-fill);
}
[data-theme="dark"] .street {
  --st-roof: color-mix(in oklab, var(--primary) 34%, var(--page-bg));
  --st-trim: color-mix(in oklab, var(--text-strong) 30%, var(--page-bg));
  --st-glass: color-mix(in oklab, var(--primary) 16%, var(--page-bg));
}
.st-lit { fill: var(--st-light); opacity: 0; transition: opacity 600ms var(--ease-brand); }
[data-evening] .st-lit { opacity: 0.72; }
.st-beacon { animation: st-beacon 700ms var(--ease-loop) infinite alternate; }
.st-ping { animation: st-ping 1.8s var(--ease-brand) 3; opacity: 0; }
@keyframes st-beacon { from { opacity: 1; } to { opacity: 0.25; } }
@keyframes st-ping { from { opacity: 0.45; scale: 1; } to { opacity: 0; scale: 1.6; } }
@media (prefers-reduced-motion: reduce) { .st-beacon, .st-ping { animation: none; } }
`;
