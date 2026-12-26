"use client";

import { cn } from "@/lib/utils";

/**
 * The gap as a bridge: the current path, what every lever adds on top of the
 * open ones, the result and the target line through all of them. A row is also
 * the lever's switch; closed levers show the step they would add.
 */

export type BridgeLever = { id: string; short: string; effect: number; on: boolean };

const FROM = 35;

export function MarginBridge({ base, target, levers, lit, onToggle, onLight, format }: { base: number; target: number; levers: readonly BridgeLever[]; lit: string | null; onToggle: (id: string, on: boolean) => void; onLight: (id: string | null) => void; format: (v: number) => string }) {
  const result = base + levers.reduce((s, l) => s + (l.on ? l.effect : 0), 0);
  const to = Math.max(target, base + levers.reduce((s, l) => s + l.effect, 0)) + 0.2;
  const x = (v: number) => ((v - FROM) / (to - FROM)) * 100;
  // Open levers stack first, closed ones continue from where they would start.
  let at = base;
  const open = levers.filter((l) => l.on).map((l) => ({ ...l, start: (at += l.effect) - l.effect }));
  const steps = [...open, ...levers.filter((l) => !l.on).map((l) => ({ ...l, start: result }))];
  const hit = result >= target - 0.001;
  const row = "grid min-h-11 w-full grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 rounded-md px-2 text-start text-small sm:grid-cols-[9rem_minmax(0,1fr)_4rem]";

  const track = (from: number, width: number, className: string) => (
    <span aria-hidden className="relative h-4">
      <span className={cn("absolute inset-y-0 rounded-sm transition-[left,width] duration-500 ease-out motion-reduce:transition-none", className)} style={{ left: `${x(from)}%`, width: `${x(from + width) - x(from)}%` }} />
      <span className="absolute -inset-y-3.5 w-0 border-l border-dashed border-strong/50" style={{ left: `${x(target)}%` }} />
    </span>
  );

  return (
    <div className="mt-4 border-t border-line-soft pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-2">
        <h3 className="text-base font-semibold text-strong">Hedefe Köprü</h3>
        <p className="text-small text-muted">Kesikli çizgi hedef {format(target)} · bir basamağa basınca kaldıraç açılır</p>
      </div>
      <div className="mt-2 grid gap-1">
        <div className={row}>
          <span className="truncate font-medium text-strong">Mevcut Yol</span>
          {track(FROM, base - FROM, "bg-chart-2/55")}
          <span className="text-end font-semibold text-strong tabular-nums">{format(base)}</span>
        </div>
        {steps.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.on}
            aria-label={`Köprü basamağı ${s.short}: +${s.effect.toFixed(1).replace(".", ",")} puan`}
            onClick={() => onToggle(s.id, !s.on)}
            onPointerEnter={() => onLight(s.id)}
            onPointerLeave={() => onLight(null)}
            className={cn(row, "cursor-pointer outline-offset-[-2px] transition-colors hover:bg-surface", lit === s.id && "bg-surface")}
          >
            <span className={cn("truncate", s.on ? "font-medium text-strong" : "text-muted")}>{s.short}</span>
            {track(s.start, s.effect, s.on ? "bg-success" : "border border-dashed border-line-strong bg-surface-raised")}
            <span className={cn("text-end tabular-nums", s.on ? "font-semibold text-success" : "text-muted")}>+{s.effect.toFixed(1).replace(".", ",")}</span>
          </button>
        ))}
        <div className={cn(row, "bg-surface")}>
          <span className="truncate font-semibold text-strong">Sonuç</span>
          {track(FROM, result - FROM, hit ? "bg-success" : "bg-warning")}
          <span className={cn("text-end font-semibold tabular-nums", hit ? "text-success" : "text-warning")}>{format(result)}</span>
        </div>
      </div>
    </div>
  );
}
