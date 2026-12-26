/**
 * The town of the floating hero: street grid, river, parks, depot and the delivery route.
 * One 1440 × 520 drawing; every colour is mixed from tokens, so it follows palette and theme.
 * Stops and the van are placed by `RouteHero` with the same coordinates.
 */

type Point = readonly [number, number];

export const MAP = { width: 1440, height: 520 } as const;

/** The route along street centrelines. `STOP_AT` lists the vertices where the van stops. */
export const ROUTE: readonly Point[] = [
  [190, 370], [300, 370], [300, 160], [560, 160], [700, 160], [700, 370], [900, 370], [1100, 370], [1100, 160], [1250, 160],
];
export const STOP_AT = [0, 3, 6, 9] as const;

const LENGTHS = ROUTE.map((point, i) => (i ? Math.hypot(point[0] - ROUTE[i - 1][0], point[1] - ROUTE[i - 1][1]) : 0));
const TOTAL = LENGTHS.reduce((sum, length) => sum + length, 0);
/** Share of the route driven when the van reaches each stop. */
export const STOP_FRACTIONS = STOP_AT.map((vertex) => LENGTHS.slice(0, vertex + 1).reduce((sum, length) => sum + length, 0) / TOTAL);

/** Position and heading of the van after `fraction` of the route. */
export function pointAt(fraction: number) {
  let left = Math.min(1, Math.max(0, fraction)) * TOTAL;
  let i = 1;
  while (i < ROUTE.length - 1 && left > LENGTHS[i]) left -= LENGTHS[i++];
  const [a, b] = [ROUTE[i - 1], ROUTE[i]];
  const share = Math.min(1, left / LENGTHS[i]);
  return {
    x: a[0] + (b[0] - a[0]) * share,
    y: a[1] + (b[1] - a[1]) * share,
    angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
  };
}

export const ROUTE_D = ROUTE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");

const STREET_X = [-20, 90, 190, 300, 430, 560, 700, 830, 970, 1100, 1250, 1350, 1460];
const STREET_Y = [-20, 62, 160, 265, 370, 455, 540];
const PARKS = new Set(["4-2", "8-1", "1-4", "10-3", "2-0"]);

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const next = random(17);
const BLOCKS = STREET_X.slice(1).flatMap((right, col) =>
  STREET_Y.slice(1).map((bottom, row) => {
    const x = STREET_X[col] + 9;
    const y = STREET_Y[row] + 9;
    const w = right - STREET_X[col] - 18;
    const h = bottom - STREET_Y[row] - 18;
    const park = PARKS.has(`${col}-${row}`);
    // Each block is split into two or three roofs, so the town is not a checkerboard.
    const cut = 0.34 + next() * 0.32;
    const across = next() > 0.45;
    const tone = Math.floor(next() * 3);
    const roofs = across
      ? [{ x, y, w: w * cut - 3, h }, { x: x + w * cut + 3, y, w: w * (1 - cut) - 3, h }]
      : [{ x, y, w, h: h * cut - 3 }, { x, y: y + h * cut + 3, w, h: h * (1 - cut) - 3 }];
    const trees = park ? Array.from({ length: 9 }, () => ({ x: x + 10 + next() * (w - 20), y: y + 10 + next() * (h - 20), r: 5 + next() * 5 })) : [];
    return { key: `${col}-${row}`, x, y, w, h, park, roofs, tone, trees };
  }),
);

const ROOF_MIX = ["5%", "8%", "11%"];
const mix = (token: string, share: string, base = "var(--page-bg)") => `color-mix(in oklab, var(${token}) ${share}, ${base})`;

const RIVER = "M470 580C600 470 650 430 760 420S880 330 840 250 830 110 960 -60";

export function TownArt() {
  return (
    <g>
      <rect x="-400" y="-100" width="2240" height="720" style={{ fill: mix("--text-strong", "2.5%") }} />
      {BLOCKS.map((block) =>
        block.park ? (
          <g key={block.key}>
            <rect x={block.x} y={block.y} width={block.w} height={block.h} rx="10" style={{ fill: mix("--success", "16%") }} />
            {block.trees.map((tree, i) => (
              <g key={i}>
                <circle cx={tree.x + 2} cy={tree.y + 3} r={tree.r} style={{ fill: mix("--success", "30%") }} />
                <circle cx={tree.x} cy={tree.y} r={tree.r} style={{ fill: mix("--success", "46%") }} />
              </g>
            ))}
          </g>
        ) : (
          <g key={block.key}>
            {block.roofs.map((roof, i) => (
              <g key={i}>
                {/* A short shadow to the lower right: one light for the whole town. */}
                <rect x={roof.x + 3} y={roof.y + 4} width={roof.w} height={roof.h} rx="5" style={{ fill: mix("--text-strong", "12%") }} />
                <rect x={roof.x} y={roof.y} width={roof.w} height={roof.h} rx="5" style={{ fill: mix("--text-strong", ROOF_MIX[(block.tone + i) % 3]) }} />
              </g>
            ))}
          </g>
        ),
      )}
      <path d={RIVER} fill="none" strokeWidth="64" style={{ stroke: mix("--chart-2", "24%") }} />
      <path d={RIVER} fill="none" strokeWidth="44" style={{ stroke: mix("--chart-2", "34%") }} />
      {/* Bridges where the two avenues cross the river: a deck with a parapet on each side. */}
      {[[160, 826], [370, 846]].map(([y, x]) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <rect x="-46" y="-13" width="92" height="26" style={{ fill: mix("--text-strong", "2.5%") }} />
          <path d="M-48 -13h96M-48 13h96" strokeWidth="4" strokeLinecap="round" style={{ stroke: mix("--text-strong", "24%") }} />
        </g>
      ))}
      <Depot />
    </g>
  );
}

/** A warehouse with three roller doors, standing on the block beside the first stop. */
function Depot() {
  return (
    <g transform="translate(96 388)">
      <rect x="6" y="14" width="124" height="54" rx="4" style={{ fill: mix("--text-strong", "18%") }} />
      <path d="M0 16L60 -4L122 16V64H0Z" style={{ fill: mix("--primary", "24%") }} />
      <path d="M0 16L60 -4L122 16L118 22L60 4L4 22Z" style={{ fill: mix("--primary", "62%") }} />
      {[12, 46, 80].map((x) => (
        <g key={x}>
          <rect x={x} y="32" width="28" height="32" rx="2" style={{ fill: mix("--text-strong", "46%") }} />
          <path d={`M${x + 2} 40h24M${x + 2} 48h24M${x + 2} 56h24`} strokeWidth="1.5" style={{ stroke: mix("--text-strong", "20%") }} />
        </g>
      ))}
    </g>
  );
}

/** The van seen from above, nose to the right, centred on 0,0. */
export function Van() {
  return (
    <g>
      <rect x="-24" y="-11" width="50" height="28" rx="7" style={{ fill: mix("--text-strong", "30%", "transparent") }} />
      <rect x="-26" y="-14" width="50" height="28" rx="7" style={{ fill: "var(--primary)" }} />
      <rect x="-22" y="-10" width="30" height="20" rx="3" style={{ fill: mix("--on-primary", "88%", "var(--primary)") }} />
      <path d="M-12 -10v20M-2 -10v20" strokeWidth="1.5" style={{ stroke: mix("--primary", "40%", "var(--on-primary)") }} />
      <path d="M13 -10h3q4 1 4 10t-4 10h-3z" style={{ fill: mix("--on-primary", "70%", "var(--primary)") }} />
    </g>
  );
}
