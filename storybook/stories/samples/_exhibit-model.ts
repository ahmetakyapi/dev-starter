/**
 * The one house behind the exhibit drawing: walls, openings and furniture as boxes in metres
 * (x east, y north, z up), the cuts that make a plan or a section of them, and an orthographic
 * camera that turns from straight above (plan) to the front (section) to a corner (model).
 */
export type Kind = "wall" | "glass" | "furniture" | "slab";
export type Box = { x: [number, number]; y: [number, number]; z: [number, number]; kind: Kind };

export const WIDTH = 12;
export const DEPTH = 9;
export const HEIGHT = 3;

type Opening = { from: number; to: number; sill: number; head: number };
const door = (from: number): Opening => ({ from, to: from + 1, sill: 0, head: 2.2 });
const win = (from: number, to: number, sill = 0.9, head = 2.3): Opening => ({ from, to, sill, head });

/** A wall along `axis`, `at`..`at + t` across it, split around its openings. */
function wall(axis: "x" | "y", at: number, from: number, to: number, t: number, openings: Opening[] = []): Box[] {
  const out: Box[] = [];
  const add = (a: number, b: number, z0: number, z1: number, kind: Kind = "wall", inset = 0) => {
    if (b - a <= 0.01 || z1 - z0 <= 0.01) return;
    const across: [number, number] = [at + inset, at + t - inset];
    out.push({ x: axis === "x" ? [a, b] : across, y: axis === "x" ? across : [a, b], z: [z0, z1], kind });
  };
  let cursor = from;
  for (const o of openings) {
    add(cursor, o.from, 0, HEIGHT);
    add(o.from, o.to, 0, o.sill);
    add(o.from, o.to, o.head, HEIGHT);
    if (o.sill > 0) add(o.from, o.to, o.sill, o.head, "glass", t / 2 - 0.03);
    cursor = o.to;
  }
  add(cursor, to, 0, HEIGHT);
  return out;
}

const piece = (x0: number, y0: number, x1: number, y1: number, z1: number, z0 = 0): Box => ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], kind: "furniture" });

export const BOXES: readonly Box[] = [
  { x: [0, WIDTH], y: [0, DEPTH], z: [-0.35, 0], kind: "slab" },
  ...wall("x", 0, 0, 12, 0.3, [win(1.2, 3.4), door(5.6), win(7.9, 11, 0.45, 2.45)]),
  ...wall("x", 8.7, 0, 12, 0.3, [win(1.4, 3.2), win(5.3, 7.5), win(9.6, 10.8)]),
  ...wall("y", 0, 0.3, 8.7, 0.3, [win(1.6, 3.6), win(6, 7.6)]),
  ...wall("y", 11.7, 0.3, 8.7, 0.3, [win(1.4, 4.2), win(6.2, 7.6)]),
  ...wall("y", 4.5, 0.3, 8.7, 0.16, [door(3.4), door(6.4)]),
  ...wall("x", 4.9, 0.3, 4.5, 0.16, [door(2.9)]),
  ...wall("y", 8.3, 0.3, 5.2, 0.16, [door(3.6)]),
  ...wall("x", 5.2, 8.3, 11.7, 0.16, [door(8.7)]),
  // Bedroom, kitchen, living room, study.
  piece(0.6, 0.8, 2.6, 3, 0.5),
  piece(0.6, 0.8, 2.6, 1.05, 0.95, 0.5),
  piece(3.6, 0.6, 4.3, 2.2, 2.1),
  piece(0.5, 8, 3.9, 8.55, 0.9),
  piece(1.3, 6.1, 2.9, 7, 0.76),
  piece(5.3, 6.6, 7.6, 7.5, 0.72),
  piece(5.5, 1.1, 7.7, 2, 0.45),
  piece(5.5, 1.1, 7.7, 1.35, 0.85, 0.45),
  piece(6, 2.6, 7.2, 3.3, 0.35),
  piece(9.3, 1, 11.2, 1.8, 0.75),
  piece(9.9, 2.1, 10.6, 2.8, 0.45),
  // Stairs rising to the east.
  ...Array.from({ length: 9 }, (_, i) => piece(9.1 + i * 0.28, 6.2, 9.1 + (i + 1) * 0.28, 8.4, (i + 1) * 0.31)),
];

export const ROOMS = [
  { name: "Yatak Odası", area: "20 m²", at: [2.4, 4] },
  { name: "Mutfak", area: "16 m²", at: [2.4, 5.6] },
  { name: "Salon", area: "31 m²", at: [6.4, 4.8] },
  { name: "Çalışma", area: "15 m²", at: [10, 4] },
  { name: "Merdiven", area: "11 m²", at: [10, 5.75] },
] as const;

