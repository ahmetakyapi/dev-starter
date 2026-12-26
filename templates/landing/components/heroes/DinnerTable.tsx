"use client";

import { useState } from "react";
import type { DinnerScene } from "@/lib/content";
import { Dish } from "./DishArt";

function Plate({ course, state }: { course: number; state: "done" | "now" | "next" }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden className="size-full">
      <circle r="98" fill="var(--dish-china-rim)" />
      <circle r="88" fill="var(--dish-china)" />
      <circle r="68" fill="var(--dish-china-well)" />
      {state === "done" ? (
        // An eaten plate keeps what a real one keeps: a smear and two crumbs.
        <g fill="var(--dish-oil)">
          <path d="M-38 10 C-10 36 30 26 40 -4 C20 16 -8 22 -38 10 Z" opacity=".55" />
          <circle cx="16" cy="-22" r="4" />
          <circle cx="-8" cy="-10" r="2.5" />
        </g>
      ) : (
        <g transform="scale(1.08)" opacity={state === "next" ? 0.82 : 1}>
          <Dish course={course} />
        </g>
      )}
    </svg>
  );
}

/**
 * The fixed menu as a table: pick a plate and the evening moves to that course.
 * Earlier plates are empty, later ones wait. Native radios carry the arrows.
 */
export function DinnerTable({ scene }: { scene: DinnerScene }) {
  const [at, setAt] = useState(scene.start);
  const course = scene.courses[at];
  return (
    <div className="dinner min-w-0">
      <style href="hero-dinner" precedence="default">{`
        .dinner {
          /* Candlelight is warm in both themes; food tints follow the palette. */
          --dish-china: color-mix(in oklab, var(--chart-5) 9%, var(--on-brand));
          --dish-china-rim: color-mix(in oklab, var(--dish-china) 80%, var(--chart-ink));
          --dish-china-well: color-mix(in oklab, var(--dish-china) 94%, var(--chart-5));
          --dish-green: color-mix(in oklab, var(--chart-1) 82%, var(--chart-ink));
          --dish-leaf: color-mix(in oklab, var(--chart-1) 62%, var(--chart-5));
          --dish-gold: color-mix(in oklab, var(--chart-5) 88%, var(--on-brand));
          --dish-red: color-mix(in oklab, var(--chart-4) 62%, var(--chart-5));
          --dish-plum: color-mix(in oklab, var(--chart-4) 58%, var(--chart-3));
          --dish-cream: color-mix(in oklab, var(--chart-5) 26%, var(--on-brand));
          --dish-toast: color-mix(in oklab, var(--chart-5) 58%, var(--chart-ink));
          --dish-oil: color-mix(in oklab, var(--chart-5) 70%, var(--dish-china));
          --dish-shade: color-mix(in oklab, var(--chart-ink) 30%, transparent);
        }
        .dinner-wood { border-radius: var(--radius-xl); background: repeating-linear-gradient(178.6deg, transparent 0 34px, color-mix(in oklab, var(--chart-ink) 34%, transparent) 34px 36px), linear-gradient(color-mix(in oklab, var(--chart-5) 30%, var(--chart-ink)), color-mix(in oklab, var(--chart-4) 14%, color-mix(in oklab, var(--chart-5) 16%, var(--chart-ink)))); box-shadow: inset 0 1px 0 color-mix(in oklab, var(--chart-5) 40%, transparent), 0 24px 40px -24px var(--chart-ink); }
        .dinner-now { animation: dinner-in var(--duration-slow, .5s) cubic-bezier(.22,1,.36,1); }
        @keyframes dinner-in { from { transform: translateY(14px) rotate(-12deg); } }
        @keyframes dinner-flame { 50% { transform: scale(.94, 1.07) rotate(2deg); } }
        .dinner-flame { transform-box: fill-box; transform-origin: 50% 100%; }
        @media (prefers-reduced-motion: reduce) { .dinner-now { animation: none; } }
      `}</style>
      <div className="dinner-wood px-3 py-5 sm:px-10 sm:py-6">
      <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-10">
        <p aria-live="polite" className="order-2 text-center text-on-brand sm:order-none sm:text-right">
          <span className="block font-mono text-small text-on-brand/75 tabular-nums">
            {course.time} · {scene.courseWord} {at + 1}/{scene.courses.length}
          </span>
          <span className="mt-2 block text-title font-medium text-balance">{course.name}</span>
          <span className="mt-1 block text-small text-on-brand/75 text-pretty sm:ml-auto sm:max-w-56">{course.note}</span>
        </p>
        <div key={at} className="dinner-now order-1 mx-auto size-56 drop-shadow-2xl sm:order-none sm:size-64 lg:size-72">
          <Plate course={at} state="now" />
        </div>
        <svg viewBox="0 0 160 190" aria-hidden className="hidden h-52 justify-self-start sm:block">
          <radialGradient id="dinner-glow">
            <stop offset="0" stopColor="var(--chart-5)" stopOpacity=".55" />
            <stop offset="1" stopColor="var(--chart-5)" stopOpacity="0" />
          </radialGradient>
          <circle cx="80" cy="62" r="78" fill="url(#dinner-glow)" />
          <path className="dinner-flame" d="M80 30 C96 52 98 68 80 80 C62 68 66 50 80 30 Z" fill="var(--dish-gold)" />
          <path d="M80 56 C87 66 87 72 80 78 C73 72 74 65 80 56 Z" fill="var(--dish-cream)" />
          <path d="M62 82 H98 L92 94 H68 Z" fill="var(--dish-toast)" />
          <path d="M68 94 C34 112 36 158 62 168 H98 C124 158 126 112 92 94 Z" fill="color-mix(in oklab, var(--chart-5) 46%, var(--chart-ink))" />
          <path d="M58 118 C48 132 50 148 60 156" stroke="var(--dish-gold)" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
          <path d="M52 168 H108 L116 180 H44 Z" fill="var(--dish-toast)" />
        </svg>
      </div>
      <fieldset className="mt-6">
        <legend className="sr-only">{scene.label}</legend>
        <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-3">
          {scene.courses.map((item, i) => (
            <label key={item.name} className="relative mx-auto aspect-square w-full max-w-20 min-w-11 cursor-pointer rounded-full transition-transform hover:-translate-y-1 has-checked:ring-2 has-checked:ring-on-brand has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-on-brand">
              <input type="radio" name="dinner-course" checked={i === at} onChange={() => setAt(i)} className="sr-only" />
              <span className="sr-only">{`${item.time} ${item.name}`}</span>
              <Plate course={i} state={i < at ? "done" : i === at ? "now" : "next"} />
            </label>
          ))}
        </div>
      </fieldset>
      </div>
      <p className="mt-3 text-center text-small text-on-brand/70">{scene.hint}</p>
    </div>
  );
}
