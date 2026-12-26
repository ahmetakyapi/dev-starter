// token-ok-file: illustrations; every colour is a token or a color-mix of tokens (`.field` variables).
import { MapPin, Phone, Wrench } from "lucide-react";
import type { FieldScene, StageScene } from "@/lib/content";

/*
 * The drawn scenes of scroll-stage (field service): the broken boiler on the wall, the route with
 * the van, and the fallback row list for copy without a drawing. Light comes from the left: every
 * object has a face, a shaded side and a soft shadow.
 */

const STYLE = `
/* Appliances and the van are white objects in both themes, so the scene owns these two colours. */
.field { --f-white: oklch(0.99 0 0); --f-dark: oklch(0.3 0.02 250);
  --f-face: color-mix(in oklab, var(--f-white) 88%, var(--surface)); --f-side: color-mix(in oklab, var(--f-dark) 14%, var(--f-face));
  --f-edge: color-mix(in oklab, var(--f-dark) 30%, var(--f-face));
  --f-wall: color-mix(in oklab, var(--primary) 9%, var(--surface)); --f-tile: color-mix(in oklab, var(--primary) 18%, var(--surface));
  --f-floor: color-mix(in oklab, var(--text-strong) 16%, var(--surface)); --f-land: color-mix(in oklab, var(--warning) 9%, var(--surface));
  --f-road: var(--overlay); --f-water: color-mix(in oklab, var(--primary) 34%, var(--surface)); --f-green: color-mix(in oklab, var(--success) 30%, var(--surface));
  --f-tree: color-mix(in oklab, var(--success) 58%, var(--surface)); --f-roof: color-mix(in oklab, var(--text-strong) 11%, var(--overlay));
  --f-roof-2: color-mix(in oklab, var(--danger) 18%, var(--overlay)); --f-roof-3: color-mix(in oklab, var(--primary) 20%, var(--overlay)); }
.field-led { animation: field-blink 1.6s var(--ease-loop) 5 both; }
.field-drop { animation: field-drip 1.8s var(--ease-loop) 4 both; }
@keyframes field-blink { 50% { opacity: 0.25; } }
@keyframes field-drip { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { transform: translateY(46px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .field-led, .field-drop { animation: none; } }
`;

function Scene({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 500 450" preserveAspectRatio="xMidYMid slice" className="field absolute inset-0 size-full">
      <style href="field-scenes" precedence="default">
        {STYLE}
      </style>
      {children}
    </svg>
  );
}

const PIPES = [
  { x: 205, fill: "var(--warning)", end: 400 },
  { x: 235, fill: "var(--primary)", end: 400 },
  { x: 265, fill: "var(--danger)", end: 400 },
  { x: 295, fill: "var(--f-edge)", end: 400 },
];

function Card({ icon, title, meta, note }: { icon: React.ReactNode; title: string; meta: string; note: string }) {
  return (
    <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-overlay p-3 shadow-floating sm:right-auto sm:max-w-sm sm:pr-6">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-wash text-primary-ink [&_svg]:size-5">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-strong">{title}</p>
        <p className="text-small text-body">{meta}</p>
        <p className="text-small text-muted tabular-nums">{note}</p>
      </div>
    </div>
  );
}

