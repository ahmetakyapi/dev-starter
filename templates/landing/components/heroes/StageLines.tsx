"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import type { StageScene } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * scroll-stage: bölüm üç ekran boyu, sahne yapışkan; kaydırdıkça etkin adım
 * ve sağındaki ürün hali birlikte değişir. İlk adım ilk karede sahnededir.
 * Geniş ekranda üç cümle de okunur (etkin olmayan soluk), dar ekranda yalnız
 * etkin olan. Hareketi azaltan okuyucuda yapışkanlık kalkar ve üç cümle ile
 * üç sahne alt alta durur (kararı CSS veriyor).
 */
export function StageFrame({
  lines,
  scenes,
  sample,
  head,
  actions,
}: {
  lines: readonly string[];
  scenes: readonly StageScene[];
  sample: string;
  head: ReactNode;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActive(Math.min(lines.length - 1, Math.max(0, Math.floor(value * lines.length))));
  });

  return (
    <div ref={ref} className="stage">
      <div className="stage-pin mx-auto grid max-w-6xl content-start gap-6 px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:grid-cols-2 lg:content-center lg:items-center lg:gap-12 lg:pt-16">
        <div className="min-w-0">
          {head}
          <ol className="stage-lines mt-6 lg:mt-8 lg:gap-1 motion-reduce:gap-3">
            {lines.map((text, index) => (
              <li
                key={text}
                aria-current={index === active ? "step" : undefined}
                className={cn(
                  "flex gap-3 text-read font-medium transition-[opacity,color] duration-300 sm:text-lead motion-reduce:opacity-100 motion-reduce:[grid-area:auto] motion-reduce:text-strong lg:py-2 lg:opacity-100 lg:[grid-area:auto]",
                  "[grid-area:1/1]",
                  index === active ? "text-strong opacity-100" : "text-muted opacity-0",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-small tabular-nums",
                    index === active ? "bg-primary text-on-primary" : "bg-surface text-muted",
                  )}
                >
                  {index + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
          <div className="mt-8 hidden lg:block">{actions}</div>
        </div>

        <div className="grid min-w-0 motion-reduce:gap-3">
          {scenes.map((scene, index) => (
            <div
              key={scene.title}
              className={cn(
                "rounded-2xl bg-surface p-2 transition-[opacity,translate] duration-300 [grid-area:1/1] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:[grid-area:auto] sm:p-3",
                index === active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
              )}
            >
              <div className="flex items-center justify-between gap-3 px-3 pt-1 pb-3">
                <p className="text-base font-semibold text-strong">{scene.title}</p>
                <span className="text-micro text-muted">{sample}</span>
              </div>
              <ul className="divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
                {scene.rows.map((row) => (
                  <li key={row.label} className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 py-2.5 sm:min-h-16">
                    <span className="text-base font-medium text-strong">{row.label}</span>
                    <span className="text-small text-muted tabular-nums">{row.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:hidden">{actions}</div>
      </div>
    </div>
  );
}