/** Doors as swings for the plan: hinge, radius and start angle (degrees). */
export const SWINGS = [
  { x: 5.6, y: 0.3, from: 0 },
  { x: 4.66, y: 3.4, from: 0 },
  { x: 4.66, y: 6.4, from: 0 },
  { x: 2.9, y: 5.06, from: 0 },
  { x: 8.46, y: 3.6, from: 0 },
  { x: 8.7, y: 5.36, from: 0 },
] as const;

export type View = { azimuth: number; elevation: number; cutY: number; cutZ: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (t: number, from: number, to: number) => {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** 0 = floor plan, 0.5 = section, 1 = model. */
export function viewAt(t: number): View {
  const down = smooth(t, 0, 0.5);
  const turn = smooth(t, 0.5, 1);
  return {
    elevation: ((lerp(90, 0, down) + lerp(0, 33, turn)) * Math.PI) / 180,
    azimuth: (lerp(0, -36, turn) * Math.PI) / 180,
    cutY: t <= 0.5 ? lerp(-0.5, 2.55, smooth(t, 0.12, 0.45)) : lerp(2.55, -0.5, smooth(t, 0.55, 0.9)),
    cutZ: lerp(1.25, HEIGHT + 0.1, smooth(t, 0.05, 0.4)),
  };
}

export type Cut = Box & { cutTop: boolean; cutFront: boolean };

export function cut(view: View): Cut[] {
  return BOXES.flatMap((box) => {
    const y0 = box.kind === "slab" ? Math.max(box.y[0], view.cutY) : Math.max(box.y[0], view.cutY);
    const z1 = Math.min(box.z[1], view.cutZ);
    if (y0 >= box.y[1] - 0.001 || z1 <= box.z[0] + 0.001) return [];
    return [{ ...box, y: [y0, box.y[1]] as [number, number], z: [box.z[0], z1] as [number, number], cutTop: z1 < box.z[1], cutFront: y0 > box.y[0] }];
  });
}

export type Point = readonly [number, number];

export function camera(view: View) {
  const ca = Math.cos(view.azimuth);
  const sa = Math.sin(view.azimuth);
  const ce = Math.cos(view.elevation);
  const se = Math.sin(view.elevation);
  return {
    /** Unit vector the camera looks along, in model axes. */
    look: [ce * sa, ce * ca, -se] as const,
    project(x: number, y: number, z: number): Point {
      const px = x - WIDTH / 2;
      const py = y - DEPTH / 2;
      return [px * ca - py * sa, -(z * ce + (px * sa + py * ca) * se)];
    },
  };
}

/**
 * Painter's order for boxes that do not overlap: along the first axis that separates two of them,
 * the one farther along the line of sight is drawn first (topological sort).
 */
export function paintOrder<T extends Box>(boxes: readonly T[], look: readonly number[], bounds: readonly (readonly number[])[]): T[] {
  const after: number[][] = boxes.map(() => []);
  const waiting = boxes.map(() => 0);
  const axes = ["x", "y", "z"] as const;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [bounds[i]!, bounds[j]!];
      if (a[2]! <= b[0]! || b[2]! <= a[0]! || a[3]! <= b[1]! || b[3]! <= a[1]!) continue;
      for (let k = 0; k < 3; k++) {
        const dir = look[k]!;
        if (Math.abs(dir) < 1e-4) continue;
        const p = boxes[i]![axes[k]!];
        const q = boxes[j]![axes[k]!];
        const sign = p[0] >= q[1] - 0.001 ? 1 : q[0] >= p[1] - 0.001 ? -1 : 0;
        if (!sign) continue;
        const [first, second] = sign * dir > 0 ? [i, j] : [j, i];
        after[first]!.push(second);
        waiting[second]!++;
        break;
      }
    }
  }
  const queue = waiting.flatMap((n, i) => (n === 0 ? [i] : []));
  for (let head = 0; head < queue.length; head++) {
    for (const next of after[queue[head]!]!) if (--waiting[next]! === 0) queue.push(next);
  }
  // A cycle cannot happen with disjoint boxes; if rounding ever makes one, still draw everything.
  const drawn = new Set(queue);
  return [...queue, ...boxes.map((_, i) => i).filter((i) => !drawn.has(i))].map((i) => boxes[i]!);
}
