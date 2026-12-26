"use client";

import { ArrowDown, Check } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Portrait } from "@/components/demos/Portrait";
import type { Testimonial } from "@/lib/content";
import { DUR, EASE, exitOf } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
 * One voice at a time: the speaker, the sentence, and what changed for them
 * (loose pieces that settle into one). People are tabs below.
 *
 * No auto-rotation: text that changes mid-sentence cannot be read (WCAG 2.2.2).
 * Keyboard: arrows, Home, End (WAI-ARIA tabs, automatic activation). The
 * highlight slides between tabs with a transform, so nothing reflows. Without
 * JavaScript the first person is shown complete.
 */

/* Where each loose piece sits before it settles: deliberately uneven. */
const LOOSE = [
  { x: -14, rotate: -5 },
  { x: 22, rotate: 4 },
  { x: -4, rotate: -2 },
] as const;

function Change({ change }: { change: Testimonial["change"] }) {
  return (
    <div>
      <p className="text-small font-semibold text-strong">{change.label}</p>
      <p className="mt-4 text-micro font-semibold text-muted">Önce</p>
      <ul className="mt-2 flex flex-col items-center gap-1.5">
        {change.before.map((piece, index) => (
          <m.li
            key={piece}
            className="rounded-md border border-dashed border-line-strong bg-page px-3 py-1.5 text-small text-muted"
            initial={{ opacity: 0, x: 0, rotate: 0 }}
            animate={{ opacity: 1, x: LOOSE[index % LOOSE.length].x, rotate: LOOSE[index % LOOSE.length].rotate }}
            transition={{ duration: DUR.slow, ease: EASE, delay: index * 0.06 }}
          >
            {piece}
          </m.li>
        ))}
      </ul>
      <ArrowDown aria-hidden className="mx-auto my-3 size-4 text-muted" />
      <p className="text-micro font-semibold text-muted">Sonra</p>
      <m.div
        className="mt-2 flex items-center gap-3 rounded-lg bg-overlay p-3 shadow-raised"
        initial={{ opacity: 0, y: -10, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: DUR.slow, ease: EASE, delay: 0.24 }}
      >
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
          <Check className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-semibold text-strong">{change.after.title}</span>
          <span className="block text-small text-pretty text-muted">{change.after.detail}</span>
        </span>
      </m.div>
    </div>
  );
}

export function TestimonialPicker({ items, label }: { items: readonly Testimonial[]; label: string }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active];

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? active === last ? 0 : active + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? active === 0 ? last : active - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  if (!current) return null;

  return (
    <div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`} className="grid items-stretch gap-4 lg:grid-cols-12">
        <div className="flex min-h-[18rem] flex-col rounded-2xl bg-surface p-6 sm:p-10 lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <m.figure
              key={active}
              className="flex flex-1 flex-col justify-between gap-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: exitOf(DUR.base) }}
              transition={{ duration: DUR.base, ease: EASE }}
            >
              <blockquote className="quote-text font-medium text-strong">“{current.quote}”</blockquote>
              <figcaption className="flex items-center gap-4">
                <Portrait look={current.look} className="size-20 rounded-xl sm:size-24" />
                <span className="min-w-0">
                  <span className="block text-lead font-semibold text-strong">{current.name}</span>
                  <span className="block text-base text-pretty text-muted">{current.role}</span>
                </span>
              </figcaption>
            </m.figure>
          </AnimatePresence>
        </div>
        <div className="overflow-hidden rounded-2xl bg-surface p-6 lg:col-span-4">
          <Change key={active} change={current.change} />
        </div>
      </div>

      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKey}
        className="relative isolate mt-4 grid auto-rows-fr sm:grid-cols-[repeat(var(--count),minmax(0,1fr))]"
        style={{ "--count": items.length, "--active": active } as CSSProperties}
      >
        {/* The highlight: one tile that travels to the chosen person. */}
        <span
          aria-hidden
          className="absolute top-0 left-0 -z-10 h-[calc(100%/var(--count))] w-full translate-y-[calc(var(--active)*100%)] rounded-xl bg-overlay shadow-raised transition-transform duration-500 ease-brand motion-reduce:transition-none sm:h-full sm:w-[calc(100%/var(--count))] sm:translate-x-[calc(var(--active)*100%)] sm:translate-y-0"
          style={{ "--count": items.length } as CSSProperties}
        />
        {items.map((person, index) => {
          const selected = index === active;
          return (
            <button
              key={person.name}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`${base}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={cn(
                "flex min-h-16 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-[background-color,scale] duration-200 active:scale-[0.98]",
                !selected && "hover:bg-surface",
              )}
            >
              <Portrait look={person.look} className="size-11 rounded-full" />
              <span className="min-w-0">
                <span className={cn("block text-base font-semibold", selected ? "text-strong" : "text-body")}>{person.name}</span>
                <span className="block text-small text-pretty text-muted">{person.role}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
