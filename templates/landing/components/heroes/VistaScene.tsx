// token-ok-file: an illustration, not interface colour. Its four light sets live in landing.css (.vista).

/**
 * The land of the vista hero: one great peak, snow ridges and a spruce forest, as a rendered
 * image (redrawn 2026-12-29: the flat drawing did not feel like a real mountain). The peak is
 * computed from open elevation data, so the ridges and gullies are real terrain; the same scene
 * was lit four times, once per hour. The sky stays CSS: the images are transparent above the land.
 *
 * Images: `public/vista/<hour>.webp` (2400 × 660) and `<hour>-phone.webp` (the middle 960 px).
 * All four load, so changing the hour is a cross-fade and never an empty sky.
 * Terrain data: Terrain Tiles on AWS Open Data (Mapzen, Tilezen Joerd), which includes EU-DEM
 * produced using Copernicus data and information funded by the European Union.
 * The land always fits the HEIGHT it is given: a phone sees the peak in the middle, a wide window
 * sees more land on the sides, never a cut summit.
 */

/** Where the images live: the project's `public` folder. */
const IMAGES = "/vista";
const HOURS = ["dawn", "day", "dusk", "night"] as const;

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Small lights in the sky, fixed places; they show only at night and at dawn. */
export function VistaStars() {
  const next = random(7);
  return (
    <svg aria-hidden viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin slice" className="vista-stars absolute inset-0 size-full" fill="currentColor">
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={(next() * 1600).toFixed(0)} cy={(next() ** 1.4 * 620).toFixed(0)} r={(0.5 + next() ** 3 * 1.5).toFixed(2)} opacity={(0.35 + next() * 0.6).toFixed(2)} />
      ))}
    </svg>
  );
}

/** Same frame for the sun (behind the headline) and the land (in front of it), so they line up. */
const FRAME = { viewBox: "0 26 1600 564", preserveAspectRatio: "xMidYMax meet" } as const;
const FIT = "absolute -bottom-px left-1/2 h-full w-auto max-w-none -translate-x-1/2";

export function VistaSun() {
  return (
    <svg aria-hidden {...FRAME} className={`${FIT} -z-20 overflow-visible`}>
      <defs>
        <radialGradient id="vista-glow">
          <stop offset="0" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0.9" />
          <stop offset="0.25" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0.5" />
          <stop offset="1" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vista-corona">
          <stop offset="0.28" style={{ stopColor: "var(--v-sun)" }} stopOpacity="0.85" />
          <stop offset="0.5" style={{ stopColor: "var(--v-sun)" }} stopOpacity="0.28" />
          <stop offset="1" style={{ stopColor: "var(--v-sun)" }} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="vista-sun">
        <circle r="430" fill="url(#vista-glow)" style={{ opacity: "var(--v-glow-strength)" }} />
        <circle r="58" fill="url(#vista-corona)" />
        <circle r="17" style={{ fill: "var(--v-sun)" }} />
      </g>
    </svg>
  );
}

export function VistaLand() {
  return (
    <div aria-hidden className="absolute inset-0">
      {HOURS.map((hour) => (
        <picture key={hour}>
          <source media="(max-width: 640px)" srcSet={`${IMAGES}/${hour}-phone.webp`} width={960} height={660} />
          <img src={`${IMAGES}/${hour}.webp`} alt="" width={2400} height={660} decoding="async" data-hour={hour} className={`vista-land ${FIT}`} />
        </picture>
      ))}
    </div>
  );
}
