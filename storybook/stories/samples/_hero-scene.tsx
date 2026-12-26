"use client";

import type { ReactNode } from "react";

/** What the menu and the buttons of a hero lead to: a short feature list and a price. */
export type SceneCopy = {
  title: string;
  items: readonly (readonly [title: string, body: string])[];
  price: string;
  priceNote: string;
};

export function Anchors({ copy }: { copy: SceneCopy }) {
  return (
    <div className="bg-page">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 py-20 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-20">
        <section id="ozellikler" aria-labelledby="scene-features" className="scroll-mt-20">
          <h2 id="scene-features" className="text-heading font-medium text-balance text-strong">
            {copy.title}
          </h2>
          <dl className="mt-6">
            {copy.items.map(([title, body]) => (
              <div key={title} className="grid gap-1 border-t border-line-soft py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-read font-medium text-strong">{title}</dt>
                <dd className="text-read text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="fiyat" aria-labelledby="scene-price" className="scroll-mt-20">
          <h2 id="scene-price" className="text-heading font-medium text-strong">
            Fiyat
          </h2>
          <p className="mt-6 border-t border-line-soft pt-4 text-title font-medium text-strong">{copy.price}</p>
          <p className="mt-1 text-read text-muted">{copy.priceNote}</p>
        </section>
      </div>
    </div>
  );
}

/** Stories wrap the hero with this: hero plus the places its links go to. */
export function Scene({ children, copy }: { children: ReactNode; copy: SceneCopy }) {
  return (
    <div className="min-h-dvh bg-page text-body">
      <main>{children}</main>
      <Anchors copy={copy} />
    </div>
  );
}
