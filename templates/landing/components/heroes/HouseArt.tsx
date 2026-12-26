/*
 * One house, drawn twice from the same geometry: as a measured survey (lines,
 * dimensions, damage marks) and as the repaired building. A shared viewBox is
 * what lets the wipe line turn one into the other.
 */

export const HOUSE_BOX = "0 0 1200 460";

/** Ground-floor ashlar, seeded so server and client draw the same wall. */
function stones(x: number, y: number, w: number, h: number, seed: number) {
  const out: { x: number; y: number; w: number; h: number; t: number }[] = [];
  const rows = Math.round(h / 22);
  for (let r = 0; r < rows; r++) {
    let cx = x;
    for (let i = 0; cx < x + w - 1; i++) {
      const n = (seed * 31 + r * 17 + i * 7) % 29;
      const bw = Math.min(30 + n, x + w - cx);
      out.push({ x: cx, y: y + (r * h) / rows, w: bw, h: h / rows, t: n % 3 });
      cx += bw;
    }
  }
  return out;
}

const WALLS = [...stones(390, 308, 420, 132, 3), ...stones(810, 346, 150, 94, 8)];
const UPPER_WINDOWS = [414, 462, 560, 614, 668, 764];
const LOW_WINDOWS = [432, 728, 852, 906];
const ROOF = "M352 180 L440 98 H760 L848 180 Z";
const WING_ROOF = "M806 348 L848 312 H936 L978 348 Z";
const DOOR = "M566 440 V368 a34 34 0 0 1 68 0 V440 Z";
const CYPRESS = "M262 440 C236 400 240 320 262 232 C286 320 290 400 262 440 Z";

const STONE = ["var(--house-stone-a)", "var(--house-stone-b)", "var(--house-stone-c)"];

