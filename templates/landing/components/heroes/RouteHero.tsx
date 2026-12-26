"use client";

import { Check, Clock3, TriangleAlert } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { SAMPLE_NOTE, type RouteScene, type RouteStop } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ROUTE_CSS } from "./RouteHero.styles";
import { MAP, ROUTE, ROUTE_D, STOP_AT, STOP_FRACTIONS, TownArt, Van, pointAt } from "./RouteMapArt";

/*
 * The signature of the floating hero: the visitor scrubs the clock, the van drives the drawn
 * route, and the cards hanging off the stops and the delivery count follow. The slider is a
 * native range input, so arrows, Home, End and touch work without extra code.
 *
 * Below `lg` the map is wider than the screen and a CSS camera keeps the van in view; the
 * card of the stop in question moves under the map, so nothing is clipped.
 */

const toMinutes = (time: string) => {
  const [h, m] = time.split(".").map(Number);
  return h * 60 + m;
};
const toClock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}.${String(minutes % 60).padStart(2, "0")}`;

/** Linear between the known (minute, value) pairs, flat outside them. */
function along(points: readonly (readonly [number, number])[], minute: number) {
  if (minute <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [[t0, v0], [t1, v1]] = [points[i - 1], points[i]];
    if (minute <= t1) return v0 + (v1 - v0) * ((minute - t0) / (t1 - t0 || 1));
  }
  return points[points.length - 1][1];
}

function stateOf(stop: RouteStop, minute: number) {
  const seen = stop.events.filter((event) => toMinutes(event.time) <= minute);
  const last = seen[seen.length - 1];
  const done = minute >= toMinutes(stop.leave);
  const late = !done && seen.some((event) => event.tone === "late");
  return { done, late, text: last?.text ?? "Sırada", time: last?.time ?? stop.arrive };
}

function StopCard({ stop, minute, className }: { stop: RouteStop; minute: number; className?: string }) {
  const { done, late, text, time } = stateOf(stop, minute);
  const Icon = late ? TriangleAlert : done ? Check : Clock3;
  return (
    <div className={cn("route-card rounded-xl bg-overlay px-3.5 py-3 text-left shadow-floating", late && "route-card-late", className)}>
      <p className="flex items-center justify-between gap-3 text-small text-muted">
        <span className="font-semibold text-strong">{stop.name}</span>
        <span className="tabular-nums">{time}</span>
      </p>
      <p className={cn("mt-1 flex items-center gap-1.5 text-base font-medium", late ? "text-warning" : done ? "text-success" : "text-body")}>
        <Icon aria-hidden className="size-4 shrink-0" />
        {text}
      </p>
    </div>
  );
}

export function RouteHero({ scene }: { scene: RouteScene }) {
  const [minute, setMinute] = useState(() => toMinutes(scene.initial));
  const [start, end] = [toMinutes(scene.start), toMinutes(scene.end)];
  const stops = scene.stops;

  const drive = stops.flatMap((stop, i) => [
    [toMinutes(stop.arrive), STOP_FRACTIONS[i]] as const,
    [toMinutes(stop.leave), STOP_FRACTIONS[i]] as const,
  ]);
  const fraction = along(drive, minute);
  const van = pointAt(fraction);
  const delivered = Math.round(along(stops.map((stop) => [toMinutes(stop.leave), stop.count] as const), minute));
  // The stop the narrow layout talks about: a late one first, else the next on the way.
  const focus = stops.find((stop) => stateOf(stop, minute).late) ?? stops.find((stop) => minute < toMinutes(stop.leave)) ?? stops[stops.length - 1];

  return (
    <div className="route">
      <div className="route-view relative overflow-hidden border-y border-line">
        <div className="route-world" style={{ "--vx": van.x / MAP.width } as CSSProperties}>
          <svg role="img" aria-label={scene.label} viewBox={`0 0 ${MAP.width} ${MAP.height}`} className="block h-auto w-full">
            <TownArt />
            <path d={ROUTE_D} fill="none" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: "var(--page-bg)" }} />
            <path d={ROUTE_D} fill="none" strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--text-muted)" }} />
            <path d={ROUTE_D} fill="none" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${fraction} 2`} style={{ stroke: "var(--primary)" }} />
            {stops.map((stop, i) => {
              const [x, y] = ROUTE[STOP_AT[i]];
              const { done, late } = stateOf(stop, minute);
              const tone = late ? "var(--warning)" : done ? "var(--primary)" : "var(--text-muted)";
              return (
                <g key={stop.name} transform={`translate(${x} ${y})`}>
                  {late ? <circle r="22" className="route-ping" style={{ fill: "var(--warning)" }} /> : null}
                  <circle r="12" strokeWidth="5" style={{ fill: done ? tone : "var(--page-bg)", stroke: tone }} />
                  {done ? <path d="M-5 0l3.5 3.5L5 -4" fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: "var(--on-primary)" }} /> : null}
                </g>
              );
            })}
            <g transform={`translate(${van.x} ${van.y}) rotate(${van.angle})`}>
              <Van />
            </g>
          </svg>

          {stops.map((stop, i) => {
            const [x, y] = ROUTE[STOP_AT[i]];
            const above = y > MAP.height / 2;
            return (
              <div
                key={stop.name}
                className={cn("route-pin", above ? "route-pin-above" : "route-pin-below")}
                style={{ left: `${(x / MAP.width) * 100}%`, top: `${(y / MAP.height) * 100}%` }}
              >
                <StopCard stop={stop} minute={minute} className={cn("max-lg:hidden", i === 0 ? "w-52" : "w-56")} />
                {/* Narrow: only the stop in question is named, so no label is cut by the camera. */}
                <span className={cn("rounded-full bg-overlay px-2.5 py-1 text-small font-semibold whitespace-nowrap text-strong shadow-raised lg:hidden", stop !== focus && "invisible")}>{stop.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-4 px-4 pt-4 pb-6 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
        <div className="flex items-baseline justify-between gap-6 lg:block">
          <p className="text-heading font-semibold text-strong tabular-nums lg:text-display">{toClock(minute)}</p>
          <p className="text-small text-muted">
            {scene.hint}
            <span className="block text-micro">{SAMPLE_NOTE}</span>
          </p>
        </div>

        <div className="min-w-0">
          <input
            type="range"
            className="route-range"
            min={start}
            max={end}
            step={5}
            value={minute}
            onChange={(event) => setMinute(Number(event.target.value))}
            aria-label={scene.sliderLabel}
            aria-valuetext={`${toClock(minute)}, ${focus.name}: ${stateOf(focus, minute).text}`}
            style={{ "--done": `${((minute - start) / (end - start)) * 100}%` } as CSSProperties}
          />
          <div aria-hidden className="route-ticks">
            {stops.map((stop, i) => (
              <span key={stop.name} style={{ "--at": (toMinutes(stop.arrive) - start) / (end - start) } as CSSProperties} data-edge={i === 0 ? "start" : i === stops.length - 1 ? "end" : undefined}>
                {stop.name}
              </span>
            ))}
          </div>
        </div>

        <StopCard stop={focus} minute={minute} className="ring-1 ring-line lg:hidden" />

        <dl className="grid grid-cols-2 gap-6 lg:text-right">
          <div>
            <dt className="text-small text-muted">{scene.delivered.label}</dt>
            <dd className="text-heading font-semibold text-strong tabular-nums">
              {delivered}
              <span className="text-base font-medium text-muted"> / {scene.delivered.total}</span>
            </dd>
          </div>
          <div>
            <dt className="text-small text-muted">{scene.onTime.label}</dt>
            <dd className="text-heading font-semibold text-strong tabular-nums">{scene.onTime.value}</dd>
          </div>
        </dl>
      </div>
      <style href="hero-route" precedence="default">
        {ROUTE_CSS}
      </style>
    </div>
  );
}
