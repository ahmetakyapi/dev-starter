"use client";

import { Check, Droplets, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SAMPLE_NOTE, type IrrigationScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { IRRIGATION_CSS } from "./Irrigation.styles";
import { FarmDrawing, Horizon, NARROW, WIDE } from "./IrrigationField";

/*
 * The signature of the horizon hero: the visitor picks a plot, approves an hour and watches the
 * water reach it. Plot moisture, the week's water and the dry count all derive from that one run.
 */
const RUN_MS = 2600;

/** "05.30" + 90 minutes. */
const after = (time: string, minutes: number) => {
  const [h, m] = time.split(".").map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}.${String(total % 60).padStart(2, "0")}`;
};

export function Irrigation({ scene }: { scene: IrrigationScene }) {
  const reduce = useMotionPreference();
  const firstDry = scene.plots.findIndex((plot) => plot.moisture < scene.low);
  const [selected, setSelected] = useState(Math.max(0, firstDry));
  const [time, setTime] = useState(scene.times[0]);
  const [watered, setWatered] = useState<Record<number, string>>({});
  const [run, setRun] = useState<{ plot: number; time: string; progress: number } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const share = (i: number) => (i in watered ? 1 : run?.plot === i ? run.progress : 0);
  const moisture = scene.plots.map((plot, i) => plot.moisture + (scene.target - plot.moisture) * share(i));
  const added = scene.plots.reduce((sum, plot, i) => sum + plot.liters * share(i), 0);
  const today = scene.weekly.length - 1;
  const week = scene.weekly.map((value, i) => (i === today ? value + added : value));
  const total = Math.round(week.reduce((sum, value) => sum + value, 0));
  const peak = Math.max(...scene.weekly) * 1.15;
  const dry = scene.plots.flatMap((_, i) => (moisture[i] < scene.low ? [i] : []));

  const plot = scene.plots[selected];
  const needs = plot.moisture < scene.low && !(selected in watered);
  const running = run?.plot === selected ? run : null;
  const planned = running?.time ?? watered[selected];
  const nextDry = dry.find((i) => i !== selected);
  const progress = selected in watered ? 1 : (running?.progress ?? 0);
  const reached = planned ? (progress >= 1 ? 3 : progress > 0.15 ? 2 : 1) : 0;

  const approve = () => {
    if (run || !needs) return;
    const target = selected;
    if (reduce) {
      setWatered((done) => ({ ...done, [target]: time }));
      return;
    }
    const started = performance.now();
    setRun({ plot: target, time, progress: 0.01 });
    timer.current = window.setInterval(() => {
      const value = Math.min(1, (performance.now() - started) / RUN_MS);
      if (value < 1) return setRun({ plot: target, time, progress: value });
      window.clearInterval(timer.current);
      setWatered((done) => ({ ...done, [target]: time }));
      setRun(null);
    }, 60);
  };
  const reset = () => {
    setWatered({});
    setSelected(Math.max(0, firstDry));
    setTime(scene.times[0]);
  };

  const message = running
    ? `Vana açıldı, ${plot.name} sulanıyor.`
    : selected in watered
      ? `${plot.name} sulandı: nem şimdi %${scene.target}, önce %${plot.moisture} idi.`
      : needs
        ? `${plot.name} sınırın altında: nem %${plot.moisture}, sınır %${scene.low}.`
        : `${plot.name} için bugün su gerekmiyor: nem %${plot.moisture}.`;

  const drawing = { scene, moisture, selected, running: run, onSelect: setSelected };

  return (
    <div>
      <div className="irr-sky">
        <Horizon forecast={scene.forecast} />
      </div>
      <div className="irr-land">
        <div role="group" aria-label={scene.label} className="mx-auto max-w-6xl px-3 sm:px-6">
          <FarmDrawing farm={WIDE} {...drawing} className="max-md:hidden" />
          <FarmDrawing farm={NARROW} {...drawing} className="max-w-md md:hidden" />
        </div>
      </div>

      <div className="irr-dock relative mx-auto max-w-6xl px-3 pb-10 sm:px-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-floating lg:grid-cols-[1.35fr_1fr_1fr]">
          <div className="bg-overlay p-4 sm:p-5">
            <p role="status" className="min-h-12 text-base font-medium text-strong sm:min-h-6">
              {message}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <fieldset disabled={!needs || Boolean(run)} className="flex rounded-full bg-surface p-1 disabled:opacity-55">
                <legend className="sr-only">{scene.timeLabel}</legend>
                {scene.times.map((value) => (
                  <label key={value} className="irr-time">
                    <input type="radio" name="irr-time" className="sr-only" checked={(planned ?? time) === value} onChange={() => setTime(value)} />
                    {value}
                  </label>
                ))}
              </fieldset>
              {needs || running ? (
                <button type="button" onClick={approve} aria-disabled={Boolean(run)} className={buttonClass({ variant: "brand", size: "lg", className: cn("max-sm:w-full", run && "opacity-70") })}>
                  <Droplets aria-hidden />
                  {running ? "Sulanıyor" : run ? "Sıra Bekliyor" : scene.approve}
                </button>
              ) : (
                <button type="button" onClick={nextDry === undefined ? reset : () => setSelected(nextDry)} className={buttonClass({ variant: "ghost", size: "lg", className: "border border-line max-sm:w-full" })}>
                  {nextDry === undefined ? (
                    <>
                      <RotateCcw aria-hidden />
                      Baştan Al
                    </>
                  ) : (
                    `Sıradaki: ${scene.plots[nextDry].name}`
                  )}
                </button>
              )}
            </div>
            <p className="mt-3 text-small text-muted">{scene.hint}</p>
          </div>

          <ol aria-label="Sulama Adımları" className="flex flex-col justify-center gap-3 bg-overlay p-4 sm:p-5">
            {scene.steps.map((step, i) => {
              const done = i < reached;
              return (
                <li key={step} className="flex items-center gap-3">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", done ? "bg-success-wash text-success" : "border border-line")}>
                    {done ? <Check aria-hidden className="size-3.5" strokeWidth={2.75} /> : null}
                  </span>
                  <span className={cn("flex-1 text-base font-medium", done ? "text-strong" : "text-muted")}>{step}</span>
                  <span className="text-small text-muted tabular-nums">{done && planned ? after(planned, i === 2 ? 90 : 0) : "Bekliyor"}</span>
                </li>
              );
            })}
          </ol>

          <div className="bg-overlay p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-small text-muted">{scene.weekTitle}</p>
                <p className="text-heading font-semibold text-strong tabular-nums">{total.toLocaleString("tr-TR")} m³</p>
              </div>
              <div className="text-right">
                <p className="text-small text-muted">Kuru Parsel</p>
                <p className={cn("text-heading font-semibold tabular-nums", dry.length ? "text-warning" : "text-success")}>{dry.length}</p>
              </div>
            </div>
            <div aria-hidden className="mt-3 grid h-12 grid-cols-7 items-end gap-1.5">
              {week.map((value, i) => (
                <span key={scene.days[i]} className={cn("rounded-sm", i === today ? "bg-primary" : "bg-primary/35")} style={{ height: `${Math.min(100, (value / peak) * 100)}%` }} />
              ))}
            </div>
            <div aria-hidden className="mt-1 grid grid-cols-7 gap-1.5 text-center text-micro text-muted">
              {scene.days.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-2 text-center text-micro text-muted">{SAMPLE_NOTE}</p>
      </div>
      <style href="hero-irrigation" precedence="default">
        {IRRIGATION_CSS}
      </style>
    </div>
  );
}
