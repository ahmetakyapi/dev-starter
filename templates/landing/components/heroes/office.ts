import type { BentoScene } from "@/lib/content";

type Leak = BentoScene["leaks"][number];

export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const FLOORS = 6;
export const COLUMNS = 7;
/** Counted from the top: the floor whose lights nobody switched off. */
export const LEAK_FLOOR = 3;

const OPEN = 8;
const CLOSE = 19;
/** Lift, servers and the emergency lights never stop. */
const ALWAYS = 5;

export const isOpen = (hour: number) => hour >= OPEN && hour < CLOSE;
/** Two settled skies: a grey in-between would sit behind text that is neither light nor dark. */
export const isDay = (hour: number) => hour >= 7 && hour < 19;

/** Stable noise, so server and client light the same windows. */
const noise = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.3) * 43758.5453;
  return x - Math.floor(x);
};

/** Every window has its own arrival and leaving time. */
export function windowLit(floor: number, column: number, hour: number) {
  const seed = floor * COLUMNS + column;
  const from = 7 + Math.floor(noise(seed) * 3);
  const to = 17 + Math.floor(noise(seed + 50) * 4);
  return hour >= from && hour < to && noise(seed + 99) > 0.12;
}

/** Load that belongs to the working day. */
export function usefulKw(hour: number) {
  let lit = 0;
  for (let floor = 0; floor < FLOORS; floor++) for (let column = 0; column < COLUMNS; column++) if (windowLit(floor, column, hour)) lit++;
  const noon = isOpen(hour) ? 10 - Math.abs(hour - 13.5) : 0;
  return ALWAYS + Math.round(lit * 0.55 + noon);
}

export const wastedKw = (hour: number, on: readonly Leak[]) => (isOpen(hour) ? 0 : on.reduce((sum, leak) => sum + leak.kw, 0));

export const monthlyWaste = (on: readonly Leak[], tariff: number) => HOURS.reduce((sum, hour) => sum + wastedKw(hour, on), 0) * 30 * tariff;

export const clock = (hour: number) => `${String(hour).padStart(2, "0")}.00`;
