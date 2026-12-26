"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * scroll-stage: the section is three screens tall and the stage is sticky; the active step follows
 * the scroll, and pressing a step scrolls to it. Wide screens list all three sentences (inactive ones
 * muted), narrow screens show the active one under three numbered buttons. Under reduced motion the
 * stickiness is gone and the three sentences and three scenes stack (CSS decides).
 */
export function StageFrame({
  lines,
  scenes,
  sample,
  head,
  actions,
}: {
  lines: readonly string[];
  scenes: readonly ReactNode[];
  sample: string;
  head: ReactNode;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActive(Math.min(lines.length - 1, Math.max(0, Math.floor(value * lines.length))));
  });

  function go(index: number) {
    setActive(index);
    const node = ref.current;
    if (!node || reduce) return;
    const room = node.offsetHeight - window.innerHeight;
    const top = node.getBoundingClientRect().top + window.scrollY + (room * (index + 0.5)) / lines.length;
    window.scrollTo({ top, behavior: "smooth" });
  }

  const number = (index: number) => (
    <span
      aria-hidden
      className={cn("grid size-7 shrink-0 place-items-center rounded-full text-small tabular-nums", index === active ? "bg-primary text-on-primary" : "bg-surface text-muted")}
    >
      {index + 1}
    </span>
  );

  return (
    <div ref={ref} className="stage">
      <div className="stage-pin mx-auto grid max-w-6xl content-start gap-4 px-4 pt-20 pb-6 sm:gap-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:content-center lg:items-center lg:gap-12 lg:pt-0 motion-reduce:lg:items-start motion-reduce:lg:pt-20">
        <div className="min-w-0">
          {head}
          <div className="mt-4 flex gap-1 motion-reduce:hidden lg:hidden">
            {lines.map((text, index) => (
              <button key={text} type="button" aria-label={text} aria-current={index === active ? "step" : undefined} onClick={() => go(index)} className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
                {number(index)}
              </button>
            ))}
          </div>
          <ol className="stage-lines mt-2 lg:mt-8 lg:gap-1 motion-reduce:gap-3">
            {lines.map((text, index) => (
              <li
                key={text}
                className={cn(
                  "transition-opacity duration-300 motion-reduce:visible motion-reduce:opacity-100 motion-reduce:[grid-area:auto] lg:visible lg:opacity-100 lg:[grid-area:auto]",
                  "[grid-area:1/1]",
                  index === active ? "opacity-100" : "invisible opacity-0",
                )}
              >
                <button
                  type="button"
                  aria-current={index === active ? "step" : undefined}
                  onClick={() => go(index)}
                  className={cn(
                    "flex min-h-11 w-full items-start gap-3 rounded-xl py-2 text-left text-read font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-line-focus sm:text-lead lg:-mx-3 lg:px-3 lg:hover:bg-surface",
                    index === active ? "text-strong lg:bg-surface" : "text-muted motion-reduce:text-strong",
                  )}
                >
                  <span className="hidden lg:contents">{number(index)}</span>
                  {text}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-8 hidden lg:block">{actions}</div>
        </div>

        <div className="grid min-w-0 motion-reduce:gap-3">
          {scenes.map((scene, index) => {
            const on = index === active || Boolean(reduce);
            return (
              <div
                key={index}
                data-on={on || undefined}
                inert={!on}
                className={cn(
                  "stage-scene relative aspect-[10/9] min-w-0 overflow-hidden rounded-2xl bg-surface transition-[opacity,translate] duration-500 [grid-area:1/1] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:[grid-area:auto] sm:aspect-[5/4] lg:aspect-[10/9]",
                  index === active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                )}
              >
                {scene}
                <span className="absolute top-3 right-3 rounded-full bg-overlay px-2.5 py-0.5 text-micro text-muted">{sample}</span>
              </div>
            );
          })}
        </div>

        <div className="lg:hidden">{actions}</div>
      </div>
    </div>
  );
}
