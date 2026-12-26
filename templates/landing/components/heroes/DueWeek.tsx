"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SAMPLE_NOTE, type LiveDataScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { DUE_CSS } from "./DueWeek.styles";
import { LiveDigits } from "./LiveDigits";

/*
 * The signature of the live-data hero: the giant figure answers the week below it. Each day is
 * a pile of receipts (one slip is ten invoices). Hover, drag or arrow across the days and the
 * figure rolls to that day with what falls due; at rest it shows the week.
 */

const PER_SLIP = 10;
const format = (value: number) => value.toLocaleString("tr-TR");

export function DueWeek({ closed, due, note }: { closed: LiveDataScene["closed"]; due: NonNullable<LiveDataScene["due"]>; note: string }) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const shown = preview ?? pinned;
  const day = shown === null ? null : due.days[shown];
  const rows = day ? day.rows : due.week;

  function onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === "Escape") return setPinned(null);
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const next = event.key === "Home" ? 0 : event.key === "End" ? closed.days.length - 1 : step ? index + step : null;
    if (next === null || next < 0 || next >= closed.days.length) return;
    event.preventDefault();
    setPinned(next);
    list.current?.querySelectorAll("button")[next]?.focus();
  }

  /** Sliding a finger or a pressed pointer across the piles picks the day under it. */
  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "mouse" && !event.buttons) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-day]");
    if (hit) setPinned(Number(hit.dataset.day));
  }

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-end lg:gap-12">
        <div className="min-w-0">
          <p className="text-base text-muted">{day ? `${day.title} Tahsil Edilen Fatura` : closed.title}</p>
          <p className="due-figure mt-3 font-bold text-strong tabular-nums">
            <LiveDigits value={shown === null ? closed.value : format(closed.weekly[shown])} />
          </p>
          <p className="mt-4 flex min-h-6 flex-wrap items-center gap-2 text-small text-muted">
            {shown === null ? (
              <>
                <span className="rounded-full bg-success-wash px-2 py-0.5 font-semibold text-success">{closed.delta}</span>
                {note}
              </>
            ) : (
              <button type="button" onClick={() => setPinned(null)} className="-my-2.5 min-h-11 rounded-md pr-3 font-semibold text-primary-ink hover:underline">
                Haftanın Toplamına Dön
              </button>
            )}
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-surface p-4" aria-live="polite">
          <p className="text-base font-semibold text-strong">{day ? `${day.title} Vadesi Gelenler` : due.weekTitle}</p>
          <ul className="mt-2 min-h-[10.5rem]">
            {rows.map((row) => (
              <li key={row.name} className="due-row flex h-14 items-center justify-between gap-3 border-t border-line">
                <span className="min-w-0">
                  <span className="block truncate text-base font-medium text-strong">{row.name}</span>
                  <span className={cn("block text-small", row.tone === "late" ? "text-danger" : row.tone === "paid" ? "text-success" : "text-muted")}>{row.status}</span>
                </span>
                <span className="shrink-0 text-base font-semibold text-strong tabular-nums">{row.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        ref={list}
        role="group"
        aria-label="Günü Seç"
        className="due-week mt-8 grid grid-cols-7 items-end border-b-2 border-strong/40"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setPreview(null)}
      >
        {closed.days.map((name, index) => {
          const slips = Math.max(1, Math.round(closed.weekly[index] / PER_SLIP));
          return (
            <button
              key={name}
              type="button"
              data-day={index}
              data-on={shown === index || undefined}
              data-dim={(shown !== null && shown !== index) || undefined}
              aria-pressed={pinned === index}
              tabIndex={(pinned ?? 0) === index ? 0 : -1}
              onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(index)}
              onClick={() => setPinned(pinned === index ? null : index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className="due-day"
            >
              <span className="due-count">{format(closed.weekly[index])}</span>{" "}
              <span className="sr-only">Fatura,</span>{" "}
              <span aria-hidden className="due-pile">
                {Array.from({ length: slips }, (_, slip) => (
                  // Seeded nudge: a pile put down by hand, not a bar chart.
                  <span key={slip} className="due-slip" style={{ translate: `${((slip * 7 + index * 3) % 5) - 2}px` }} />
                ))}
              </span>
              <span className="due-name">{name}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-2 text-small text-muted">
        <span>Bir Gün Seç · Her Fiş On Fatura</span>
        <span>{SAMPLE_NOTE}</span>
      </p>
      <style href="hero-due-week" precedence="default">
        {DUE_CSS}
      </style>
    </div>
  );
}