export function RestoredHouse() {
  return (
    <g>
      <path d={CYPRESS} fill="var(--house-leaf)" />
      <path d="M262 244 V436" stroke="var(--house-leaf-lit)" strokeWidth="3" />
      <path d="M1012 440 V402" stroke="var(--house-wood)" strokeWidth="6" />
      <circle cx="1012" cy="382" r="36" fill="var(--house-leaf)" />
      <circle cx="1001" cy="370" r="18" fill="var(--house-leaf-lit)" />
      <rect x="282" y="398" width="108" height="42" fill="var(--house-stone-c)" />
      <rect x="278" y="392" width="116" height="8" rx="2" fill="var(--house-stone-a)" />

      <rect x="694" y="70" width="26" height="54" fill="var(--house-stone-b)" />
      <rect x="690" y="64" width="34" height="9" fill="var(--house-stone-a)" />

      {WALLS.map((s) => (
        <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width={s.w} height={s.h} rx="2" fill={STONE[s.t]} stroke="var(--house-mortar)" strokeWidth="2" />
      ))}

      {/* timber floor and its bay */}
      <rect x="384" y="178" width="432" height="130" fill="var(--house-plaster)" />
      {[384, 448, 512, 688, 752, 810].map((x) => (
        <rect key={x} x={x} y="178" width="6" height="130" fill="var(--house-wood)" />
      ))}
      <rect x="380" y="300" width="440" height="10" fill="var(--house-wood)" />
      <path d="M520 310 L536 340 V310 Z M680 310 L664 340 V310 Z M594 310 h12 v24 Z" fill="var(--house-wood-deep)" />
      <rect x="520" y="166" width="160" height="146" fill="var(--house-plaster-lit)" />
      <rect x="516" y="300" width="168" height="14" rx="2" fill="var(--house-wood)" />
      <rect x="520" y="166" width="7" height="140" fill="var(--house-wood)" />
      <rect x="673" y="166" width="7" height="140" fill="var(--house-wood)" />

      {UPPER_WINDOWS.map((x, i) => (
        <g key={x}>
          <rect x={x} y="202" width="30" height="70" fill="var(--house-wood-deep)" />
          <rect x={x + 3} y="205" width="24" height="64" fill={i === 5 ? "var(--house-glass)" : "var(--house-light)"} />
          <path d={`M${x + 15} 205 V269 M${x + 3} 227 H${x + 27} M${x + 3} 248 H${x + 27}`} stroke="var(--house-wood-deep)" strokeWidth="2" />
          <rect x={x - 3} y="272" width="36" height="5" fill="var(--house-wood)" />
        </g>
      ))}
      {LOW_WINDOWS.map((x) => (
        <g key={x}>
          <rect x={x} y="362" width="36" height="46" rx="2" fill="var(--house-wood-deep)" />
          <rect x={x + 4} y="366" width="28" height="38" fill={x > 800 ? "var(--house-light)" : "var(--house-glass)"} />
          <path d={`M${x + 13} 366 V404 M${x + 23} 366 V404`} stroke="var(--house-wood-deep)" strokeWidth="3" />
          <rect x={x - 4} y="408" width="44" height="6" fill="var(--house-stone-a)" />
        </g>
      ))}

      <path d={DOOR} fill="var(--house-wood)" />
      <path d="M582 440 V342 M600 440 V336 M618 440 V342" stroke="var(--house-wood-deep)" strokeWidth="2" />
      <path d={DOOR} fill="none" stroke="var(--house-stone-a)" strokeWidth="9" />
      <circle cx="620" cy="394" r="4" fill="var(--house-light)" />

      <path d={ROOF} fill="var(--house-tile)" />
      <path d={WING_ROOF} fill="var(--house-tile)" />
      {[116, 134, 152, 170].map((y) => (
        <path key={y} d={`M${440 - (y - 98) * 1.07} ${y} H${760 + (y - 98) * 1.07}`} stroke="var(--house-tile-deep)" strokeWidth="3" strokeDasharray="14 3" />
      ))}
      <path d="M440 98 H760" stroke="var(--house-tile-deep)" strokeWidth="7" strokeLinecap="round" />
      <rect x="346" y="176" width="508" height="9" rx="3" fill="var(--house-wood-deep)" />
      <rect x="802" y="345" width="180" height="7" rx="3" fill="var(--house-wood-deep)" />
      <path d="M180 441 H1100" stroke="var(--house-stone-c)" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Dimension({ d, x, y, text, turn }: { d: string; x: number; y: number; text: string; turn?: boolean }) {
  return (
    <g>
      <path d={d} />
      <text x={x} y={y} textAnchor="middle" transform={turn ? `rotate(-90 ${x} ${y})` : undefined} fill="var(--house-line)" stroke="none" fontSize="17" className="font-mono">
        {text}
      </text>
    </g>
  );
}

export function SurveyHouse({ marks }: { marks: readonly string[] }) {
  return (
    <g fill="none" stroke="var(--house-line)" strokeWidth="1.4">
      <path d={CYPRESS} strokeDasharray="5 5" />
      <circle cx="1012" cy="382" r="36" strokeDasharray="5 5" />
      <path d="M282 440 V398 H390 M694 124 V70 H720 V108" />
      {WALLS.map((s) => (
        <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width={s.w} height={s.h} opacity=".34" />
      ))}
      <path d="M384 308 V178 M816 178 V308 M380 300 H820 M520 312 V166 H680 V312 Z M520 310 L536 340 V310 M680 310 L664 340 V310 M810 440 V346 M960 346 V440" />
      <path d={ROOF} />
      <path d={WING_ROOF} />
      {UPPER_WINDOWS.map((x, i) => (
        <path key={x} d={`M${x} 202 h30 v70 h-30 Z M${x + 15} 202 v70 M${x} 237 h30${i === 1 ? " m-30 -35 l30 70 m0 -70 l-30 70" : ""}`} />
      ))}
      {LOW_WINDOWS.map((x) => (
        <path key={x} d={`M${x} 362 h36 v46 h-36 Z`} />
      ))}
      <path d={DOOR} />
      <path d="M180 441 H1100" strokeWidth="2.4" />

      <Dimension d="M384 58 H816 M384 50 V172 M816 50 V172" x={724} y={48} text="12,40 m" />
      <Dimension d="M344 178 V440 M336 178 H372 M336 440 H372" x={332} y={309} text="6,85 m" turn />

      <g stroke="var(--house-damage)" strokeWidth="2.6" strokeLinecap="round">
        <path d="M772 312 l-12 26 9 10 -14 30 6 14" />
        <path d="M452 120 l26 16 -8 14 22 12" />
        <circle cx="477" cy="237" r="44" strokeDasharray="6 6" strokeWidth="1.6" />
      </g>
      <g stroke="none" fill="var(--house-damage-ink)" fontSize="17" className="font-mono">
        <path className="max-sm:hidden" d="M760 352 L852 270 h10" stroke="var(--house-damage)" strokeWidth="1.2" fill="none" />
        <text x="868" y="275" className="max-sm:hidden">{marks[0]}</text>
        <path d="M476 134 L420 92 h-10" stroke="var(--house-damage)" strokeWidth="1.2" fill="none" />
        <text x="404" y="97" textAnchor="end">{marks[1]}</text>
      </g>
    </g>
  );
}
