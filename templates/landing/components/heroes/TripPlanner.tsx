"use client";

import { ArrowRight, BedDouble, Route, Utensils } from "lucide-react";
import { useState, type FormEvent } from "react";
import { TripMap } from "./TripMap";

export type Trip = {
  place: string;
  land: "cones" | "coast" | "peaks";
  days: readonly {
    title: string;
    stops: readonly { time: string; name: string; at: readonly [number, number] }[];
    ride: string;
    stay: string;
    meal: string;
  }[];
};

const COUNTS = ["bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on"];
/** "beş gün kaçkar", "2 gün likya": the number before "gün", or null when none is given. */
export function daysIn(text: string): number | null {
  const said = /(\p{L}+|\d+)\s*gün/u.exec(text.toLocaleLowerCase("tr-TR"))?.[1];
  if (!said) return null;
  const count = /^\d/.test(said) ? Number(said) : COUNTS.indexOf(said) + 1;
  return count || null;
}

const SCOPE_ICONS = [Route, BedDouble, Utensils];

/**
 * Type a place and the plan is on the map, day by day. The three scopes add or
 * drop their line from the plan at once; it opens on a finished route.
 */
export function TripPlanner({ trips, placeholder, submitLabel, emptyMessage, scopes, listLabel }: {
  trips: readonly Trip[];
  placeholder: string;
  submitLabel: string;
  emptyMessage: string;
  scopes: readonly { value: string; label: string }[];
  listLabel: string;
}) {
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const [day, setDay] = useState(0);
  const [on, setOn] = useState([true, true, false]);
  const [note, setNote] = useState("");
  /** Days asked for; the route shows no more than that. */
  const [asked, setAsked] = useState<number | null>(null);
  const trip = trips[at];
  const days = trip.days.slice(0, asked ?? trip.days.length);
  const today = days[day];
  const lines = [today.ride, today.stay, today.meal];
  const fold = (value: string) => value.toLocaleLowerCase("tr-TR");

  function open(index: number, count: number | null = null) {
    setAt(index);
    setAsked(count);
    setDay(0);
    setNote("");
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const found = trips.findIndex((t) => fold(text).includes(fold(t.place).split(" ")[0]));
    if (found < 0) return setNote(emptyMessage);
    const count = daysIn(text);
    const has = trips[found].days.length;
    open(found, count);
    if (count && count > has) setNote(`Bu örnek rota ${has} gün, tamamı aşağıda.`);
  }

  return (
    <div className="trip w-full">
      <style href="hero-trip" precedence="default">{`
        .trip { --trip-ground: color-mix(in oklab, var(--chart-5) 24%, var(--page-bg)); }
        .trip-leg { stroke-dasharray: 1; animation: trip-draw 1s cubic-bezier(.22,1,.36,1) both; }
        @keyframes trip-draw { from { stroke-dashoffset: 1; } }
        @media (prefers-reduced-motion: reduce) { .trip-leg { animation: none; } }
      `}</style>
      <form role="search" aria-label="Gezi planı" onSubmit={submit} className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full bg-overlay p-1.5 pl-5 text-left shadow-floating ring-1 ring-line focus-within:ring-2 focus-within:ring-line-focus">
        <input value={text} onChange={(e) => { setText(e.target.value); setNote(""); }} aria-label="Nereye, kaç gün" placeholder={placeholder} className="min-h-11 min-w-0 flex-1 bg-transparent text-read text-strong outline-none placeholder:text-muted" />
        <button type="submit" className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-3 text-base font-medium text-on-primary outline-none hover:bg-primary-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:translate-y-px sm:px-5">
          <ArrowRight aria-hidden className="size-4" />
          <span className="sr-only sm:not-sr-only">{submitLabel}</span>
        </button>
      </form>
      <p role="status" className="min-h-6 py-1 text-small text-body">{note}</p>
      <div role="group" aria-label={listLabel} className="flex flex-wrap justify-center gap-2">
        {trips.map((t, i) => (
          <button key={t.place} type="button" aria-pressed={i === at} onClick={() => open(i)} className="min-h-11 rounded-full px-4 text-base font-medium text-body ring-1 ring-line ring-inset outline-none hover:bg-surface focus-visible:outline-3 focus-visible:outline-line-focus aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:ring-0">
            {t.place}
          </button>
        ))}
      </div>

      <div className="mt-5 grid overflow-hidden rounded-xl bg-surface text-left ring-1 ring-line lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="h-56 sm:h-80 lg:h-auto lg:min-h-[24rem]">
          <TripMap trip={trip} day={day} stay={on[1]} meal={on[2]} />
        </div>
        <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
          <div role="group" aria-label="Gün" className="flex gap-1 rounded-full bg-overlay p-1">
            {days.map((d, i) => (
              <button key={d.title} type="button" aria-pressed={i === day} onClick={() => setDay(i)} className="min-h-11 flex-1 rounded-full text-small font-medium text-body outline-none hover:bg-surface focus-visible:outline-3 focus-visible:outline-line-focus aria-pressed:bg-primary aria-pressed:text-on-primary">
                {i + 1}. Gün
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <p className="text-read font-semibold text-strong">{today.title}</p>
            <ol className="mt-2 grid gap-1.5">
              {today.stops.map((s) => (
                <li key={s.name} className="flex items-baseline gap-3 text-base text-strong">
                  <span className="font-mono text-small text-muted tabular-nums">{s.time}</span>
                  {s.name}
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-auto grid gap-1 border-t border-line pt-3">
            {scopes.map((scope, i) => {
              const Icon = SCOPE_ICONS[i] ?? Route;
              return (
                <button key={scope.value} type="button" aria-pressed={on[i]} onClick={() => setOn((now) => now.map((v, k) => (k === i ? !v : v)))} className="flex min-h-11 items-center gap-3 rounded-md px-2 text-left outline-none hover:bg-overlay focus-visible:outline-3 focus-visible:outline-line-focus">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-md ${on[i] ? "bg-primary text-on-primary" : "bg-overlay text-muted ring-1 ring-line ring-inset"}`}>
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-small font-medium text-strong">{scope.label}</span>
                    <span className="block text-small text-muted">{on[i] ? lines[i] : "Plana Ekle"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
