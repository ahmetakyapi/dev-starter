import type { ReactNode } from "react";
import { expect } from "storybook/test";
import { cn } from "@/lib/utils";

export type Target = readonly [id: string, title: string, text: string, extra?: ReactNode];

/**
 * The places an example's in-page links lead to: a short section per link, ringed
 * while it is the current target, so a press visibly arrives somewhere.
 */
export function Targets({ items, className }: { items: readonly Target[]; className?: string }) {
  return (
    <div className={cn("mx-auto grid w-full max-w-5xl gap-3 px-4 py-8 text-start sm:grid-cols-2", className)}>
      {items.map(([id, title, text, extra]) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-title`}
          className="scroll-mt-24 rounded-xl bg-surface p-5 ring-1 ring-line-soft target:ring-2 target:ring-line-focus"
        >
          <h2 id={`${id}-title`} className="text-read font-semibold text-strong">
            {title}
          </h2>
          <p className="mt-1.5 text-base text-body">{text}</p>
          {extra}
        </section>
      ))}
    </div>
  );
}

/** Story check: every in-page link has a place to go. */
export async function expectLinksLand(root: HTMLElement) {
  const links = [...root.querySelectorAll('a[href^="#"]')].filter((link) => link.getAttribute("href")!.length > 1);
  await expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const id = link.getAttribute("href")!.slice(1);
    await expect(root.ownerDocument.getElementById(id), `#${id}`).not.toBeNull();
  }
}