export function FaultScene({ data }: { data: FieldScene["fault"] }) {
  return (
    <>
      <Scene label={data.alt}>
        <rect width="500" height="450" fill="var(--f-wall)" />
        {/* Tiles behind the boiler. */}
        <g stroke="var(--f-tile)" strokeWidth="2" fill="none">
          {[40, 100, 160, 220, 280, 340].map((y) => (
            <path key={y} d={`M0 ${y}H500`} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${i * 62 + 14} 0V340`} />
          ))}
        </g>
        <rect y="392" width="500" height="58" fill="var(--f-floor)" />
        <rect y="392" width="500" height="8" fill="var(--f-edge)" />
        {PIPES.map((pipe) => (
          <g key={pipe.x}>
            <rect x={pipe.x - 6} y="270" width="12" height={pipe.end - 270} fill={pipe.fill} />
            <rect x={pipe.x + 1} y="270" width="5" height={pipe.end - 270} fill="var(--f-dark)" opacity="0.22" />
            <rect x={pipe.x - 9} y="296" width="18" height="8" rx="2" fill="var(--f-edge)" />
            <rect x={pipe.x - 12} y="326" width="24" height="10" rx="5" fill="var(--f-dark)" />
          </g>
        ))}
        {/* The boiler: face, shaded right side, hood and control panel. */}
        <rect x="190" y="48" width="160" height="236" rx="12" fill="var(--f-dark)" opacity="0.1" transform="translate(14 10)" />
        <rect x="170" y="40" width="160" height="236" rx="12" fill="var(--f-face)" stroke="var(--f-edge)" />
        <path d="M306 41h12a12 12 0 0112 12v210a12 12 0 01-12 12h-12z" fill="var(--f-side)" />
        <rect x="200" y="20" width="60" height="22" rx="4" fill="var(--f-edge)" />
        <path d="M186 72h104M186 84h104M186 96h104" stroke="var(--f-side)" strokeWidth="5" strokeLinecap="round" />
        <rect x="184" y="176" width="112" height="84" rx="10" fill="var(--f-side)" />
        <rect x="196" y="186" width="62" height="38" rx="5" fill="var(--f-dark)" />
        <text x="227" y="212" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--danger)" className="field-led" style={{ filter: "brightness(1.5)" }}>
          E1
        </text>
        <circle cx="276" cy="196" r="6" fill="var(--danger)" className="field-led" />
        <circle cx="212" cy="243" r="10" fill="var(--f-face)" stroke="var(--f-edge)" strokeWidth="3" />
        <circle cx="250" cy="243" r="10" fill="var(--f-face)" stroke="var(--f-edge)" strokeWidth="3" />
        <path d="M212 243v-8M250 243l6-6" stroke="var(--f-dark)" strokeWidth="2.5" />
        {/* A leaking joint. */}
        <g className="field-drop" style={{ transformBox: "fill-box" }}>
          <path d="M235 345c4 7 7 10 7 14a7 7 0 01-14 0c0-4 3-7 7-14z" fill="var(--primary)" />
        </g>
        <ellipse cx="235" cy="398" rx="34" ry="6" fill="var(--f-water)" />
        {/* The cold radiator. */}
        <rect x="382" y="240" width="96" height="116" rx="6" fill="var(--f-dark)" opacity="0.08" transform="translate(10 8)" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={380 + i * 16} y="236" width="13" height="120" rx="6" fill="var(--f-face)" stroke="var(--f-edge)" />
            <rect x={388 + i * 16} y="240" width="4" height="112" rx="2" fill="var(--f-side)" />
          </g>
        ))}
        <path d="M380 342h-20v50" stroke="var(--f-edge)" strokeWidth="7" fill="none" />
        <g stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" opacity="0.8">
          <path d="M430 188v36M412 206h36M417 193l26 26M443 193l-26 26" />
        </g>
        {/* Toolbox on the floor, under the radiator. */}
        <path d="M416 376v-6a12 12 0 0112-12h14a12 12 0 0112 12v6" stroke="var(--f-dark)" strokeWidth="6" fill="none" />
        <rect x="394" y="374" width="82" height="42" rx="6" fill="var(--primary)" />
        <rect x="394" y="374" width="82" height="13" rx="6" fill="var(--f-dark)" opacity="0.28" />
        <rect x="427" y="383" width="16" height="10" rx="2" fill="var(--f-face)" />
      </Scene>
      <Card icon={<Phone />} title={data.title} meta={data.address} note={`${data.code} · ${data.channel}`} />
    </>
  );
}

/* The road corners the van follows: depot, up the avenue, along the cross street to the first stop. */
const ROUTE = [
  [56, 370],
  [56, 262],
  [186, 262],
  [186, 150],
] as const;
const LATER = "M186 150H326V262H436V82";
const STOPS = [
  [186, 150],
  [326, 262],
  [436, 82],
] as const;

const BLOCKS = [
  [86, 22, 74, 98], [214, 22, 84, 92], [354, 18, 54, 40], [354, 68, 54, 64], [86, 180, 70, 54], [214, 176, 40, 58], [262, 176, 36, 58],
  [354, 176, 54, 58], [214, 292, 84, 56], [354, 292, 54, 60], [86, 292, 72, 100], [466, 176, 34, 58], [466, 292, 34, 96], [18, 176, 14, 58],
] as const;
const ROOFS = ["var(--f-roof)", "var(--f-roof-2)", "var(--f-roof-3)", "var(--f-roof)"];

const heading = (from: readonly [number, number], to: readonly [number, number]) => (from[0] === to[0] ? (to[1] < from[1] ? -90 : 90) : to[0] > from[0] ? 0 : 180);

/** The van's drive as CSS keyframes: one per leg end, plus a turn in place at each corner. */
function driveFrames(route: readonly (readonly [number, number])[]) {
  const reach = route.map((_, i) => route.slice(1, i + 1).reduce((sum, [x, y], leg) => sum + Math.abs(x - route[leg]![0]) + Math.abs(y - route[leg]![1]), 0));
  const total = reach[reach.length - 1]!;
  return route
    .map(([x, y], i) => {
      const inbound = i > 0 ? heading(route[i - 1]!, route[i]!) : null;
      const outbound = i < route.length - 1 ? heading(route[i]!, route[i + 1]!) : inbound!;
      const at = (reach[i]! / total) * 100;
      const t = (angle: number) => `transform: translate(${x}px, ${y}px) rotate(${angle}deg);`;
      return inbound !== null && inbound !== outbound ? `${Math.max(0, at - 1)}% { ${t(inbound)} } ${Math.min(100, at + 3)}% { ${t(outbound)} }` : `${at}% { ${t(outbound)} }`;
    })
    .join(" ");
}
const DRIVE = driveFrames(ROUTE);

export function RouteScene({ data }: { data: FieldScene["route"] }) {
  const [endX, endY] = ROUTE[ROUTE.length - 1]!;
  return (
    <>
      <Scene label={data.alt}>
        <style>{`@keyframes field-drive { ${DRIVE} }
.field-van { transform: translate(${endX}px, ${endY + 30}px) rotate(-90deg); }
@media (prefers-reduced-motion: no-preference) { [data-on] .field-van { animation: field-drive 2.6s var(--ease-move) 0.3s both; } [data-on] .field-van { animation-fill-mode: both; } }`}</style>
        <rect width="500" height="450" fill="var(--f-land)" />
        {/* River and park. */}
        <path d="M-10 412C90 384 170 448 270 420S430 372 510 398V450H-10z" fill="var(--f-water)" />
        <rect x="214" y="24" width="84" height="90" rx="8" fill="var(--f-green)" />
        {[[234, 48], [262, 40], [282, 70], [246, 84], [270, 94], [228, 74]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <ellipse cx={x! + 5} cy={y! + 6} rx="12" ry="11" fill="var(--f-dark)" opacity="0.12" />
            <circle cx={x} cy={y} r="11" fill="var(--f-tree)" />
          </g>
        ))}
        <g stroke="var(--f-road)" strokeWidth="26" fill="none">
          <path d="M-10 150H510M-10 262H510M56 -10V450M186 -10V450M326 -10V450M436 -10V450" />
        </g>
        {BLOCKS.filter(([x, y]) => !(x === 214 && y === 22)).map(([x, y, w, h], i) => (
          <g key={`${x}-${y}`}>
            <rect x={x + 6} y={y + 6} width={w} height={Math.min(h, 90)} rx="4" fill="var(--f-dark)" opacity="0.12" />
            <rect x={x} y={y} width={w} height={Math.min(h, 90)} rx="4" fill={ROOFS[i % ROOFS.length]} stroke="var(--f-edge)" strokeOpacity="0.5" />
            {w > 30 && h > 40 ? <rect x={x + w * 0.2} y={y + Math.min(h, 90) * 0.22} width={w * 0.28} height="10" rx="2" fill="var(--f-edge)" opacity="0.55" /> : null}
          </g>
        ))}
        <path d={LATER} stroke="var(--text-strong)" strokeOpacity="0.45" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" fill="none" />
        <path d="M56 370V262H186V150" stroke="var(--primary)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <circle cx="56" cy="370" r="8" fill="var(--overlay)" stroke="var(--primary)" strokeWidth="4" />
        {STOPS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0C-4-10-17-16-17-30a17 17 0 1134 0C17-16 4-10 0 0z" fill={i === 0 ? "var(--primary)" : "var(--text-strong)"} />
            <circle cy="-30" r="9" fill="var(--overlay)" />
            <text y="-26" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-strong)">
              {i + 1}
            </text>
            <g transform={`translate(${i === 2 ? -138 : 20} -50)`}>
              <rect width="118" height="46" rx="10" fill="var(--overlay)" />
              <text x="10" y="21" fontSize="17" fontWeight="700" fill="var(--text-strong)">
                {data.stops[i]?.time}
              </text>
              <text x="10" y="38" fontSize="14" fill="var(--text-body)">
                {data.stops[i]?.label}
              </text>
            </g>
          </g>
        ))}
        {/* The van, seen from above; it stops just short of the first pin. */}
        <g className="field-van">
          <rect x="-19" y="-9" width="40" height="24" rx="6" fill="var(--f-dark)" opacity="0.22" />
          <rect x="-22" y="-12" width="42" height="24" rx="6" fill="var(--f-face)" stroke="var(--f-dark)" strokeWidth="2" />
          <rect x="7" y="-9" width="8" height="18" rx="2" fill="var(--f-dark)" />
          <rect x="-17" y="-8" width="20" height="16" rx="3" fill="var(--primary)" />
        </g>
      </Scene>
      <Card icon={<Wrench />} title={data.part} meta={data.driver} note={data.eta} />
    </>
  );
}

export function RowsScene({ scene }: { scene: StageScene }) {
  return (
    <div className="absolute inset-0 flex flex-col p-3">
      <p className="flex items-center gap-2 px-3 pt-1 pb-3 text-base font-semibold text-strong">
        <MapPin aria-hidden className="size-4 text-primary-ink" />
        {scene.title}
      </p>
      <ul className="flex flex-1 flex-col divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {scene.rows.map((row) => (
          <li key={row.label} className="flex min-h-14 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 py-2.5">
            <span className="text-base font-medium text-strong">{row.label}</span>
            <span className="text-small text-muted tabular-nums">{row.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
