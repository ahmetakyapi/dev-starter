/**
 * The street of the `statement` hero: one row of houses drawn from a small list, so every house
 * has its own height, roof and colour. All tones are mixed from the palette and the page ground;
 * the picture follows the ten palettes and both themes. 1440 × 420, the pavement at y = 340.
 */
type Roof = "gable" | "flat" | "mansard";
type House = { x: number; w: number; h: number; cols: number; floors: number; roof: Roof; tone: 1 | 2 | 3 | 4; shop?: boolean; balcony?: number };

const BASE = 340;
const HOUSES: readonly House[] = [
  { x: -120, w: 150, h: 214, cols: 3, floors: 3, roof: "flat", tone: 2 },
  { x: 36, w: 132, h: 176, cols: 2, floors: 2, roof: "gable", tone: 1 },
  { x: 174, w: 176, h: 250, cols: 3, floors: 4, roof: "flat", tone: 4, balcony: 2 },
  { x: 356, w: 138, h: 196, cols: 2, floors: 3, roof: "mansard", tone: 3 },
  { x: 500, w: 186, h: 226, cols: 3, floors: 3, roof: "flat", tone: 1, shop: true },
  { x: 692, w: 128, h: 170, cols: 2, floors: 2, roof: "gable", tone: 4 },
  { x: 826, w: 170, h: 252, cols: 3, floors: 4, roof: "mansard", tone: 2, balcony: 1 },
  { x: 1002, w: 140, h: 190, cols: 2, floors: 3, roof: "flat", tone: 3 },
  { x: 1148, w: 168, h: 224, cols: 3, floors: 3, roof: "gable", tone: 1, balcony: 1 },
  { x: 1322, w: 150, h: 182, cols: 2, floors: 2, roof: "flat", tone: 4, shop: true },
  { x: 1478, w: 150, h: 236, cols: 3, floors: 4, roof: "mansard", tone: 2 },
];

const fill = (name: string) => ({ fill: `var(--st-${name})` });

function Window({ x, y, w, h, lit }: { x: number; y: number; w: number; h: number; lit: number }) {
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="2" style={fill("trim")} />
      <rect x={x} y={y} width={w} height={h} style={fill("glass")} />
      {/* The evening: windows warm up one after another once the street is in order. */}
      <rect x={x} y={y} width={w} height={h} className="st-lit" style={{ transitionDelay: `${lit}ms` }} />
      <path d={`M${x} ${y + h}V${y + h * 0.45}L${x + w * 0.75} ${y}H${x}Z`} style={fill("trim")} opacity="0.16" />
      <path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.4}H${x + w}`} style={{ stroke: "var(--st-trim)" }} strokeWidth="2" />
      <rect x={x - 6} y={y + h + 3} width={w + 12} height="4" rx="1" style={fill("trim")} />
    </g>
  );
}

function HouseShape({ house, index }: { house: House; index: number }) {
  const { x, w, h, cols, floors, roof, tone, shop, balcony } = house;
  const top = BASE - h;
  const ground = shop ? 62 : 58;
  const step = (h - ground - 14) / floors;
  const gap = w / cols;
  const pane = { w: Math.min(24, gap * 0.46), h: Math.min(32, step * 0.6) };
  return (
    <g>
      {roof === "gable" ? (
        <>
          <rect x={x + w * 0.7} y={top - 46} width="16" height="38" style={fill("roof")} />
          <path d={`M${x - 7} ${top + 2}L${x + w / 2} ${top - 52}L${x + w + 7} ${top + 2}Z`} style={fill("roof")} />
          <circle cx={x + w / 2} cy={top - 18} r="8" style={fill("glass")} />
        </>
      ) : null}
      {roof === "mansard" ? (
        <>
          <path d={`M${x - 4} ${top + 2}L${x + 12} ${top - 36}H${x + w - 12}L${x + w + 4} ${top + 2}Z`} style={fill("roof")} />
          {[0.3, 0.7].map((at) => (
            <g key={at}>
              <path d={`M${x + w * at - 12} ${top - 2}V${top - 22}L${x + w * at} ${top - 32}L${x + w * at + 12} ${top - 22}V${top - 2}Z`} style={fill("trim")} />
              <rect x={x + w * at - 6} y={top - 20} width="12" height="16" style={fill("glass")} />
            </g>
          ))}
        </>
      ) : null}
      <rect x={x} y={top} width={w} height={h} style={fill(`wall-${tone}`)} />
      {/* Shade from the neighbour: one light source, from the upper left. */}
      <rect x={x + w - 12} y={top} width="12" height={h} style={fill("ink")} opacity="0.05" />
      {roof === "flat" ? <path d={`M${x - 5} ${top - 7}H${x + w + 5}V${top}H${x - 5}ZM${x} ${top + 5}H${x + w}V${top + 7}H${x}Z`} style={fill("trim")} /> : null}
      {Array.from({ length: floors * cols }, (_, i) => {
        const [row, col] = [Math.floor(i / cols), i % cols];
        const cx = x + gap * (col + 0.5);
        const y = top + 16 + row * step;
        return (
          <g key={i}>
            <Window x={cx - pane.w / 2} y={y} w={pane.w} h={pane.h} lit={((index * 7 + i * 5) % 11) * 90} />
            {balcony === row && col === 1 ? (
              <path d={`M${cx - 24} ${y + pane.h + 9}H${cx + 24}M${cx - 24} ${y + pane.h - 9}H${cx + 24}${Array.from({ length: 9 }, (_, k) => `M${cx - 24 + k * 6} ${y + pane.h - 9}V${y + pane.h + 9}`).join("")}`} style={{ stroke: "var(--st-roof)" }} strokeWidth="1.800" fill="none" />
            ) : null}
          </g>
        );
      })}
      {shop ? <Shop x={x} w={w} /> : <Door x={x + (index % 2 ? w - 44 : 18)} y={BASE - 46} />}
    </g>
  );
}

function Door({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 4} ${BASE}V${y}Q${x + 13} ${y - 16} ${x + 30} ${y}V${BASE}Z`} style={fill("trim")} />
      <path d={`M${x} ${BASE}V${y + 3}Q${x + 13} ${y - 10} ${x + 26} ${y + 3}V${BASE}Z`} style={fill("roof")} />
      <circle cx={x + 21} cy={BASE - 20} r="1.800" style={fill("trim")} />
    </g>
  );
}

