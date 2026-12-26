// token-ok-file: an illustration, not interface colour. Its four light sets live in landing.css (.vista).

/**
 * The land of the vista hero: one great peak, ranges that pale with distance, a spruce forest and
 * a small film crew on the nearest ridge for scale. Drawn as code, no image file: ridge lines are
 * straight sketches roughened by midpoint displacement from a fixed seed, so the server and the
 * browser draw the same mountain.
 *
 * Every colour is a variable (`--v-*`), so the light picker recolours the drawing in CSS.
 * The drawing always fits the HEIGHT it is given and is 2400 units wide, so a phone sees the peak
 * in the middle and a wide, short window sees more land on the sides, never a cut summit.
 */

type Point = readonly [number, number];

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Splits every segment in two and pushes the middle off the line, less each time. */
function roughen(sketch: readonly Point[], seed: number, rough: number, times: number): Point[] {
  const next = random(seed);
  let line = [...sketch];
  for (let pass = 0; pass < times; pass++) {
    line = line.flatMap((point, i) => {
      const after = line[i + 1];
      if (!after) return [point];
      const length = Math.hypot(after[0] - point[0], after[1] - point[1]);
      const push = (next() - 0.5) * length * rough;
      const along = 0.5 + (next() - 0.5) * 0.24;
      return [point, [point[0] + (after[0] - point[0]) * along, point[1] + (after[1] - point[1]) * along + push] as const];
    });
  }
  return line;
}

const draw = (line: readonly Point[]) => line.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const ground = (line: readonly Point[]) => `${draw(line)}V591H-400Z`;

const FAR = roughen([[-400, 300], [-250, 232], [-110, 290], [20, 250], [240, 300], [360, 226], [470, 268], [620, 214], [760, 262], [900, 240], [1050, 262], [1190, 196], [1310, 256], [1450, 210], [1600, 268], [1740, 214], [1870, 262], [2000, 226]], 11, 0.34, 4);

/* The peak: outline, the spine that parts light from shade, and the snow line. */
const SUMMIT: Point = [842, 62];
const LEFT = roughen([[-20, 520], [150, 456], [300, 410], [420, 332], [520, 302], [640, 206], [716, 176], [790, 100], SUMMIT], 23, 0.2, 4);
const RIGHT = roughen([SUMMIT, [884, 120], [936, 150], [1000, 226], [1086, 236], [1180, 330], [1320, 384], [1460, 448], [1620, 500]], 31, 0.2, 4);
const SPINE = roughen([SUMMIT, [828, 140], [872, 212], [836, 292], [902, 388], [868, 591]], 47, 0.34, 4);
const PEAK = ground([...LEFT, ...RIGHT.slice(1)]);
const SHADE = `${draw([...RIGHT])}V591L${[...SPINE].reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

/** Gullies: thin wedges running down from the ridge, lit side and shaded side. */
function gullies(edge: readonly Point[], seed: number, lean: number) {
  const next = random(seed);
  return edge
    .filter((_, i) => i % 5 === 2)
    .map(([x, y]) => {
      const depth = (90 + next() * 150) * Math.max(0.35, 1 - y / 640);
      const width = 7 + next() * 15;
      const side = roughen([[x, y + 3], [x + lean * depth * 0.5, y + depth * 0.5], [x + lean * depth, y + depth]], Math.round(next() * 9999), 0.3, 2);
      return `${draw(side)}L${(x + lean * depth * 0.42 + width).toFixed(1)} ${(y + depth * 0.46).toFixed(1)}Z`;
    })
    .join("");
}
const LIT_GULLIES = gullies(LEFT.filter(([x]) => x > 380), 71, -0.26);
const SHADE_GULLIES = gullies(RIGHT.filter(([x]) => x < 1250), 83, 0.34);

/** Snow keeps to the high ground: the outline above, a torn edge below. */
function snow(edge: readonly Point[], seed: number) {
  const next = random(seed);
  // One tooth every 15 units: the roughened outline has far more points near the summit.
  const high: Point[] = [];
  for (const point of edge) if (point[1] < 250 && (!high.length || Math.abs(point[0] - high[high.length - 1][0]) > 15 || point === SUMMIT)) high.push(point);
  const torn = high.map(([x, y], i): Point => [x, y + (250 - y) * (i % 2 ? 0.12 + next() * 0.12 : 0.34 + next() * 0.24)]);
  return `${draw(high)}L${torn.reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
}
const LIT_SNOW = snow(LEFT, 5);
const SHADE_SNOW = snow(RIGHT, 9);

const MID = roughen([[-400, 360], [-260, 404], [-120, 352], [0, 396], [110, 356], [230, 402], [380, 372], [520, 430], [660, 416], [800, 452], [960, 424], [1100, 396], [1240, 356], [1370, 398], [1500, 344], [1640, 392], [1780, 350], [1900, 398], [2000, 366]], 53, 0.24, 4);
const FOREST = roughen([[-400, 432], [-180, 462], [0, 448], [200, 470], [420, 492], [640, 484], [860, 502], [1080, 488], [1300, 462], [1620, 440], [1820, 458], [2000, 430]], 61, 0.1, 4);
const FRONT = roughen([[-400, 480], [-180, 506], [0, 500], [180, 520], [400, 552], [620, 560], [820, 548], [960, 528], [1120, 540], [1340, 520], [1620, 484], [1820, 502], [2000, 470]], 67, 0.07, 4);

