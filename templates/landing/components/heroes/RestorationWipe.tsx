"use client";

import { ChevronsLeftRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { HOUSE_BOX, RestoredHouse, SurveyHouse } from "./HouseArt";

export type HouseCopy = {
  /** What a screen reader hears for the drawing. */
  label: string;
  slider: string;
  survey: string;
  restored: string;
  hint: string;
  marks: readonly string[];
};

/**
 * The studio's two deliverables on one wall: drag the line and the survey
 * drawing becomes the repaired house. A native range does the work, so mouse,
 * touch and arrow keys behave the same; it rests half way, showing both.
 */
export function RestorationWipe({ copy }: { copy: HouseCopy }) {
  const [at, setAt] = useState(50);
  return (
    <figure className="house min-w-0" style={{ "--at": `${at}%` } as CSSProperties}>
      <style href="hero-house" precedence="default">{`
        .house {
          /* The night scene owns its colours; tints come from the palette. */
          --house-stone-a: color-mix(in oklab, var(--chart-5) 22%, color-mix(in oklab, var(--on-brand) 66%, var(--chart-ink)));
          --house-stone-b: color-mix(in oklab, var(--house-stone-a) 82%, var(--chart-ink));
          --house-stone-c: color-mix(in oklab, var(--house-stone-a) 66%, var(--chart-ink));
          --house-mortar: color-mix(in oklab, var(--house-stone-a) 45%, var(--chart-ink));
          --house-plaster: color-mix(in oklab, var(--chart-5) 32%, color-mix(in oklab, var(--on-brand) 72%, var(--chart-ink)));
          --house-plaster-lit: color-mix(in oklab, var(--house-plaster) 82%, var(--on-brand));
          --house-wood: color-mix(in oklab, var(--chart-4) 34%, color-mix(in oklab, var(--chart-5) 30%, var(--chart-ink)));
          --house-wood-deep: color-mix(in oklab, var(--house-wood) 58%, var(--chart-ink));
          --house-tile: color-mix(in oklab, var(--chart-4) 66%, color-mix(in oklab, var(--chart-5) 52%, var(--chart-ink)));
          --house-tile-deep: color-mix(in oklab, var(--house-tile) 68%, var(--chart-ink));
          --house-light: color-mix(in oklab, var(--chart-5) 70%, var(--on-brand));
          --house-glass: color-mix(in oklab, var(--primary) 38%, var(--chart-ink));
          --house-leaf: color-mix(in oklab, var(--chart-1) 46%, var(--chart-ink));
          --house-leaf-lit: color-mix(in oklab, var(--chart-1) 66%, var(--chart-ink));
          --house-line: color-mix(in oklab, var(--on-brand) 74%, transparent);
          --house-damage: color-mix(in oklab, var(--chart-4) 78%, var(--on-brand));
          --house-damage-ink: color-mix(in oklab, var(--chart-4) 45%, var(--on-brand));
        }
        .house-after { clip-path: inset(0 calc(100% - var(--at)) 0 0); }
        .house-before { clip-path: inset(0 0 0 var(--at)); }
        .house-paper { background-image: linear-gradient(color-mix(in oklab, var(--on-brand) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--on-brand) 7%, transparent) 1px, transparent 1px); background-size: 24px 24px; mask-image: linear-gradient(transparent, black 30%, black 80%, transparent); }
        .house-range { touch-action: pan-y; }
        .house-range::-webkit-slider-thumb { appearance: none; width: 44px; height: 100%; }
        .house-range::-moz-range-thumb { width: 44px; height: 100%; opacity: 0; }
        .house-range:focus-visible ~ .house-handle > span { outline: 3px solid var(--on-brand); outline-offset: 3px; }
      `}</style>
      <div className="relative h-72 sm:h-96 lg:h-[29rem]">
        <div aria-hidden className="house-before house-paper absolute inset-0" />
        <svg viewBox={HOUSE_BOX} preserveAspectRatio="xMidYMax slice" role="img" aria-label={copy.label} className="house-before absolute inset-0 size-full">
          <SurveyHouse marks={copy.marks} />
        </svg>
        <svg viewBox={HOUSE_BOX} preserveAspectRatio="xMidYMax slice" aria-hidden className="house-after absolute inset-0 size-full">
          <RestoredHouse />
        </svg>
        <input
          type="range"
          min={4}
          max={96}
          step={2}
          value={at}
          onChange={(event) => setAt(Number(event.target.value))}
          aria-label={copy.slider}
          aria-valuetext={`${copy.restored} %${at}`}
          className="house-range absolute inset-0 z-10 size-full cursor-ew-resize appearance-none bg-transparent outline-none"
        />
        <div aria-hidden className="house-handle pointer-events-none absolute inset-y-0 left-[var(--at)] w-px bg-on-brand/70">
          <span className="absolute top-1/4 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full bg-on-brand text-chart-ink">
            <ChevronsLeftRight className="size-5" />
          </span>
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-small text-on-brand/80">
        <span className="font-mono text-on-brand">{copy.restored}</span>
        <span className="order-last w-full text-center sm:order-none sm:w-auto">{copy.hint}</span>
        <span className="font-mono text-on-brand">{copy.survey}</span>
      </figcaption>
    </figure>
  );
}
