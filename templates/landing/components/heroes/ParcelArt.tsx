/**
 * Parcels and the desk of the calm hero, drawn in ink tones: one light from the upper left,
 * top face palest, side face darkest. The chosen parcel takes the accent; the rest stay quiet.
 */
import type { ShelfScene } from "@/lib/content";

type Kind = ShelfScene["parcels"][number]["kind"];

const tone = (share: number, on: boolean) => `color-mix(in oklab, var(${on ? "--primary" : "--text-strong"}) ${on ? share * 2.4 : share}%, var(--page-bg))`;
/** Cardboard: the warm chart tone, darkened on the faces turned away from the light. */
const kraft = (share: number) => `color-mix(in oklab, color-mix(in oklab, var(--chart-5) ${62 + share}%, var(--page-bg)), var(--chart-ink) ${share * 1.4}%)`;
/** Kraft paper for flat post and tubes: the same family, one step paler. */
const paper = (share: number) => `color-mix(in oklab, color-mix(in oklab, var(--chart-4) 18%, var(--chart-5)) ${30 + share * 2}%, var(--page-bg))`;
const INK = "color-mix(in oklab, var(--text-strong) 55%, var(--page-bg))";

/** Front width and height of each kind inside an 88 × 80 box standing on y = 80. */
const SIZE: Record<Kind, readonly [number, number]> = { Koli: [72, 64], "Küçük Koli": [62, 48], Zarf: [70, 50], Rulo: [76, 32] };

export function Parcel({ kind, flat, chosen }: { kind: Kind; flat: string; chosen: boolean }) {
  const [w, h] = SIZE[kind];
  const depth = kind === "Zarf" ? 4 : 11;
  const x = (88 - w - depth) / 2;
  const y = 79 - h;
  const line = { stroke: chosen ? "var(--primary)" : INK, strokeWidth: 1.25, strokeLinejoin: "round" } as const;
  const face = (share: number) => (chosen ? tone(share, true) : kind === "Zarf" || kind === "Rulo" ? paper(share) : kraft(share));
  const label = (cx: number, cy: number) => (
    <g>
      <rect x={cx - 18} y={cy - 9} width="36" height="18" rx="3" style={{ fill: "var(--page-bg)", ...line, strokeWidth: 0.75 }} />
      <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="12" fontWeight="600" style={{ fill: "var(--text-strong)" }}>
        {flat}
      </text>
    </g>
  );

  if (kind === "Rulo") {
    const r = h / 2;
    return (
      <svg aria-hidden viewBox="0 0 88 80" className="block w-full overflow-visible">
        <path d={`M${x + 6} ${y}H${x + w}a7 ${r} 0 0 1 0 ${h}H${x + 6}z`} style={{ fill: face(9), ...line }} />
        <ellipse cx={x + 6} cy={y + r} rx="7" ry={r} style={{ fill: face(17), ...line }} />
        <ellipse cx={x + 6} cy={y + r} rx="2.5" ry={r / 3} style={{ fill: face(30) }} />
        {label(x + w / 2 + 6, y + r)}
      </svg>
    );
  }
  return (
    <svg aria-hidden viewBox="0 0 88 80" className="block w-full overflow-visible">
      <path d={`M${x} ${y}l${depth} ${-depth * 0.8}h${w}l${-depth} ${depth * 0.8}z`} style={{ fill: face(4), ...line }} />
      <path d={`M${x + w} ${y}l${depth} ${-depth * 0.8}v${h}l${-depth} ${depth * 0.8}z`} style={{ fill: face(19), ...line }} />
      <rect x={x} y={y} width={w} height={h} style={{ fill: face(10), ...line }} />
      {kind === "Zarf" ? (
        <path d={`M${x} ${y}l${w / 2} ${h * 0.42}L${x + w} ${y}`} fill="none" style={line} />
      ) : (
        <>
          <rect x={x + w / 2 - 5} y={y} width="10" height={h * 0.34} style={{ fill: face(22) }} />
          <path d={`M${x + w / 2 - 5} ${y}l${depth} ${-depth * 0.8}h10l${-depth} ${depth * 0.8}z`} style={{ fill: face(14) }} />
        </>
      )}
      {label(x + w / 2, y + h * (kind === "Zarf" ? 0.7 : 0.66))}
    </svg>
  );
}

/** The desk under the shelves: a counter, the delivery ledger with its pen, and a bell. */
export function Desk() {
  const line = { stroke: INK, strokeWidth: 1.25, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg aria-hidden viewBox="0 0 480 86" className="block w-full overflow-visible">
      <path d="M0 58H480V70H0z" style={{ fill: "var(--shelf-wood)", ...line }} />
      <path d="M24 70v16M456 70v16" style={line} />
      <path d="M58 56L76 30Q100 24 122 33Q144 24 168 30L186 56Q154 50 122 58Q90 50 58 56z" style={{ fill: "var(--overlay)", ...line }} />
      <path d="M122 33V58M84 37l26 2M82 43l26 2M80 49l20 1.5M134 39l26-2M136 45l26-2M140 51l20-1" fill="none" style={{ ...line, strokeWidth: 1 }} />
      <path d="M186 50l46-20" fill="none" style={{ ...line, stroke: "var(--primary)", strokeWidth: 4 }} />
      <path d="M370 56a30 26 0 0 1 60 0z" style={{ fill: tone(13, false), ...line }} />
      <path d="M378 52a22 18 0 0 1 14-16" fill="none" style={{ ...line, stroke: "var(--page-bg)", strokeWidth: 3 }} />
      <path d="M394 30h12M400 30v-6M362 58h76" fill="none" style={line} />
    </svg>
  );
}
