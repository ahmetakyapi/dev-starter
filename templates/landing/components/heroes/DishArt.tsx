/*
 * Plates seen from above, composed from a handful of food shapes. Each course is
 * a recipe of rings (how many, how far from the middle, how big), so eight
 * plates look like one kitchen made them without eight hand-drawn files.
 */

type Shape = "leaf" | "round" | "ring" | "curl" | "fish" | "bud" | "slice" | "dot";
type Ring = { shape: Shape; tone: string; count: number; radius: number; size: number; turn?: number };

const GREEN = "var(--dish-green)";
const LEAF = "var(--dish-leaf)";
const GOLD = "var(--dish-gold)";
const RED = "var(--dish-red)";
const PLUM = "var(--dish-plum)";
const CREAM = "var(--dish-cream)";
const TOAST = "var(--dish-toast)";
const OIL = "var(--dish-oil)";

const DISHES: readonly (readonly Ring[])[] = [
  [{ shape: "ring", tone: LEAF, count: 3, radius: 27, size: 22 }, { shape: "round", tone: CREAM, count: 9, radius: 27, size: 6 }, { shape: "round", tone: GOLD, count: 5, radius: 6, size: 7 }, { shape: "leaf", tone: GREEN, count: 7, radius: 49, size: 9 }],
  [{ shape: "leaf", tone: GREEN, count: 22, radius: 30, size: 13, turn: 75 }, { shape: "leaf", tone: LEAF, count: 14, radius: 15, size: 13, turn: 20 }, { shape: "slice", tone: GOLD, count: 1, radius: 40, size: 14 }, { shape: "dot", tone: CREAM, count: 16, radius: 25, size: 2 }],
  [{ shape: "leaf", tone: GREEN, count: 9, radius: 30, size: 20, turn: 30 }, { shape: "leaf", tone: LEAF, count: 7, radius: 16, size: 17, turn: -40 }, { shape: "round", tone: RED, count: 6, radius: 33, size: 7 }, { shape: "dot", tone: CREAM, count: 9, radius: 14, size: 3.5 }],
  [{ shape: "bud", tone: GOLD, count: 5, radius: 24, size: 24 }, { shape: "dot", tone: CREAM, count: 8, radius: 4, size: 4 }, { shape: "leaf", tone: GREEN, count: 5, radius: 46, size: 9, turn: 60 }],
  [{ shape: "curl", tone: PLUM, count: 4, radius: 22, size: 22 }, { shape: "round", tone: GOLD, count: 4, radius: 39, size: 9, turn: 45 }, { shape: "dot", tone: RED, count: 14, radius: 47, size: 2.5 }],
  [{ shape: "fish", tone: RED, count: 3, radius: 19, size: 34, turn: 90 }, { shape: "slice", tone: GOLD, count: 2, radius: 42, size: 12 }, { shape: "leaf", tone: GREEN, count: 6, radius: 10, size: 9 }],
  [{ shape: "slice", tone: TOAST, count: 3, radius: 17, size: 19 }, { shape: "leaf", tone: GREEN, count: 11, radius: 41, size: 11, turn: 50 }, { shape: "round", tone: PLUM, count: 5, radius: 34, size: 6 }],
  [{ shape: "round", tone: CREAM, count: 1, radius: 0, size: 36 }, { shape: "round", tone: TOAST, count: 1, radius: 0, size: 16 }, { shape: "dot", tone: GREEN, count: 11, radius: 22, size: 3 }, { shape: "leaf", tone: LEAF, count: 3, radius: 7, size: 9 }],
];

function Piece({ shape, tone, size }: { shape: Shape; tone: string; size: number }) {
  const s = size;
  if (shape === "leaf") return <path d={`M${-s} 0 Q0 ${-s * 0.62} ${s} 0 Q0 ${s * 0.62} ${-s} 0 Z`} fill={tone} />;
  if (shape === "ring") return <><circle r={s} fill={tone} /><circle r={s * 0.5} fill={GOLD} opacity=".55" /></>;
  if (shape === "curl") return <path d={`M${-s * 0.7} ${s * 0.5} C${-s} ${-s * 0.8} ${s} ${-s * 0.9} ${s * 0.6} ${s * 0.1} C${s * 0.4} ${s * 0.6} ${-s * 0.1} ${s * 0.2} 0 ${-s * 0.05}`} fill="none" stroke={tone} strokeWidth={s * 0.36} strokeLinecap="round" />;
  if (shape === "fish") return <><path d={`M${-s * 0.62} 0 Q0 ${-s * 0.42} ${s * 0.5} 0 Q0 ${s * 0.42} ${-s * 0.62} 0 M${s * 0.42} 0 L${s * 0.75} ${-s * 0.24} V${s * 0.24} Z`} fill={tone} /><circle cx={-s * 0.4} cy={-s * 0.05} r={s * 0.045} fill={CREAM} /></>;
  if (shape === "bud") return <><path d={`M${-s * 0.75} 0 C${-s * 0.4} ${-s * 0.5} ${s * 0.5} ${-s * 0.4} ${s * 0.75} 0 C${s * 0.5} ${s * 0.4} ${-s * 0.4} ${s * 0.5} ${-s * 0.75} 0 Z`} fill={tone} /><path d={`M${-s * 0.6} 0 H${s * 0.6} M${-s * 0.3} ${-s * 0.2} L${s * 0.5} 0 L${-s * 0.3} ${s * 0.2}`} stroke={TOAST} strokeWidth="1.2" fill="none" /></>;
  if (shape === "slice") return <><path d={`M${-s} ${-s * 0.3} Q0 ${-s * 0.9} ${s} ${-s * 0.3} Q${s * 0.6} ${s * 0.8} 0 ${s * 0.8} Q${-s * 0.6} ${s * 0.8} ${-s} ${-s * 0.3} Z`} fill={tone} /><path d={`M${-s * 0.6} ${-s * 0.2} L${s * 0.2} ${s * 0.5} M${-s * 0.1} ${-s * 0.4} L${s * 0.6} ${s * 0.2}`} stroke={OIL} strokeWidth="1.6" opacity=".5" /></>;
  return <circle r={s} fill={tone} />;
}

export function Dish({ course }: { course: number }) {
  return (
    <g>
      <path d="M-40 14 C-20 44 34 40 44 6 C24 30 -12 28 -40 14 Z" fill={OIL} opacity=".38" />
      {DISHES[course % DISHES.length].map((ring, r) =>
        Array.from({ length: ring.count }, (_, i) => {
          // A little seeded unevenness: a hand placed these, not a compass.
          const wobble = ((course * 7 + r * 13 + i * 11) % 9) - 4;
          const angle = (360 / ring.count) * i + r * 37 + wobble * 2;
          const reach = ring.radius + wobble * (ring.radius ? 0.7 : 0);
          return (
            <g key={`${r}-${i}`} transform={`rotate(${angle}) translate(${reach} 0) rotate(${(ring.turn ?? 0) + wobble * 6})`}>
              <g style={{ filter: "drop-shadow(1px 2px 1px var(--dish-shade))" }}>
                <Piece shape={ring.shape} tone={ring.tone} size={ring.size} />
              </g>
            </g>
          );
        }),
      )}
    </g>
  );
}
