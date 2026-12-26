"use client";

import { FileText, Mail, MessageCircle, Plug } from "lucide-react";
import { useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Portrait } from "@/components/demos/Portrait";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import type { finalCta } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * The product in one picture: the same jobs lying around, then gathered into
 * one queue. It gathers by itself when it comes into view; the two buttons
 * replay it either way. The server draws the gathered state, so without
 * JavaScript or with reduced motion the finished queue is what you see.
 */

const ICONS = { mail: Mail, chat: MessageCircle, form: FileText, api: Plug } as const;

/* Where each job lies when nobody owns it: x in % of the row, y in px. */
const LOOSE = [
  { x: -7, y: 12, r: -5 },
  { x: 9, y: 2, r: 4 },
  { x: -3, y: 4, r: 2.5 },
  { x: 8, y: -4, r: -3.5 },
  { x: -8, y: -12, r: 4.5 },
] as const;

/** Nothing to listen to: the store only tells the server drawing from the live page. */
const never = () => () => {};

export function CtaGather({ flow }: { flow: (typeof finalCta)["flow"] }) {
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { once: true, amount: 0.6 });
  const reduced = useMotionPreference();
  const live = useSyncExternalStore(never, () => true, () => false);
  const [arrived, setArrived] = useState(false);
  const [chosen, setChosen] = useState<boolean | null>(null);
  // Scattered before it is seen, gathered once it is. A click takes over for good.
  const loose = chosen ?? (live && !reduced && !arrived);

  useEffect(() => {
    if (!inView) return;
    const timer = setTimeout(() => setArrived(true), 700);
    return () => clearTimeout(timer);
  }, [inView]);

  return (
    <div ref={stage} data-loose={loose} className="group/flow">
      <div role="group" aria-label={flow.label} className="mx-auto flex w-fit gap-1 rounded-full bg-surface-raised p-1">
        {[
          { value: true, label: flow.loose },
          { value: false, label: flow.gathered },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={loose === option.value}
            onClick={() => setChosen(option.value)}
            className="min-h-11 rounded-full px-4 text-base font-semibold text-muted transition-[background-color,color,scale] duration-200 hover:text-strong active:scale-[0.96] aria-pressed:bg-overlay aria-pressed:text-strong aria-pressed:shadow-raised"
          >
            {option.label}
          </button>
        ))}
      </div>

      <ul className="relative mt-6 space-y-2 overflow-hidden py-3">
        {flow.items.map((item, index) => {
          const Icon = ICONS[item.source];
          const spot = LOOSE[index % LOOSE.length];
          return (
            <li
              key={item.title}
              className="relative flex min-h-16 items-center gap-3 rounded-xl bg-overlay px-3 py-2 shadow-raised transition-[scale,translate,rotate] duration-700 ease-brand group-data-[loose=true]/flow:translate-x-(--x) group-data-[loose=true]/flow:translate-y-(--y) group-data-[loose=true]/flow:rotate-(--r) group-data-[loose=true]/flow:scale-[0.84] motion-reduce:transition-none"
              style={{ "--x": `${spot.x}%`, "--y": `${spot.y}px`, "--r": `${spot.r}deg`, transitionDelay: `${index * 60}ms` } as CSSProperties}
            >
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-wash text-primary-ink">
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1 text-base font-medium text-pretty text-strong">{item.title}</span>
              <span className="relative grid shrink-0 items-center justify-items-end">
                <span className="col-start-1 row-start-1 flex items-center gap-2 transition-opacity duration-300 group-data-[loose=true]/flow:opacity-0" aria-hidden={loose}>
                  <span className="text-small text-muted max-[22rem]:hidden">{item.due}</span>
                  <Portrait look={item.look} className="size-9 rounded-full" />
                  <span className="sr-only">{item.owner}</span>
                </span>
                <span aria-hidden className="col-start-1 row-start-1 grid size-9 place-items-center rounded-full border border-dashed border-line-strong text-small text-muted opacity-0 transition-opacity duration-300 group-data-[loose=true]/flow:opacity-100">
                  ?
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p role="status" className={cn("mt-3 min-h-10 text-center text-small text-pretty text-muted")}>
        {loose ? flow.looseNote : flow.gatheredNote}
      </p>
    </div>
  );
}
