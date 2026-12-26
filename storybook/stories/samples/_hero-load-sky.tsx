"use client";

import { AlertTriangle, Check, MoveHorizontal } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { FURNACE_HOURS, LIMIT, clock, day, verdict } from "./_hero-load-data";

const TOP = 500;
const pct = (kw: number) => `${(kw / TOP) * 100}%`;

/* The day of three sites stands on the horizon like a second skyline; the furnace
   shift is a native range laid over the whole sky, so drag, tap and arrows all work. */
const CSS = `
.load-sky { container-type: inline-size; }
.load-land { background: color-mix(in oklab, var(--primary) 16%, var(--chart-ink)); }
.load-sky input { appearance: none; background: transparent; touch-action: pan-y; cursor: grab; }
.load-sky input:active { cursor: grabbing; }
.load-sky input::-webkit-slider-runnable-track { height: 100%; }
.load-sky input::-webkit-slider-thumb { appearance: none; width: calc(100cqw / ${24 / FURNACE_HOURS}); height: 100%; opacity: 0; }
.load-sky input::-moz-range-thumb { width: calc(100cqw / ${24 / FURNACE_HOURS}); height: 100%; opacity: 0; border: 0; }
.load-bar, .load-window { transition: transform .5s var(--ease-brand), opacity .3s; transform-origin: bottom; }
@media (prefers-reduced-motion: reduce) { .load-bar, .load-window { transition: none; } }
`;

