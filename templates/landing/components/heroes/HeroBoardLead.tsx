import type { CSSProperties } from "react";
import type { HeroBoardLead } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * The large tile of the hero board when a funnel is not what the product shows:
 * a booking calendar (rooms, courts, vehicles) or a level map (plots, tanks,
 * shelves). Both are drawings of the product's own screen, hidden from screen
 * readers; `board.label` says the same in one sentence.
 *
 * Entrance uses the board's own CSS (`bar-fill`, `col-rise` in app/landing.css).
 */
const STAY = ["bg-primary text-on-primary", "bg-chart-3/35 text-strong", "bg-chart-4/35 text-strong", "bg-chart-2/30 text-strong"] as const;

export function BoardLead({ lead, days }: { lead: HeroBoardLead; days: readonly string[] }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-small text-muted">{lead.title}</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-heading font-semibold tracking-tight text-strong">{lead.value}</span>
            <span className="text-small text-muted">{lead.caption}</span>
          </p>
        </div>
      </div>
      {lead.kind === "calendar" ? (
        <div className="mt-5 flex flex-1 flex-col">
          <div className="grid grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] pb-2 text-center text-micro text-muted">
            <span />
            {days.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          {lead.rows.map((row, r) => (
            <div key={row.label} className="grid min-h-9 flex-1 grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] items-center border-t border-line-soft py-1">
              <span className="col-start-1 row-start-1 text-small text-muted tabular-nums">{row.label}</span>
              {row.stays.map((stay, s) => (
                <span
                  key={stay.name}
                  className={cn("bar-fill row-start-1 mx-0.5 min-w-0 rounded-md px-2 py-1 text-small font-medium break-words @max-sm:px-1", STAY[(r + s) % STAY.length])}
                  style={{ gridColumn: `${stay.from + 2} / span ${stay.nights}`, "--i": r + s } as CSSProperties}
                >
                  {stay.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-5 grid flex-1 grid-cols-3 gap-2 @lg:grid-cols-4">
          {lead.plots.map((plot, index) => {
            const low = plot.level < lead.low;
            return (
              <li key={plot.label} className="relative isolate flex min-h-16 flex-col justify-between overflow-hidden rounded-md bg-chart-track p-2.5">
                <span
                  className={cn("col-rise absolute inset-x-0 bottom-0 -z-10", low ? "bg-warning/30" : "bg-primary/25")}
                  style={{ height: `${plot.level}%`, "--i": index } as CSSProperties}
                />
                <span className="truncate text-small text-body">{plot.label}</span>
                <span className="flex items-baseline justify-between gap-1">
                  <span className="text-base font-semibold text-strong tabular-nums">%{plot.level}</span>
                  {low ? <span className="text-micro font-medium text-strong">{lead.lowLabel}</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
