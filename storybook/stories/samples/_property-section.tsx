"use client";

import { cn } from "@/lib/utils";

/**
 * Cutaway of one building: floors, lift shaft, boiler room and roof. Open work
 * orders sit on the part they concern; picking an order, a pin or a system
 * score lights that part and fades the rest.
 */

export type Part = "roof" | "shell" | "lift" | "heat" | "water" | "power" | "fire" | "park" | `floor${number}`;

export type SectionOrder = { title: string; state: string; part: Part };

export function partOfOrder(title: string): Part {
  if (title.startsWith("Kazan")) return "heat";
  if (title.startsWith("3C")) return "floor3";
  if (title.startsWith("2.")) return "floor2";
  if (title.startsWith("Asansör")) return "lift";
  if (title.startsWith("Otopark")) return "park";
  return "roof";
}

export const PART_OF_SYSTEM: Record<string, Part> = {
  "Isıtma ve Sıcak Su": "heat",
  Tesisat: "water",
  Elektrik: "power",
  "Bina Kabuğu": "shell",
  "Yangın Güvenliği": "fire",
};

const W = 320;
const FH = 30;
const X0 = 44;
const X1 = 276;
const tone = (v: number) => (v < 60 ? "var(--danger)" : v < 75 ? "var(--warning)" : "var(--success)");
const mix = (c: string, p: number) => `color-mix(in oklab, ${c} ${p}%, var(--page-bg))`;

