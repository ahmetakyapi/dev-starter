import { cn } from "@/lib/utils";

/*
 * Illustrated portrait, drawn from a few choices so a team reads as one set:
 * hair, clothes, skin, glasses, beard and a slight head tilt. Colours are token
 * mixes: they follow the palette, while skin and hair are mixed with the fixed
 * ink/white pair so faces stay faces in the dark theme. Decorative: the name is
 * always written next to it.
 */

export type Look = {
  hair: "crop" | "long" | "bun" | "swoop" | "curls" | "bob";
  /** Data series number of the clothes and the backdrop. */
  tone: 1 | 2 | 3 | 4 | 5 | 6;
  skin: 0 | 1 | 2;
  hairTone?: 0 | 1 | 2;
  glasses?: boolean;
  beard?: boolean;
  tilt?: number;
  collar?: "round" | "shirt" | "turtle";
};

const SKIN = [
  "color-mix(in oklab, var(--chart-5) 34%, var(--on-brand))",
  "color-mix(in oklab, var(--chart-5) 62%, var(--on-brand))",
  "color-mix(in oklab, var(--chart-5) 62%, var(--chart-ink))",
] as const;

const HAIR = [
  "color-mix(in oklab, var(--chart-ink) 88%, var(--chart-5))",
  "color-mix(in oklab, var(--chart-4) 45%, var(--chart-ink))",
  "color-mix(in oklab, var(--chart-5) 72%, var(--chart-ink))",
] as const;

/* Behind the head: the length of the hair. */
const BACK: Partial<Record<Look["hair"], string>> = {
  long: "M24 46C22 20 36 12 48 12s26 8 24 34l4 34c-8 5-16 4-18-2H38c-2 6-10 7-18 2z",
  bob: "M25 44C23 21 36 13 48 13s25 8 23 31l3 18c-6 5-13 4-15-1H37c-2 5-9 6-15 1z",
};

/* In front of the face: the hairline. */
const FRONT: Record<Look["hair"], string> = {
  crop: "M29 40C27 22 37 15 48 15s21 7 19 25c-2-7-4-10-7-12-7 3-17 4-25 2-3 2-5 5-6 10z",
  long: "M29 43C27 22 38 15 48 15s21 7 19 28c-3-9-8-15-13-19-5 9-14 15-25 19z",
  bun: "M29 41C28 23 37 17 48 17s20 6 19 24c-3-9-9-14-19-14s-16 5-19 14z",
  swoop: "M29 42C24 20 39 11 52 14c12 2 18 12 15 28-2-8-5-12-9-15-6 6-17 8-27 7z",
  curls: "M30 40c-2-6 1-11 4-12 0-6 6-10 11-9 3-4 11-4 14 0 6 0 10 5 9 10 3 3 3 8 0 12-2-6-5-9-8-10-7 3-18 3-24 0-3 2-5 5-6 9z",
  bob: "M29 43C27 22 38 15 48 15s21 7 19 28c-2-10-6-15-10-17-8 5-18 7-28 6z",
};

export function Portrait({ look, className }: { look: Look; className?: string }) {
  const skin = SKIN[look.skin];
  const hair = HAIR[look.hairTone ?? 0];
  const cloth = `var(--chart-${look.tone})`;
  const clothShade = `color-mix(in oklab, var(--chart-${look.tone}) 74%, var(--chart-ink))`;
  const shade = `color-mix(in oklab, ${skin} 82%, var(--chart-4))`;
  const ink = "var(--chart-ink)";
  const collar = look.collar ?? "round";

  return (
    <svg viewBox="0 0 96 96" aria-hidden focusable="false" data-portrait className={cn("block shrink-0 overflow-hidden", className)}>
      <rect width="96" height="96" style={{ fill: `light-dark(color-mix(in oklab, var(--chart-${look.tone}) 34%, var(--page-bg)), color-mix(in oklab, var(--chart-${look.tone}) 62%, var(--page-bg)))` }} />
      {/* One light from the top left: the same soft disc behind everyone. */}
      <circle cx="30" cy="28" r="34" style={{ fill: `light-dark(color-mix(in oklab, var(--chart-${look.tone}) 18%, var(--page-bg)), color-mix(in oklab, var(--chart-${look.tone}) 44%, var(--page-bg)))` }} />
      {/* Shoulders */}
      <path d="M12 96c1-18 14-27 36-27s35 9 36 27z" style={{ fill: cloth }} />
      <path d="M62 73c13 4 21 11 22 23H68c0-10-2-17-6-23z" style={{ fill: clothShade }} />
      <g transform={`rotate(${look.tilt ?? 0} 48 60)`}>
        {BACK[look.hair] ? <path d={BACK[look.hair]} style={{ fill: hair }} /> : null}
        {look.hair === "bun" ? <circle cx="48" cy="14" r="9" style={{ fill: hair }} /> : null}
        <path d="M41 56h14v14c-3 5-11 5-14 0z" style={{ fill: shade }} />
        <ellipse cx="30" cy="45" rx="3.5" ry="5" style={{ fill: skin }} />
        <ellipse cx="66" cy="45" rx="3.5" ry="5" style={{ fill: skin }} />
        <path d="M30 37c0-13 8-19 18-19s18 6 18 19v7c0 12-9 21-18 21s-18-9-18-21z" style={{ fill: skin }} />
        {look.beard ? <path d="M30 45c2 4 6 6 8 5 4-3 16-3 20 0 2 1 6-1 8-5 1 13-8 22-18 22s-19-9-18-22z" style={{ fill: hair }} /> : null}
        <path d={FRONT[look.hair]} style={{ fill: hair }} />
        <g style={{ stroke: ink, fill: "none" }} strokeWidth="1.6" strokeLinecap="round">
          <path d="M37 39.5q3.5-2 7 0M52 39.5q3.5-2 7 0" opacity="0.55" />
          <path d="M48.5 44v7l-2.5 1.5" opacity="0.28" />
          <path d="M43 56.5q5 3.5 10 0" style={look.beard ? { stroke: skin } : undefined} />
        </g>
        <circle cx="40.5" cy="44.5" r="1.9" style={{ fill: ink }} />
        <circle cx="55.5" cy="44.5" r="1.9" style={{ fill: ink }} />
        {look.glasses ? (
          <g style={{ stroke: ink, fill: "none" }} strokeWidth="1.5">
            <rect x="33.5" y="40" width="13" height="10" rx="4.5" />
            <rect x="49.5" y="40" width="13" height="10" rx="4.5" />
            <path d="M46.5 43.5h3M33.5 43l-3-1M62.5 43l3-1" />
          </g>
        ) : null}
      </g>
      {collar === "shirt" ? (
        <path d="M38 70l10 9 10-9 5 3-8 12-7-6-7 6-8-12z" style={{ fill: "var(--on-brand)" }} />
      ) : collar === "turtle" ? (
        <path d="M38 65c6 5 14 5 20 0v8c-6 5-14 5-20 0z" style={{ fill: clothShade }} />
      ) : (
        <path d="M37 70c3 10 19 10 22 0" fill="none" strokeWidth="3.5" style={{ stroke: clothShade }} />
      )}
    </svg>
  );
}
