import { BedDouble, Utensils } from "lucide-react";
import type { Trip } from "./TripPlanner";

/*
 * A drawn region per trip: tufa cones, a coast or high peaks. The route runs
 * through the day's stops; the chosen day is solid, the rest stay faint.
 */

const HILL = "color-mix(in oklab, var(--trip-ground) 78%, var(--chart-ink))";
const ROCK = "color-mix(in oklab, var(--chart-5) 46%, var(--page-bg))";
const ROCK_SIDE = "color-mix(in oklab, var(--chart-4) 42%, var(--trip-ground))";
const CAP = "color-mix(in oklab, var(--chart-4) 66%, var(--chart-ink))";
const SEA = "color-mix(in oklab, var(--chart-6) 46%, var(--page-bg))";
const PINE = "color-mix(in oklab, var(--chart-1) 72%, var(--chart-ink))";

const CONES = [[52, 120, 1], [86, 132, 0.7], [470, 96, 1.2], [512, 110, 0.8], [546, 92, 0.6], [300, 318, 0.9], [338, 326, 0.6], [44, 300, 0.8], [210, 70, 0.55]];
const PEAKS = [[-30, 150, 190], [80, 130, 220], [250, 160, 200], [390, 120, 240]];
const PINES = [[60, 280], [82, 292], [104, 276], [520, 250], [544, 262], [500, 268], [250, 320], [272, 330], [380, 70], [402, 82]];

function Land({ kind }: { kind: Trip["land"] }) {
  if (kind === "coast")
    return (
      <>
        <path d="M0 250 C90 220 130 300 230 270 S350 190 420 230 S540 300 600 250 V360 H0 Z" fill={SEA} />
        <path d="M0 266 C90 236 130 316 230 286 S350 206 420 246 S540 316 600 266" fill="none" stroke="var(--page-bg)" strokeWidth="4" opacity=".7" />
        {[[60, 320], [180, 336], [330, 300], [470, 330]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y} q9 -7 18 0 t18 0`} fill="none" stroke="var(--page-bg)" strokeWidth="2" strokeLinecap="round" />
        ))}
        <path d="M0 108 Q120 30 250 96 T600 60 V0 H0 Z" fill={HILL} />
        {PINES.slice(0, 6).map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 190} l10 24 h-20 Z`} fill={PINE} />
        ))}
      </>
    );
  if (kind === "peaks")
    return (
      <>
        {PEAKS.map(([x, y, w]) => (
          <g key={x}>
            <path d={`M${x} ${y + 40} L${x + w / 2} ${y - 100} L${x + w} ${y + 40} Z`} fill={HILL} />
            <path d={`M${x + w / 2} ${y - 100} l${w * 0.14} 39 l-${w * 0.08} -8 l-${w * 0.07} 12 l-${w * 0.06} -10 l-${w * 0.07} 6 Z`} fill="var(--page-bg)" />
          </g>
        ))}
        <path d="M0 300 C140 250 240 340 380 300 S540 270 600 290" fill="none" stroke={SEA} strokeWidth="12" strokeLinecap="round" />
        {PINES.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y - 26} l11 26 h-22 Z`} fill={PINE} />
        ))}
      </>
    );
  return (
    <>
      <path d="M0 190 Q150 130 300 180 T600 160 V360 H0 Z" fill={HILL} opacity=".55" />
      {CONES.map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-22 34 C-14 8 -12 -26 0 -40 C12 -26 14 8 22 34 Z" fill={ROCK} />
          <path d="M0 -40 C12 -26 14 8 22 34 H6 C8 8 6 -20 0 -40 Z" fill={ROCK_SIDE} />
          <path d="M-9 -24 Q0 -52 9 -24 Q0 -30 -9 -24 Z" fill={CAP} />
          <rect x="-6" y="8" width="6" height="9" rx="3" fill={CAP} />
        </g>
      ))}
      {[[130, 46, 1], [384, 40, 0.7]].map(([x, y, s]) => (
        <g key={x} className="trip-balloon" transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 -30 C24 -30 30 -2 8 22 H-8 C-30 -2 -24 -30 0 -30 Z" fill="var(--primary)" />
          <path d="M0 -30 C10 -30 10 0 3 22 H-3 C-10 0 -10 -30 0 -30 Z" fill="color-mix(in oklab, var(--chart-5) 80%, var(--page-bg))" />
          <rect x="-5" y="27" width="10" height="8" rx="2" fill={CAP} />
        </g>
      ))}
    </>
  );
}

const line = (points: readonly (readonly [number, number])[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

export function TripMap({ trip, day, stay, meal }: { trip: Trip; day: number; stay: boolean; meal: boolean }) {
  const all = trip.days.flatMap((d) => d.stops.map((s) => s.at));
  const today = trip.days[day].stops;
  // The leg that brings you to today's first stop belongs to today.
  const before = day ? trip.days[day - 1].stops.at(-1)!.at : null;
  const leg = [...(before ? [before] : []), ...today.map((s) => s.at)];
  const end = today.at(-1)!.at;
  return (
    <svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${trip.place} haritası, ${day + 1}. günün rotası`} className="block size-full">
      <rect width="600" height="360" fill="var(--trip-ground)" />
      <Land kind={trip.land} />
      <path d={line(all)} fill="none" stroke="var(--text-strong)" strokeWidth="3" strokeDasharray="1 10" strokeLinecap="round" opacity=".5" />
      <path key={day} className="trip-leg" d={line(leg)} pathLength={1} fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {trip.days.map((d, di) =>
        d.stops.map((s, i) => {
          const n = trip.days.slice(0, di).reduce((sum, x) => sum + x.stops.length, 0) + i + 1;
          const on = di === day;
          return (
            <g key={s.name} transform={`translate(${s.at[0]} ${s.at[1]})`}>
              <circle r={on ? 15 : 8} fill={on ? "var(--primary)" : "var(--page-bg)"} stroke={on ? "var(--page-bg)" : "var(--text-strong)"} strokeWidth={on ? 3 : 2} />
              {on ? <text y="5" textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--on-primary)">{n}</text> : null}
            </g>
          );
        }),
      )}
      {[stay ? { x: end[0] + 30, y: end[1] - 4, Icon: BedDouble } : null, meal ? { x: end[0] - 30, y: end[1] - 4, Icon: Utensils } : null].map((extra) =>
        extra ? (
          <g key={extra.x} transform={`translate(${extra.x} ${extra.y})`}>
            <rect x="-13" y="-13" width="26" height="26" rx="8" fill="var(--page-bg)" />
            <extra.Icon x="-8" y="-8" width="16" height="16" color="var(--text-strong)" aria-hidden />
          </g>
        ) : null,
      )}
    </svg>
  );
}
