/**
 * One small drawing per article, each showing what that article is about. At rest
 * it reads as a finished picture; hovering or focusing the article plays the
 * "after". Colours are token mixes, the tint follows the topic.
 */

export type CoverName = "empty-screen" | "offline" | "weekly-plan" | "support" | "tokens" | "search";

const TINT: Record<CoverName, number> = { "empty-screen": 3, offline: 2, "weekly-plan": 1, support: 5, tokens: 3, search: 2 };

const INK = "var(--text-strong)";
const PAPER = "var(--page-bg)";
const tone = (n: number, amount: number) => `color-mix(in oklab, var(--chart-${n}) ${amount}%, var(--page-bg))`;
const line = "color-mix(in oklab, var(--text-strong) 18%, var(--page-bg))";

function EmptyScreen({ n }: { n: number }) {
  return (
    <>
      <rect x="62" y="30" width="196" height="150" rx="14" fill={PAPER} />
      <path d="M62 58h196" stroke={line} />
      <circle cx="78" cy="44" r="4" fill={line} />
      <circle cx="92" cy="44" r="4" fill={line} />
      <rect x="86" y="74" width="148" height="44" rx="8" fill="none" stroke={line} strokeWidth="2" strokeDasharray="6 6" />
      <g className="cv-rise">
        <rect x="86" y="74" width="148" height="44" rx="8" fill={tone(n, 30)} />
        <rect x="100" y="86" width="74" height="7" rx="3.5" fill={INK} />
        <rect x="100" y="101" width="112" height="6" rx="3" fill={line} />
      </g>
      <rect className="cv-press" x="112" y="134" width="96" height="28" rx="8" fill="var(--primary)" />
      <path d="M154 148h12m-6-6v12" className="cv-press" stroke="var(--on-primary)" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Offline({ n }: { n: number }) {
  return (
    <>
      <path d="M180 158V92a60 60 0 0 1 120 0v66Z" fill={tone(n, 55)} />
      <path d="M198 158V98a42 42 0 0 1 84 0v60Z" fill="color-mix(in oklab, black 80%, var(--chart-2))" />
      <path d="M0 160h320" stroke={INK} strokeWidth="4" />
      <path d="M8 170h306" stroke={line} strokeWidth="4" strokeDasharray="4 14" />
      <clipPath id="cv-tunnel">
        <rect width="240" height="200" />
      </clipPath>
      <g clipPath="url(#cv-tunnel)">
      <g className="cv-drive">
        <rect x="40" y="112" width="132" height="44" rx="12" fill="var(--primary)" />
        <path d="M54 122h22v16H54zM84 122h22v16H84zM114 122h22v16h-22z" fill={PAPER} />
        <circle cx="66" cy="156" r="8" fill={INK} />
        <circle cx="146" cy="156" r="8" fill={INK} />
      </g>
      </g>
      <g className="cv-rise">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${52 + i * 10} ${62 - i * 16})`}>
            <rect width="72" height="34" rx="6" fill={PAPER} stroke={line} />
            <path d="M10 12h40M10 22h28" stroke={line} strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </>
  );
}

function WeeklyPlan({ n }: { n: number }) {
  return (
    <>
      {["cv-left", "cv-none", "cv-right"].map((move, i) => (
        <g key={move} className={move}>
          <rect x={30 + i * 90} y="28" width="80" height="54" rx="10" fill={PAPER} opacity={i === 1 ? 1 : 0.75} />
          <text x={70 + i * 90} y="64" textAnchor="middle" fontSize="24" fontWeight="600" fill={i === 1 ? INK : "var(--text-muted)"}>
            {[14, 9, 23][i]}
          </text>
        </g>
      ))}
      <rect x="30" y="94" width="260" height="78" rx="12" fill={PAPER} />
      {[0, 1, 2, 3, 4].map((d) => (
        <g key={d} transform={`translate(${42 + d * 49} 106)`}>
          <rect width="40" height="8" rx="4" fill={line} />
          <rect className="cv-grow" y="16" width="40" height={[34, 48, 22, 40, 16][d]} rx="6" fill={d === 1 ? "var(--primary)" : tone(n, 45)} />
        </g>
      ))}
    </>
  );
}

function Support({ n }: { n: number }) {
  const seats = [
    [160, 36],
    [232, 78],
    [216, 156],
    [104, 156],
    [88, 78],
  ];
  return (
    <>
      <ellipse cx="160" cy="106" rx="80" ry="62" fill="none" stroke={line} strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
      <rect x="126" y="86" width="68" height="42" rx="10" fill={PAPER} />
      <path d="M138 100h44M138 114h28" stroke={line} strokeWidth="5" strokeLinecap="round" />
      {seats.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="20" fill={tone([3, 2, 4, 1, 6][i], 55)} />
          <circle cy="-4" r="7" fill={PAPER} />
          <path d="M-11 13a11 9 0 0 1 22 0Z" fill={PAPER} />
        </g>
      ))}
      <g className="cv-turn" style={{ transformOrigin: "160px 36px" }}>
        <path d="M138 36a22 22 0 0 1 44 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <rect x="132" y="32" width="11" height="18" rx="5" fill={tone(n, 90)} />
        <rect x="177" y="32" width="11" height="18" rx="5" fill={tone(n, 90)} />
      </g>
    </>
  );
}

function Tokens({ n }: { n: number }) {
  const names = ["page", "surface", "primary"];
  return (
    <>
      {names.map((name, i) => (
        <g key={name} transform={`translate(34 ${30 + i * 50})`}>
          <rect width="252" height="40" rx="10" fill={PAPER} />
          <text x="16" y="25" fontSize="13" fontWeight="600" fill={INK} fontFamily="var(--font-mono, monospace)">
            {name}
          </text>
          <rect x="140" y="8" width="46" height="24" rx="6" fill={["#fff", "color-mix(in oklab, black 6%, white)", "var(--primary)"][i]} stroke={line} />
          <rect x="192" y="8" width="46" height="24" rx="6" fill={["color-mix(in oklab, black 92%, white)", "color-mix(in oklab, black 80%, white)", tone(n, 100)][i]} stroke={line} />
        </g>
      ))}
      <rect className="cv-pick" x="170" y="22" width="56" height="156" rx="10" fill="none" stroke={INK} strokeWidth="2.5" />
    </>
  );
}

function Search({ n }: { n: number }) {
  return (
    <>
      <rect x="40" y="34" width="240" height="44" rx="22" fill={PAPER} />
      <text x="68" y="64" fontSize="22" fontWeight="600" fill={INK}>
        istanbul
      </text>
      <rect x="40" y="96" width="240" height="70" rx="12" fill={PAPER} />
      <rect x="52" y="108" width="216" height="46" rx="8" fill={tone(n, 28)} />
      <text x="68" y="139" fontSize="24" fontWeight="600" fill={INK}>
        <tspan fill="var(--primary-ink)">İ</tspan>stanbul
      </text>
      <g className="cv-seek">
        <circle cx="238" cy="132" r="16" fill="none" stroke={INK} strokeWidth="5" />
        <path d="m250 144 16 16" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      </g>
    </>
  );
}

const DRAWINGS: Record<CoverName, (p: { n: number }) => React.ReactNode> = { "empty-screen": EmptyScreen, offline: Offline, "weekly-plan": WeeklyPlan, support: Support, tokens: Tokens, search: Search };

export function Cover({ name, className }: { name: CoverName; className?: string }) {
  const Drawing = DRAWINGS[name];
  const n = TINT[name];
  return (
    <div data-cover aria-hidden className={`overflow-hidden rounded-xl ${className ?? ""}`} style={{ background: tone(n, 20) }}>
      <style href="blog-covers" precedence="default">{`
        .cv :is(.cv-rise,.cv-press,.cv-drive,.cv-left,.cv-right,.cv-grow,.cv-turn,.cv-pick,.cv-seek) { transition: transform 600ms var(--ease-brand), opacity 400ms; }
        .cv-rise { opacity: 0; transform: translateY(14px); }
        .cv-grow { transform-box: fill-box; transform-origin: top; }
        .blog-card:is(:hover, :focus-within) .cv-rise { opacity: 1; transform: none; }
        .blog-card:is(:hover, :focus-within) .cv-press { transform: translateY(3px); }
        .blog-card:is(:hover, :focus-within) .cv-drive { transform: translateX(112px); }
        .blog-card:is(:hover, :focus-within) .cv-left { transform: translateX(90px); opacity: 0; }
        .blog-card:is(:hover, :focus-within) .cv-right { transform: translateX(-90px); opacity: 0; }
        .blog-card:is(:hover, :focus-within) .cv-grow { transform: scaleY(0.6); }
        .blog-card:is(:hover, :focus-within) .cv-turn { transform: translate(72px, 42px); }
        .blog-card:is(:hover, :focus-within) .cv-pick { transform: translateX(52px); }
        .blog-card:is(:hover, :focus-within) .cv-seek { transform: translate(-156px, -6px); }
        @media (prefers-reduced-motion: reduce) { .cv * { transition: none !important; } }
      `}</style>
      <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" className="cv block h-full w-full">
        <Drawing n={n} />
      </svg>
    </div>
  );
}
