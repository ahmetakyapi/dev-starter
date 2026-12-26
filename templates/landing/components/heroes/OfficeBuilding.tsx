import { COLUMNS, FLOORS, isDay, isOpen, LEAK_FLOOR, windowLit } from "./office";

/** The drawing is 640 × 470; the pins of OfficeNight are placed in per cent of this box. */
const FRONT = { x: 150, y: 92, w: 330, floor: 52 };
const BASE = FRONT.y + FLOORS * FRONT.floor;
const GROUND = 454;
const PANE = { w: 34, h: 31, gap: 9.5 };

const FAR = [
  [0, 300, 58], [52, 250, 46], [92, 330, 70], [500, 270, 54], [548, 318, 44], [586, 226, 60],
] as const;

const Unit = ({ x, on, leak }: { x: number; on: boolean; leak?: boolean }) => (
  <g transform={`translate(${x} 58)`}>
    {on && leak ? (
      <g className="office-heat">
        <path d="M14 -8q-6 -8 0 -16t0 -16" />
        <path d="M32 -8q-6 -8 0 -16t0 -16" />
        <path d="M50 -8q-6 -8 0 -16t0 -16" />
      </g>
    ) : null}
    <path className="o-metal-2" d="M6 28h6v6h-6zM52 28h6v6h-6z" />
    <rect className="o-metal" width="64" height="29" rx="3" />
    <path className="o-metal-2" d="M44 5h15v3h-15zM44 11h15v3h-15zM44 17h15v3h-15z" />
    <circle className="o-metal-3" cx="22" cy="14.500" r="11" />
    <g className={on ? "office-fan" : undefined} style={{ transformOrigin: "22px 14.500px" }}>
      <path className={on && leak ? "o-hot" : "o-metal"} d="M22 14.500c-2-4-1-8 2-9 2 3 1 6-2 9zM22 14.500c4-2 8-1 9 2-3 2-6 1-9-2zM22 14.500c2 4 1 8-2 9-2-3-1-6 2-9zM22 14.500c-4 2-8 1-9-2 3-2 6-1 9 2z" />
    </g>
  </g>
);

/** One of four small scenes behind the glass; they show only while the light is on. */
function Inside({ kind }: { kind: number }) {
  if (kind === 0) return <path className="o-shade" d="M7 31v-9h20v9zM12 22v-7h10v7z" />;
  if (kind === 1) return <path className="o-shade" d="M13 31v-6a5 5 0 0 1 10 0v6zM18 19.500a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600z" />;
  if (kind === 2) return <path className="o-shade" d="M23 31v-5h7v5zM26.500 26c-6-3-6-8-4-11 3 1 5 5 4 11zM26.500 26c5-2 6-6 5-9-3 1-5 4-5 9z" />;
  return <path className="o-shade" d="M0 0h34v11h-34z" opacity=".55" />;
}

/**
 * The metered building of the `bento` hero. Everything follows two inputs: the hour and which of
 * the forgotten lines are still on. Colours live in the `.office` block of OfficeNight.
 */
export function OfficeBuilding({ hour, roof, floor, className }: { hour: number; roof: boolean; floor: boolean; className?: string }) {
  const open = isOpen(hour);
  const day = isDay(hour);
  return (
    <svg viewBox="0 0 640 470" aria-hidden className={className}>
      <g className="o-far">
        {FAR.map(([x, y, w]) => (
          <rect key={x} x={x} y={y} width={w} height={GROUND - y} rx="2" />
        ))}
      </g>
      <rect className="o-ground" y={GROUND - 4} width="640" height="24" />

      {/* Side wall, roof edge, front. */}
      <path className="o-side" d={`M${FRONT.x + FRONT.w} ${FRONT.y}l34 12v${GROUND - FRONT.y - 12}h-34z`} />
      <rect className="o-front" x={FRONT.x} y={FRONT.y} width={FRONT.w} height={GROUND - FRONT.y} />
      <Unit x={178} on={open} />
      <Unit x={256} on={open} />
      <Unit x={384} on={open || roof} leak={!open && roof} />
      <path className="o-metal-2" d="M345 92v-54h2.500v54zM339 48h14v2h-14zM341 56h10v2h-10z" />
      <path className="o-ledge" d={`M${FRONT.x - 6} ${FRONT.y - 6}h${FRONT.w + 12}v9h-${FRONT.w + 12}z`} />

      {Array.from({ length: FLOORS }, (_, f) => (
        <g key={f}>
          {Array.from({ length: COLUMNS }, (_, c) => {
            const forgotten = !open && floor && f === LEAK_FLOOR;
            const lit = forgotten || windowLit(f, c, hour);
            const x = FRONT.x + 19 + c * (PANE.w + PANE.gap);
            return (
              <g key={c} transform={`translate(${x.toFixed(1)} ${FRONT.y + 13 + f * FRONT.floor})`} className="o-pane" data-lit={lit || undefined} data-hot={forgotten || undefined} style={{ transitionDelay: `${((c * 3 + f * 5) % 7) * 35}ms` }}>
                <rect className="o-glass" width={PANE.w} height={PANE.h} />
                <g className="o-inside">
                  <rect className="o-light" width={PANE.w} height={PANE.h} />
                  <Inside kind={forgotten && !windowLit(f, c, 12) ? 3 : (f * 3 + c * 5) % 4} />
                </g>
                <path className="o-mullion" d="M16.300 0h1.400v31h-1.400z" />
              </g>
            );
          })}
          <path className="o-line" d={`M${FRONT.x} ${FRONT.y + (f + 1) * FRONT.floor - 1}h${FRONT.w}v2h-${FRONT.w}z`} />
        </g>
      ))}

      {/* Lobby. */}
      <g transform={`translate(${FRONT.x} ${BASE})`}>
        <rect className="o-lobby" x="0" width={FRONT.w} height={GROUND - BASE} />
        <path className="o-glass" d="M18 12h92v34h-92zM220 12h92v34h-92zM138 8h54v42h-54z" />
        <path className="o-lobby-light" data-on={day || undefined} d="M18 12h92v34h-92zM220 12h92v34h-92zM138 8h54v42h-54z" />
        <path className="o-mullion" d="M164 8h2v42h-2zM63 12h2v34h-2zM265 12h2v34h-2z" />
        <path className="o-ledge" d="M126 1h78v5h-78z" />
      </g>

      {/* Street: two trees. */}
      <g className="o-tree">
        <path d="M92 454v-42h5v42zM94.500 366c17 0 25 14 25 28s-10 27-25 27-25-13-25-27 8-28 25-28z" />
        <path d="M46 454v-30h4v30zM48 392c12 0 18 9 18 19s-7 19-18 19-18-9-18-19 6-19 18-19z" />
        <path d="M560 454v-34h5v34zM562.500 384c14 0 21 11 21 23s-9 22-21 22-21-10-21-22 7-23 21-23z" />
      </g>
    </svg>
  );
}