export function BuildingSection({ name, units, orders, scores, active, onActive }: { name: string; units: number; orders: readonly SectionOrder[]; scores: Readonly<Record<string, number>>; active: Part | null; onActive: (p: Part | null) => void }) {
  const floors = Math.min(7, Math.max(4, Math.round(units / 10)));
  const top = 34;
  const ground = top + floors * FH;
  const height = ground + 62;
  const floorY = (n: number) => ground - n * FH;
  const scoreOf = (part: Part) => {
    const label = Object.keys(PART_OF_SYSTEM).find((k) => PART_OF_SYSTEM[k] === part);
    return label ? (scores[label] ?? 80) : 80;
  };
  // A floor keeps itself and the frame; a system keeps only its own strokes.
  const dim = (...parts: Part[]) => (active && !parts.includes(active) ? 0.22 : 1);
  const lit = (part: Part) => active === part;
  const hue = (part: Part, idle: string) => (lit(part) ? tone(scoreOf(part)) : idle);
  const pinAt = (part: Part, i: number): [number, number] => {
    if (part === "heat") return [80, ground + 16];
    if (part === "park") return [236, ground + 18];
    if (part === "lift") return [X1 - 34, floorY(2) + 8];
    if (part === "roof") return [120, top - 14];
    const n = Number(part.replace("floor", "")) || 1;
    return [132 + i * 8, floorY(Math.min(n, floors)) + 14];
  };

  return (
    <figure className="m-0 rounded-lg bg-surface p-2 ring-1 ring-line">
      <div className="relative mx-auto max-w-[22rem]">
        <svg viewBox={`0 0 ${W} ${height}`} className="block w-full [&_g]:transition-opacity [&_g]:duration-300 motion-reduce:[&_g]:transition-none" role="img" aria-label={`${name} bina kesiti, ${floors} kat, ${orders.length} açık iş emri işaretli`}>
          {/* ground and basement */}
          <path d={`M8 ${ground} H${W - 8} V${height - 6} H8 Z`} fill={mix("var(--primary)", 7)} />
          <path d={`M8 ${ground} H${W - 8}`} stroke="var(--line-strong)" strokeWidth="1.5" />
          <rect x={X0} y={ground} width={X1 - X0} height="46" fill="var(--page-bg)" stroke="var(--line-strong)" />
          {/* shell: walls and roof */}
          <g opacity={dim("shell", "roof")}>
            <path d={`M${X0 - 6} ${top} L${W / 2} ${top - 24} L${X1 + 6} ${top} Z`} fill={lit("roof") ? mix(tone(scoreOf("shell")), 45) : mix("var(--primary)", 26)} stroke={hue("roof", "var(--line-strong)")} strokeWidth={lit("roof") ? 2 : 1} />
            <rect x={X0} y={top} width={X1 - X0} height={floors * FH} fill="var(--page-bg)" stroke={hue("shell", "var(--line-strong)")} strokeWidth={lit("shell") ? 4 : 1.5} />
          </g>
          {/* floors and homes */}
          {Array.from({ length: floors }, (_, i) => {
            const n = i + 1;
            const y = floorY(n);
            return (
              <g key={n} opacity={dim(`floor${n}`, "shell")}>
                <rect x={X0 + 1} y={y + 1} width={X1 - X0 - 2} height={FH - 1} fill={lit(`floor${n}`) ? mix("var(--warning)", 24) : "transparent"} />
                <path d={`M${X0} ${y + FH} H${X1}`} stroke="var(--line)" />
                {[0, 1, 2, 3].map((k) => {
                  const x = X0 + 18 + k * 36;
                  const on = (n * 7 + k * 3 + units) % 4 !== 0;
                  return <rect key={k} x={x} y={y + 7} width="24" height="16" rx="2" fill={on ? mix("var(--primary)", 34) : mix("var(--primary)", 11)} />;
                })}
                <text x={X0 - 8} y={y + 19} textAnchor="end" fontSize="10" fill="var(--text-muted)">
                  {n}
                </text>
              </g>
            );
          })}
          {/* lift shaft */}
          <g opacity={dim("lift")}>
            <rect x={X1 - 52} y={top + 2} width="24" height={floors * FH - 3} fill={mix("var(--primary)", 9)} stroke={hue("lift", "var(--line-strong)")} strokeWidth={lit("lift") ? 2 : 1} />
            <rect x={X1 - 49} y={floorY(2) + 4} width="18" height="23" rx="2" fill={lit("lift") ? tone(55) : mix("var(--primary)", 55)} />
            <path d={`M${X1 - 40} ${top + 2} V${floorY(2) + 4}`} stroke="var(--line-strong)" />
          </g>
          {/* fire doors on the stair side */}
          <g opacity={dim("fire", "floor2")}>
            {Array.from({ length: floors }, (_, i) => (
              <rect key={i} x={X1 - 20} y={floorY(i + 1) + 8} width="11" height="21" rx="1.500" fill={hue("fire", mix("var(--danger)", 38))} />
            ))}
          </g>
          {/* boiler and hot-water riser */}
          <g opacity={dim("heat")}>
            <rect x="58" y={ground + 10} width="34" height="32" rx="7" fill={lit("heat") ? tone(scoreOf("heat")) : mix("var(--primary)", 60)} />
            <circle cx="75" cy={ground + 24} r="6" fill="var(--page-bg)" />
            <path d={`M75 ${ground + 24} l3.500 -3`} stroke="var(--text-strong)" strokeWidth="1.500" strokeLinecap="round" />
            <path d={`M92 ${ground + 18} H${X0 + 156} V${top + 8}`} fill="none" stroke={hue("heat", mix("var(--primary)", 45))} strokeWidth={lit("heat") ? 4 : 2} strokeLinejoin="round" />
          </g>
          {/* water */}
          <g opacity={dim("water")}>
            <path d={`M${X0 + 8} ${height - 8} V${top + 4} M${X0 + 8} ${ground + 34} H150`} fill="none" stroke={hue("water", mix("var(--chart-4, var(--primary))", 55))} strokeWidth={lit("water") ? 4 : 2} />
          </g>
          {/* power */}
          <g opacity={dim("power")}>
            <rect x="116" y={ground + 22} width="18" height="22" rx="2" fill={lit("power") ? tone(scoreOf("power")) : mix("var(--warning)", 55)} />
            <path d={`M125 ${ground + 22} V${ground + 6} H${X0 + 160} M${X0 + 160} ${ground + 6} V${top + 14}`} fill="none" stroke={hue("power", mix("var(--warning)", 60))} strokeWidth={lit("power") ? 3 : 1.500} strokeDasharray="4 3" />
          </g>
          {/* parking */}
          <g opacity={dim("park")}>
            <path d={`M196 ${ground + 38} h8 l7 -11 h26 l10 11 h9 v5 h-60 Z`} fill={lit("park") ? tone(55) : mix("var(--primary)", 30)} />
            <circle cx="209" cy={ground + 43} r="4" fill="var(--text-strong)" />
            <circle cx="243" cy={ground + 43} r="4" fill="var(--text-strong)" />
          </g>
        </svg>
        {orders.map((o, i) => {
          const [x, y] = pinAt(o.part, i);
          return (
            <button
              key={o.title}
              type="button"
              aria-pressed={active === o.part}
              aria-label={`${i + 1} numaralı iş emri: ${o.title}`}
              onClick={() => onActive(active === o.part ? null : o.part)}
              style={{ left: `${(x / W) * 100}%`, top: `${(y / height) * 100}%` }}
              className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none"
            >
              <span className={cn("grid size-6 place-items-center rounded-full text-micro font-semibold shadow-raised ring-2 ring-overlay transition-transform group-hover:scale-110 group-focus-visible:ring-line-focus motion-reduce:transition-none", active === o.part ? "scale-125 bg-strong text-page" : "bg-danger text-page")}>
                {i + 1}
              </span>
            </button>
          );
        })}
      </div>
      <figcaption className="px-2 pb-1 text-center text-small text-muted">Bir iş emrine ya da sistem puanına basınca binadaki yeri yanar.</figcaption>
    </figure>
  );
}

