/**
 * Drawn "photographs" of the Kıyı Kahve sample story (harvest, drying, roasting, brewing) for
 * examples that need pictures. Token mixes only, so they follow every palette and both themes;
 * in the dark theme the mixes with the page colour turn each scene into an evening shot.
 */

const mix = (token: string, percent: number, base = "var(--page-bg)") => `color-mix(in oklab, var(--${token}) ${percent}%, ${base})`;

/* Coffee stays brown in both themes: the one colour the scenes own. */
const BEAN = "color-mix(in oklab, var(--warning) 60%, black)";
const BEAN_LIGHT = "color-mix(in oklab, var(--warning) 80%, black)";

/** Seeded scatter: the same picture on every render. */
const scatter = (count: number, seed: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453;
    const b = Math.sin((i + 1) * 78.233 + seed) * 12543.123;
    return { x: a - Math.floor(a), y: b - Math.floor(b), r: (i % 5) / 5 };
  });

function Harvest() {
  return (
    <>
      <rect width="320" height="200" fill={mix("primary", 16)} />
      <circle cx="238" cy="54" r="24" fill="var(--warning-fill, var(--warning))" />
      <path d="M0 112 C60 66 120 74 176 102 S280 84 320 70 V200 H0Z" fill={mix("success", 34)} />
      <path d="M0 140 C70 104 150 108 210 134 S290 126 320 116 V200 H0Z" fill={mix("success", 58)} />
      <path d="M0 176 C90 140 170 150 320 172 V200 H0Z" fill={mix("success", 82)} />
      {scatter(46, 3).map((p, i) => (
        <g key={i} transform={`translate(${p.x * 320} ${140 + p.y * 48})`}>
          <circle r={6 + p.r * 5} fill={mix("success", 78, "black")} opacity=".5" />
          {i % 2 ? <circle cx="3" cy="-2" r="2.4" fill="var(--danger)" /> : null}
        </g>
      ))}
    </>
  );
}

function Drying() {
  return (
    <>
      <rect width="320" height="200" fill={mix("warning", 18)} />
      <path d="M0 62 H320 V200 H0Z" fill={mix("warning", 34)} />
      <path d="M0 62 C50 40 90 54 130 46 S240 30 320 52 V62Z" fill={mix("success", 45)} />
      {[0, 1, 2].map((bed) => {
        const y = 76 + bed * 42;
        const inset = 46 - bed * 18;
        return (
          <g key={bed}>
            <path d={`M${inset} ${y} H${320 - inset} L${334 - inset} ${y + 28} H${inset - 14}Z`} fill={mix("warning", 12)} />
            <path d={`M${inset - 14} ${y + 28} H${334 - inset} v6 H${inset - 14}Z`} fill={mix("warning", 52, "black")} />
            {scatter(70, bed + 9).map((p, i) => (
              <ellipse key={i} cx={inset + p.x * (320 - inset * 2)} cy={y + 4 + p.y * 20} rx={3 + bed * 0.8} ry={2 + bed * 0.4} transform={`rotate(${p.r * 160} ${inset + p.x * (320 - inset * 2)} ${y + 4 + p.y * 20})`} fill={i % 3 ? BEAN_LIGHT : "var(--danger)"} />
            ))}
          </g>
        );
      })}
    </>
  );
}

function Roaster() {
  return (
    <>
      <rect width="320" height="200" fill={mix("primary", 10)} />
      <path d="M0 164 H320 V200 H0Z" fill={mix("primary", 20)} />
      <path d="M108 24 h34 l-6 34 h-22Z" fill={mix("primary", 55)} />
      <rect x="62" y="50" width="128" height="112" rx="26" fill={mix("primary", 82)} />
      <circle cx="126" cy="104" r="40" fill={mix("primary", 30)} />
      <circle cx="126" cy="104" r="32" fill={mix("warning", 26)} />
      {scatter(44, 5).map((p, i) => (
        <ellipse key={i} cx={100 + p.x * 52} cy={108 + p.y * 22} rx="4.5" ry="3" transform={`rotate(${p.r * 170} ${100 + p.x * 52} ${108 + p.y * 22})`} fill={i % 4 ? BEAN : BEAN_LIGHT} />
      ))}
      <path d="M90 86 a40 40 0 0 1 30 -20" fill="none" stroke={mix("primary", 8)} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="240" cy="140" rx="54" ry="18" fill={mix("primary", 62)} />
      <ellipse cx="240" cy="134" rx="46" ry="13" fill={mix("primary", 24)} />
      {scatter(40, 11).map((p, i) => (
        <ellipse key={i} cx={204 + p.x * 72} cy={128 + p.y * 12} rx="4" ry="2.6" transform={`rotate(${p.r * 170} ${204 + p.x * 72} ${128 + p.y * 12})`} fill={BEAN} />
      ))}
      <rect x="234" y="146" width="12" height="26" fill={mix("primary", 70)} />
      <path d="M80 162 h12 v14 h-12Z M160 162 h12 v14 h-12Z" fill={mix("primary", 70)} />
      <circle cx="80" cy="70" r="6" fill="var(--warning)" />
    </>
  );
}

function Brewing() {
  return (
    <>
      <rect width="320" height="200" fill={mix("danger", 9)} />
      <path d="M0 150 H320 V200 H0Z" fill={mix("warning", 30)} />
      <path d="M112 52 h96 l-28 48 h-40Z" fill={mix("primary", 30)} />
      <path d="M122 58 h76 l-20 32 h-36Z" fill={BEAN_LIGHT} />
      <rect x="128" y="100" width="64" height="7" rx="3" fill={mix("primary", 60)} />
      <path d="M134 110 h52 v32 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14Z" fill={mix("primary", 16)} />
      <path d="M134 128 h52 v14 a14 14 0 0 1 -14 14 h-24 a14 14 0 0 1 -14 -14Z" fill={BEAN} />
      <path d="M186 118 h8 a11 11 0 0 1 0 22 h-8" fill="none" stroke={mix("primary", 30)} strokeWidth="6" />
      <path d="M160 101 v26" stroke={BEAN_LIGHT} strokeWidth="2" strokeDasharray="3 5" />
      <path d="M50 30 C92 24 128 30 150 50" fill="none" stroke={mix("primary", 70)} strokeWidth="7" strokeLinecap="round" />
      <path d="M20 14 h46 l-8 58 H30Z" fill={mix("primary", 82)} />
      {[232, 250, 268].map((x, i) => (
        <path key={x} d={`M${x} ${138 - i * 6} c-10 -12 10 -18 0 -32 s8 -16 2 -26`} fill="none" stroke={mix("primary", 30)} strokeWidth="3" strokeLinecap="round" />
      ))}
      <ellipse cx="86" cy="168" rx="7" ry="5" fill={BEAN} />
      <ellipse cx="102" cy="178" rx="7" ry="5" transform="rotate(40 102 178)" fill={BEAN_LIGHT} />
    </>
  );
}

const SCENES = { harvest: Harvest, drying: Drying, roaster: Roaster, brewing: Brewing };

export type RoasteryScene = keyof typeof SCENES;

/** Decorative by itself: give the surrounding button or card the words. */
export function RoasteryArt({ scene, className }: { scene: RoasteryScene; className?: string }) {
  const Scene = SCENES[scene];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <Scene />
    </svg>
  );
}