function Shop({ x, w }: { x: number; w: number }) {
  const y = BASE - 58;
  const stripes = 9;
  const s = (w - 16) / stripes;
  return (
    <g>
      <rect x={x + 10} y={y + 8} width={w - 62} height="42" style={fill("glass")} />
      <rect x={x + 10} y={y + 8} width={w - 62} height="42" className="st-lit" />
      <path d={`M${x + 22} ${BASE - 8}v-14h12v14M${x + 44} ${BASE - 8}v-22h10v22M${x + 64} ${BASE - 8}v-11h16v11`} style={fill("wall-3")} />
      <rect x={x + w - 44} y={y + 8} width="30" height="50" style={fill("roof")} />
      <rect x={x + w - 39} y={y + 13} width="20" height="26" style={fill("glass")} />
      {Array.from({ length: stripes }, (_, i) => (
        <path key={i} d={`M${x + 8 + i * s} ${y - 14}h${s}v20a${s / 2} ${s / 2} 0 0 1 ${-s} 0z`} style={fill(i % 2 ? "trim" : "accent")} />
      ))}
    </g>
  );
}

function Tree({ x, scale = 1 }: { x: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${BASE}) scale(${scale})`}>
      <path d="M-4 0L-3-52L-16-74L-13-76L-1-62L2-84L5-84L4-58L16-72L18-70L5-48L5 0Z" style={fill("roof")} />
      <path d="M-44-86C-52-106-36-122-20-118C-16-140 16-144 24-122C44-124 52-102 42-88C46-68 22-60 8-68C-6-58-40-62-44-86Z" style={fill("leaf")} />
      <path d="M-30-94C-32-106-18-114-8-108C-2-122 16-122 20-108C8-112 0-104-4-96C-14-100-24-100-30-94Z" style={fill("leaf-lit")} />
    </g>
  );
}

/** Where the three problems stand, in the drawing's own units; the buttons use the same numbers. */
export const SPOTS = { bin: { x: 548, y: 296 }, hole: { x: 744, y: 372 }, lamp: { x: 930, y: 172 } } as const;

export function StreetHouses() {
  return (
    <>
      {HOUSES.map((house, index) => (
        <HouseShape key={house.x} house={house} index={index} />
      ))}
      <rect x="-200" y={BASE} width="1900" height="14" style={fill("pavement")} />
      <rect x="-200" y={BASE + 14} width="1900" height="5" style={fill("ink")} opacity="0.16" />
      <rect x="-200" y={BASE + 19} width="1900" height="70" style={fill("road")} />
      <path d={`M-200 ${BASE + 52}H1700`} style={{ stroke: "var(--st-trim)" }} strokeWidth="3" strokeDasharray="34 30" />
      <Tree x={424} scale={0.96} />
      <Tree x={690} scale={0.8} />
      <Tree x={1092} scale={1.02} />
      <Tree x={22} scale={0.9} />
      <Tree x={1424} scale={0.86} />
    </>
  );
}
