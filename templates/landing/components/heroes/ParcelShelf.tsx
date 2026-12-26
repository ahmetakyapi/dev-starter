"use client";

import { Check, RotateCcw } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SAMPLE_NOTE, type ShelfScene } from "@/lib/content";
import { DUR, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Desk, Parcel } from "./ParcelArt";

/*
 * The signature of the calm hero: choosing a parcel plays its three stops (arrived, told,
 * collected) and its place on the shelf empties. At rest one parcel is already collected, so
 * the whole story is readable without touching anything.
 */

const DONE = 3;

export function ParcelShelf({ scene }: { scene: ShelfScene }) {
  const reduce = useMotionPreference();
  const [chosen, setChosen] = useState(scene.initial);
  const [step, setStep] = useState(DONE);
  const [gone, setGone] = useState<readonly string[]>([scene.initial]);
  const timers = useRef<number[]>([]);
  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => stop, []);

  const parcel = scene.parcels.find((item) => item.id === chosen) ?? scene.parcels[0];

  function play(id: string) {
    stop();
    setChosen(id);
    // A parcel left mid-way counts as collected; the chosen one comes back to be played.
    const before = step < DONE ? [...gone, chosen] : gone;
    if (reduce) {
      setStep(DONE);
      setGone([...new Set([...before, id])]);
      return;
    }
    setGone(before.filter((item) => item !== id));
    setStep(1);
    timers.current = [
      window.setTimeout(() => setStep(2), 800),
      window.setTimeout(() => {
        setStep(DONE);
        setGone((all) => [...all, id]);
      }, 2000),
    ];
  }

  const rows = [scene.parcels.slice(0, 4), scene.parcels.slice(4, 8)];
  const waiting = scene.parcels.slice(0, 8).filter((item) => !gone.includes(item.id)).length;

  return (
    <figure aria-label={scene.label} className="shelf rounded-2xl p-3 sm:p-5">
      <style href="hero-shelf" precedence="default">{`
        .shelf {
          --shelf-wall: color-mix(in oklab, var(--chart-5) 20%, var(--page-bg));
          --shelf-wood: color-mix(in oklab, color-mix(in oklab, var(--chart-4) 30%, var(--chart-5)) 56%, var(--page-bg));
          --shelf-edge: color-mix(in oklab, var(--shelf-wood) 68%, var(--chart-ink));
          background: var(--shelf-wall);
        }
        .shelf-row { border-bottom: .625rem solid var(--shelf-wood); box-shadow: 0 .25rem 0 var(--shelf-edge), 0 .9rem .8rem -.5rem color-mix(in oklab, var(--chart-ink) 22%, transparent); }
      `}</style>
      <figcaption className="flex items-baseline justify-between gap-3 text-small text-body">
        <span>
          <span className="text-title font-semibold text-strong tabular-nums">{waiting}</span> Paket Rafta
        </span>
        <span>{SAMPLE_NOTE}</span>
      </figcaption>

      <div className="mt-1">
        {rows.map((row, r) => (
          <ul key={r} className="shelf-row grid grid-cols-4 items-end gap-x-1 px-1 pt-7 sm:gap-x-3 sm:px-3">
            {row.map((item) => {
              const empty = gone.includes(item.id);
              const active = item.id === chosen;
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => play(item.id)}
                    aria-pressed={active}
                    aria-label={`${item.flat}, ${item.kind}, ${empty ? "teslim edildi" : "bekliyor"}`}
                    className="group relative block aspect-[88/80] w-full cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <AnimatePresence initial={false}>
                      {empty ? (
                        <m.span
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1, transition: { delay: 0.25, duration: DUR.slow } }}
                          exit={{ opacity: 0, transition: { duration: DUR.fast } }}
                          className="absolute inset-x-2 top-1/3 bottom-0 grid place-content-center justify-items-center gap-0.5 rounded-t-md border border-b-0 border-dashed border-line-strong text-muted group-hover:border-primary group-hover:text-primary-ink"
                        >
                          <Check aria-hidden className="size-4 text-success" />
                          <span className="text-micro font-semibold tabular-nums">{item.flat}</span>
                        </m.span>
                      ) : (
                        <m.span
                          key="parcel"
                          initial={{ opacity: 0, y: -36 }}
                          animate={{ opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE } }}
                          exit={{ opacity: 0, y: -44, transition: { duration: DUR.page, ease: EASE } }}
                          className="absolute inset-0 transition-transform duration-200 group-hover:-translate-y-1 group-active:translate-y-0"
                        >
                          <Parcel kind={item.kind} flat={item.flat} chosen={active} />
                        </m.span>
                      )}
                    </AnimatePresence>
                  </button>
                  {active && step === 2 ? (
                    <m.span
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: DUR.base, ease: EASE }}
                      className="pointer-events-none absolute -top-5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-primary px-2.5 py-1 text-micro font-semibold whitespace-nowrap text-on-primary"
                    >
                      Haber Gitti
                    </m.span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ))}
        <div className="mx-auto mt-5 max-w-[26rem]">
          <Desk />
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-overlay p-3 sm:p-4">
        <p className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-base font-semibold text-strong">
            Daire {parcel.flat.replace("D.", "")} · {parcel.kind}
          </span>
          {gone.length > 1 ? (
            <button
              type="button"
              onClick={() => {
                stop();
                setGone([scene.initial]);
                setChosen(scene.initial);
                setStep(DONE);
              }}
              className="flex min-h-11 items-center gap-1.5 rounded-md px-3 text-small font-semibold text-primary-ink hover:bg-primary-wash"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Rafı Doldur
            </button>
          ) : (
            <span className="text-small text-muted">{scene.hint}</span>
          )}
        </p>
        <ol aria-live="polite" className="mt-2 grid grid-cols-3">
          {scene.steps.map((label, i) => {
            const done = i < step;
            return (
              <li key={label} className={cn("relative border-t-2 pt-3 pr-2 transition-colors duration-500", done ? "border-primary" : "border-line-strong")}>
                <span aria-hidden className={cn("absolute -top-[0.4375rem] left-0 size-3 rounded-full border-2 transition-colors duration-500", done ? "border-primary bg-primary" : "border-line-strong bg-page")} />
                <p className={cn("text-small font-medium text-balance sm:text-base", done ? "text-strong" : "text-muted")}>{label}</p>
                <p className="mt-0.5 text-small text-muted tabular-nums">{done ? (i === 2 ? `${parcel.times[i]} · ${parcel.by}` : parcel.times[i]) : "Bekliyor"}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}
