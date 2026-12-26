"use client";

import { Play } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * A template drawn as its own flow: trigger, steps, branches and the person in
 * the loop. A run lights the nodes one after another. It plays on hover, on
 * focus and from the button, so touch and keyboard get the same preview.
 */

export type FlowNode = { icon: LucideIcon; label: string; tile: string; shape: "start" | "step" | "branch" | "person" };

const CSS = `
@keyframes flow-node { 0% { transform: scale(1); } 35% { transform: scale(1.18); box-shadow: 0 0 0 4px var(--primary-soft); } 100% { transform: scale(1); box-shadow: 0 0 0 0 transparent; } }
@keyframes flow-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.flow-run .flow-node { animation: flow-node .7s var(--ease-brand) var(--d) both; }
.flow-run .flow-line { animation: flow-line .35s var(--ease-brand) var(--d) both; }
@media (prefers-reduced-motion: reduce) { .flow-run .flow-node, .flow-run .flow-line { animation: none; } }
`;

export function useFlowRun() {
  const [run, setRun] = useState(0);
  const play = () => setRun((n) => n + 1);
  return { run, play, card: { onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && play(), onFocus: (e: React.FocusEvent) => !e.currentTarget.contains(e.relatedTarget) && play() } };
}

export function FlowDiagram({ nodes, run, size = "md", className }: { nodes: readonly FlowNode[]; run: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "lg" ? "size-12 [&_svg]:size-5" : size === "md" ? "size-9 [&_svg]:size-4" : "size-7 [&_svg]:size-3.5";
  return (
    <div role="img" aria-label={`Akış adımları: ${nodes.map((n) => n.label).join(", ")}`} data-run={run} key={run} className={cn("flex w-full items-center", run > 0 && "flow-run", className)}>
      <style href="template-flow" precedence="default">
        {CSS}
      </style>
      {nodes.map((node, i) => {
        const Icon = node.icon;
        return (
          <span key={i} aria-hidden className={cn("flex items-center", i > 0 && "min-w-0 flex-1")}>
            {i > 0 ? (
              <span className="relative h-0.5 min-w-1.5 flex-1 bg-line-strong">
                <span className="flow-line absolute inset-0 origin-left [transform:scaleX(0)] bg-primary" style={{ "--d": `${i * 0.45 - 0.3}s` } as CSSProperties} />
              </span>
            ) : null}
            <span className="relative flex shrink-0 flex-col items-center">
              <span
                className={cn(
                  "flow-node relative grid shrink-0 place-items-center ring-1 ring-line",
                  box,
                  node.shape === "person" || node.shape === "start" ? "rounded-full" : "rounded-md",
                  node.shape === "start" ? "bg-primary text-on-primary" : node.tile,
                  node.shape === "branch" && "scale-90 rotate-45",
                )}
                style={{ "--d": `${i * 0.45}s` } as CSSProperties}
              >
                <Icon className={node.shape === "branch" ? "-rotate-45" : undefined} />
              </span>
              {size === "lg" ? <span className="absolute top-full mt-1.5 text-micro whitespace-nowrap text-muted max-sm:hidden">{node.label}</span> : null}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function PlayFlow({ onPlay, describedBy, className }: { onPlay: () => void; describedBy: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label="Akışı Oynat"
      aria-describedby={describedBy}
      className={cn("relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-overlay text-primary-ink shadow-raised ring-1 ring-line transition-transform duration-150 hover:scale-105 active:scale-90 pointer-fine:size-9", className)}
    >
      <Play aria-hidden className="size-3.5 fill-current" />
    </button>
  );
}