export type SkylineItem = { id: string; name: string; units: number; health: number | null };

/** The portfolio as a street: one block per property, height by units, roof by health. */
export function Skyline({ items, selected, onSelect }: { items: readonly SkylineItem[]; selected?: string; onSelect: (id: string) => void }) {
  return (
    <div className="flex flex-1 flex-col justify-end border-t border-line-soft p-4">
      <p className="text-small font-medium text-muted">Sokak Görünümü · yükseklik birim sayısı, çatı rengi sağlık</p>
      <ul role="list" className="mt-3 flex items-end gap-1 border-b border-line-strong sm:gap-2">
        {items.map((b) => {
          const on = b.id === selected;
          const roof = b.health === null ? "var(--line-strong)" : tone(b.health < 65 ? 40 : b.health < 80 ? 70 : 90);
          const h = 40 + Math.min(96, b.units) * 2.2;
          return (
            <li key={b.id} className="min-w-0 flex-1">
              <button type="button" tabIndex={0} aria-current={on ? "true" : undefined} aria-label={`Sokaktan seç: ${b.name.split(" ")[0]}, ${b.units} birim`} title={b.name} onClick={() => onSelect(b.id)} className="group flex min-h-11 w-full flex-col justify-end rounded-t-md outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
                <span aria-hidden className="h-1.5 rounded-t-sm" style={{ background: roof }} />
                <span
                  aria-hidden
                  className={cn("block transition-colors", !on && "group-hover:brightness-95")}
                  style={{
                    height: h,
                    background: `repeating-linear-gradient(0deg, transparent 0 7px, ${mix("var(--primary)", on ? 8 : 4)} 7px 12px), repeating-linear-gradient(90deg, ${mix("var(--primary)", on ? 55 : 22)} 0 9px, ${mix("var(--primary)", on ? 45 : 14)} 9px 13px)`,
                  }}
                />
              </button>
              <span aria-hidden className={cn("block truncate pt-1 pb-1 text-center text-micro max-sm:sr-only", on ? "font-semibold text-strong" : "text-muted")}>
                {b.name.split(" ")[0]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
