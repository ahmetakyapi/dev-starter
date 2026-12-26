import type { Booking, Spot } from "./rooms";

/** Tap targets for the picked booking: one per day of the room, pointer only (keys use the arrows). */
export function Targets({ booking, room, count, onPick }: { booking: Booking; room: string; count: number; onPick: (spot: Spot) => void }) {
  return Array.from({ length: count }, (_, day) => (
    <button
      key={day}
      type="button"
      tabIndex={-1}
      aria-label={`Oda ${room}, gün ${day + 1}`}
      className="room-target"
      style={{ gridColumn: day + 1 }}
      onClick={() => onPick({ room, from: booking.room ? Math.min(day, count - booking.nights) : booking.from })}
    />
  ));
}

/** The room's window on the facade: lit when someone sleeps there tonight. */
export function Window({ lit }: { lit: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 28 34" className="h-8.5 w-7 shrink-0">
      <path d="M3 31V11a11 9 0 0 1 22 0v20z" style={{ fill: lit ? "color-mix(in oklab, var(--chart-5) 70%, var(--page-bg))" : "color-mix(in oklab, var(--text-strong) 14%, var(--page-bg))" }} />
      <path d="M14 3v28M3 18h22" strokeWidth="2" style={{ stroke: "var(--overlay)" }} />
      <path d="M3 31V11a11 9 0 0 1 22 0v20z" fill="none" strokeWidth="2" style={{ stroke: "color-mix(in oklab, var(--text-strong) 50%, var(--page-bg))" }} />
      <path d="M1 32h26" strokeWidth="3" strokeLinecap="round" style={{ stroke: "color-mix(in oklab, var(--text-strong) 50%, var(--page-bg))" }} />
    </svg>
  );
}