/** One spruce, 20 wide and 60 high, standing on y = 0. */
const SPRUCE = "M0-60L4-46 2.500-47 7-33 4-34.500 9-19 5-20.500 11-5H1.500V2H-1.500V-5H-11L-5-20.500-9-19-4-34.500-7-33-2.500-47-4-46Z";

function heightAt(line: readonly Point[], x: number) {
  const i = Math.max(1, line.findIndex(([px]) => px >= x));
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
}

function plant(line: readonly Point[], seed: number, count: number, size: readonly [number, number], clearing?: readonly [number, number]) {
  const next = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = -395 + ((i + next() * 0.9) * 2390) / count;
    const scale = size[0] + (size[1] - size[0]) * next() ** 1.6;
    return { x: Number(x.toFixed(1)), y: Number((heightAt(line, x) + 5).toFixed(1)), scale: Number(scale.toFixed(2)) };
  }).filter(({ x }) => !clearing || x < clearing[0] || x > clearing[1]);
}
const BACK_TREES = plant(FOREST, 101, 140, [0.42, 0.95]);
const FRONT_TREES = plant(FRONT, 131, 66, [0.9, 2.1], [560, 1120]);

const Trees = ({ trees }: { trees: readonly { x: number; y: number; scale: number }[] }) =>
  trees.map(({ x, y, scale }) => <use key={x} href="#vista-spruce" transform={`translate(${x} ${y}) scale(${scale})`} />);

const Fade = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style={{ stopColor: from }} />
    <stop offset="1" style={{ stopColor: to }} />
  </linearGradient>
);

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
const FIT = "absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 overflow-visible";

export function VistaSun() {
  return (
    <svg aria-hidden {...FRAME} className={`${FIT} -z-20`}>
      <defs>
        <radialGradient id="vista-glow">
          <stop offset="0" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0.9" />
          <stop offset="0.25" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0.5" />
          <stop offset="1" style={{ stopColor: "var(--v-glow)" }} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="vista-sun">
        <circle r="430" fill="url(#vista-glow)" style={{ opacity: "var(--v-glow-strength)" }} />
        <circle r="38" style={{ fill: "var(--v-sun)" }} />
      </g>
    </svg>
  );
}

export function VistaLand() {
  return (
    <svg aria-hidden {...FRAME} className={FIT}>
      <defs>
        <path id="vista-spruce" d={SPRUCE} />
        <Fade id="vista-far" from="var(--v-far)" to="var(--v-haze)" />
        <Fade id="vista-lit" from="var(--v-lit)" to="var(--v-haze)" />
        <Fade id="vista-shade" from="var(--v-shade)" to="var(--v-haze-deep)" />
        <Fade id="vista-mid" from="var(--v-mid)" to="var(--v-haze-deep)" />
        <Fade id="vista-forest" from="var(--v-forest)" to="var(--v-mid)" />
      </defs>
      <path d={ground(FAR)} fill="url(#vista-far)" />
      <path d={PEAK} fill="url(#vista-lit)" />
      <path d={SHADE} fill="url(#vista-shade)" />
      <path d={LIT_GULLIES} style={{ fill: "var(--v-shade)" }} opacity="0.32" />
      <path d={SHADE_GULLIES} style={{ fill: "var(--v-lit)" }} opacity="0.2" />
      <path d={LIT_SNOW} style={{ fill: "var(--v-snow)" }} />
      <path d={SHADE_SNOW} style={{ fill: "var(--v-snow)" }} opacity="0.34" />
      <path d={ground(MID)} fill="url(#vista-mid)" />
      <g style={{ fill: "var(--v-forest)" }}>
        <path d={ground(FOREST)} fill="url(#vista-forest)" />
        <Trees trees={BACK_TREES} />
      </g>
      <g style={{ fill: "var(--v-front)" }}>
        <path d={ground(FRONT)} />
        <Trees trees={FRONT_TREES} />
        {/* The crew: a camera on its tripod and the person behind it. */}
        <g transform="translate(948 530)">
          <path d="M0-30L-11 3M0-30L10 3M0-30V2" style={{ stroke: "var(--v-front)" }} strokeWidth="2.200" strokeLinecap="round" />
          <path d="M-9-43H8V-31H-9ZM-17-41L-9-38V-35L-17-32Z" />
          <path d="M20-44A5 5 0 1 1 30-44 5 5 0 1 1 20-44ZM17-36C19-39 30-39 33-35L36-17 31-16 32 4H27L25-11 22 4H17L18-18 9-28 11-32 18-27Z" />
          <circle cx="5" cy="-40" r="1.800" className="vista-rec" />
        </g>
      </g>
    </svg>
  );
}