export function LoadSky() {
  const [start, setStart] = useState(12);
  const { hours } = day(start);
  const result = verdict(start);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <style href="hero-load-sky" precedence="default">
        {CSS}
      </style>

      <p className={"flex min-h-12 items-center justify-center gap-2 text-center text-small text-on-brand sm:text-base"}>
        <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full text-chart-ink", result.over ? "bg-warning-fill" : "bg-chart-1")}>
          {result.over ? <AlertTriangle className="size-3.5" strokeWidth={2.5} /> : <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span aria-live="polite">
          <span className="max-sm:sr-only">{result.span} </span>
          {result.text}
        </span>
      </p>

      <div className="load-sky relative mt-7 min-h-44 flex-1">
        <div aria-hidden className="absolute inset-0 flex items-end">
          {hours.map(({ hour, base, total, furnace }) => (
            <span key={hour} className="relative h-full flex-1">
              <span className="load-bar absolute inset-x-[12%] bottom-0 h-full rounded-t-[3px] bg-on-brand/20" style={{ transform: `scaleY(${base / TOP})` }} />
              <span
                className="load-bar absolute inset-x-[12%] h-full rounded-t-[3px] bg-[color-mix(in_oklab,var(--primary)_55%,var(--on-brand))]"
                style={{ bottom: pct(base), transform: `scaleY(${furnace / TOP})` }}
              />
              <span
                className="load-bar absolute inset-x-[12%] h-full rounded-t-[3px] bg-warning-fill"
                style={{ bottom: pct(LIMIT), transform: `scaleY(${Math.max(0, total - LIMIT) / TOP})` }}
              />
            </span>
          ))}
        </div>

        <div aria-hidden className="absolute inset-x-0 border-t border-dashed border-on-brand/70" style={{ bottom: pct(LIMIT) }}>
          <span className="absolute bottom-1 left-0 font-mono text-small text-on-brand">Sözleşme Gücü {LIMIT} kW</span>
        </div>

        <input
          type="range"
          min={0}
          max={24 - FURNACE_HOURS}
          value={start}
          onChange={(event) => setStart(Number(event.target.value))}
          aria-label="Fırın Vardiyasının Saati"
          aria-valuetext={`${result.span} ${result.text}`}
          className="peer absolute inset-0 size-full outline-none"
        />

        {/* The shift itself: a bracket that travels with the value. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-2 bottom-0 rounded-t-xl border-x border-t border-on-brand/50 bg-on-brand/5 transition-[left] duration-300 ease-[var(--ease-brand)] peer-hover:bg-on-brand/10 peer-focus-visible:border-2 peer-focus-visible:border-on-brand motion-reduce:transition-none"
          style={{ left: `${(start / 24) * 100}%`, width: `${(FURNACE_HOURS / 24) * 100}%` }}
        >
          <span className="absolute top-0 left-1/2 inline-flex h-8 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-on-brand px-3 text-small font-semibold whitespace-nowrap text-chart-ink shadow-raised">
            <MoveHorizontal className="size-3.5" strokeWidth={2.5} />
            Fırın
          </span>
        </div>
      </div>

      <div aria-hidden className="flex border-t border-on-brand/40 pt-1.5 font-mono text-small text-on-brand">
        {[0, 4, 8, 12, 16, 20].map((hour) => (
          <span key={hour} className="flex-1">
            {clock(hour)}
          </span>
        ))}
      </div>

      <Sites start={start} />
    </div>
  );
}

/* The three sites under the horizon, each with what it draws while the shift runs. */
function Sites({ start }: { start: number }) {
  const sites = [
    { name: "Fabrika", note: "Gebze", art: <Plant night={start >= 17 || start < 4} /> },
    { name: "Soğuk Depo", note: "Manisa", art: <ColdStore /> },
    { name: "Mağaza", note: "Bursa", art: <Shop /> },
  ];
  return (
    <ul className="relative mt-3 grid grid-cols-3 gap-2 sm:gap-8">
      {/* The land the sites stand on runs to both edges, under the customer strip too. */}
      <li aria-hidden className="load-land absolute top-13 left-1/2 -z-10 h-96 w-screen -translate-x-1/2 border-t border-on-brand/30 sm:top-18" />
      {sites.map((site) => (
        <li key={site.name} className="flex flex-col items-center gap-1.5">
          <svg aria-hidden viewBox="0 0 96 52" className="block h-13 w-24 shrink-0 sm:h-18 sm:w-33">
            {site.art}
          </svg>
          <span className="text-center text-small leading-tight text-on-brand">
            <span className="font-semibold max-sm:block">{site.name}</span>
            <span className="text-on-brand/75 sm:ml-1.5">{site.note}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

const WALL = "fill-[color-mix(in_oklab,var(--primary)_35%,var(--on-brand))]";
const SIDE = "fill-[color-mix(in_oklab,var(--primary)_55%,var(--chart-ink))]";
const LIT = "fill-warning-fill";

function Plant({ night }: { night: boolean }) {
  return (
    <>
      <path className={SIDE} d="M72 8h8v44h-8z" />
      <path className={WALL} d="M8 52V24l18-10v10l18-10v10l18-10v10h6v28z" />
      {[14, 28, 42, 56].map((x) => (
        <path key={x} className={night ? LIT : SIDE} d={`M${x} 34h8v8h-8z`} />
      ))}
    </>
  );
}

function ColdStore() {
  return (
    <>
      <path className={WALL} d="M10 52V22h76v30z" />
      <path className={SIDE} d="M8 18h80v5H8zM20 30h22v22H20z" />
      {[56, 72].map((x) => (
        <g key={x}>
          <circle className={SIDE} cx={x} cy={36} r={6.5} />
          <path className={WALL} d={`M${x - 5} 36h10M${x} 31v10`} stroke="currentColor" />
          <circle className={WALL} cx={x} cy={36} r={2} />
        </g>
      ))}
    </>
  );
}

function Shop() {
  return (
    <>
      <path className={WALL} d="M16 52V14h64v38z" />
      <path className={SIDE} d="M14 10h68v8H14z" />
      <path className={LIT} d="M22 34h30v14H22z" />
      <path className={SIDE} d="M60 34h14v18H60z" />
      {[14, 31, 48, 65].map((x) => (
        <path key={x} className={SIDE} d={`M${x} 22h17v5a8.5 6 0 0 1-17 0z`} opacity={x % 2 ? 0.65 : 1} />
      ))}
    </>
  );
}
