/* The strait, drawn: two shores and the ferry. Every tone is a mix of tokens, so both themes and all palettes follow. */

const mix = (a: string, pct: number, b = "var(--page-bg)") => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

const WALL = mix("var(--accent-warm)", 16);
const SHADE = mix("var(--accent-warm)", 34);
const ROOF = mix("var(--danger)", 46, "var(--accent-warm)");
const STONE = mix("var(--text-strong)", 30);
const STONE_DARK = mix("var(--text-strong)", 46);
const GLASS = mix("var(--accent-warm)", 80);
const DOME = mix("var(--primary)", 72);

function House({ x, y, w, h, roof = true }: { x: number; y: number; w: number; h: number; roof?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} style={{ fill: WALL }} />
      <rect x={x + w * 0.68} y={y} width={w * 0.32} height={h} style={{ fill: SHADE }} />
      {roof ? <path d={`M${x - 3} ${y}L${x + w / 2} ${y - 16}L${x + w + 3} ${y}Z`} style={{ fill: ROOF }} /> : <rect x={x - 2} y={y - 5} width={w + 4} height="5" style={{ fill: SHADE }} />}
      {[0.2, 0.55].map((f) => (
        <rect key={f} x={x + w * f} y={y + 10} width="7" height="10" rx="1" style={{ fill: GLASS }} />
      ))}
    </g>
  );
}

const Quay = () => (
  <g>
    <rect x="0" y="128" width="190" height="42" style={{ fill: STONE }} />
    <rect x="0" y="128" width="190" height="6" style={{ fill: mix("var(--text-strong)", 18) }} />
    {[20, 62, 104, 146].map((x) => (
      <rect key={x} x={x} y="145" width="26" height="4" rx="2" style={{ fill: STONE_DARK }} />
    ))}
    {[60, 120, 172].map((x) => (
      <rect key={x} x={x} y="119" width="8" height="10" rx="2" style={{ fill: STONE_DARK }} />
    ))}
  </g>
);

/** İzmir: waterfront houses and the clock tower. */
export function HomeShore({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 190 170" preserveAspectRatio="xMinYMax meet" className={className}>
      <House x={6} y={84} w={36} h={44} />
      <House x={46} y={96} w={30} h={32} roof={false} />
      <g>
        <rect x="92" y="46" width="26" height="82" style={{ fill: WALL }} />
        <rect x="110" y="46" width="8" height="82" style={{ fill: SHADE }} />
        <rect x="87" y="112" width="36" height="16" style={{ fill: SHADE }} />
        <path d="M89 46Q105 6 121 46Z" style={{ fill: ROOF }} />
        <line x1="105" y1="26" x2="105" y2="10" strokeWidth="2" style={{ stroke: STONE_DARK }} />
        <circle cx="105" cy="60" r="9" style={{ fill: "var(--page-bg)", stroke: STONE_DARK }} strokeWidth="2" />
        <path d="M105 54V60L110 63" fill="none" strokeWidth="1.6" style={{ stroke: "var(--text-strong)" }} />
        <path d="M100 100V88Q105 80 110 88V100Z" style={{ fill: GLASS }} />
      </g>
      <House x={130} y={92} w={34} h={36} />
      <Quay />
    </svg>
  );
}

/** Midilli: a hill of white houses, a blue dome and two cypresses. */
export function AwayShore({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 190 170" preserveAspectRatio="xMaxYMax meet" className={className}>
      <path d="M20 128Q95 40 190 60V128Z" style={{ fill: mix("var(--success)", 30) }} />
      <g>
        <rect x="104" y="58" width="38" height="34" style={{ fill: WALL }} />
        <path d="M104 58Q123 26 142 58Z" style={{ fill: DOME }} />
        <path d="M123 43V31M118.5 35.5H127.5" strokeWidth="2" style={{ stroke: STONE_DARK }} />
        <path d="M117 92V78Q123 70 129 78V92Z" style={{ fill: DOME }} />
      </g>
      {[58, 68].map((x, i) => (
        <path key={x} d={`M${x} 110C${x - 9} 100 ${x - 4} ${74 + i * 8} ${x} ${66 + i * 10}C${x + 4} ${74 + i * 8} ${x + 9} 100 ${x} 110Z`} style={{ fill: mix("var(--success)", 62) }} />
      ))}
      <House x={34} y={102} w={32} h={26} roof={false} />
      <House x={76} y={92} w={32} h={36} />
      <House x={120} y={90} w={30} h={38} roof={false} />
      <House x={154} y={84} w={32} h={44} />
      <Quay />
    </svg>
  );
}

/** The ferry carries the transfer: one strongbox on the deck for each step of the amount. */
export function Ferry({ crates }: { crates: number }) {
  return (
    <svg aria-hidden viewBox="0 0 200 112" className="block w-full overflow-visible">
      <path d="M6 70H194L172 100Q168 105 160 105H34Q26 105 23 99Z" style={{ fill: "var(--primary)" }} />
      <path d="M14 85H184L176 96H20Z" style={{ fill: mix("var(--primary)", 78, "var(--text-strong)") }} />
      <rect x="6" y="66" width="188" height="6" rx="3" style={{ fill: mix("var(--text-strong)", 62) }} />
      <rect x="38" y="42" width="78" height="24" rx="4" style={{ fill: WALL }} />
      <rect x="52" y="24" width="48" height="20" rx="4" style={{ fill: mix("var(--accent-warm)", 8) }} />
      {[46, 62, 78, 94].map((x) => (
        <circle key={x} cx={x + 3} cy="54" r="4.5" style={{ fill: DOME }} />
      ))}
      {[58, 72, 86].map((x) => (
        <rect key={x} x={x} y="29" width="9" height="9" rx="2" style={{ fill: DOME }} />
      ))}
      <path d="M66 24L69 6H83L86 24Z" style={{ fill: ROOF }} />
      <rect x="68" y="6" width="16" height="5" style={{ fill: mix("var(--text-strong)", 62) }} />
      {[
        [126, 46],
        [154, 46],
        [140, 26],
      ]
        .slice(0, crates)
        .map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="26" height="20" rx="3" style={{ fill: "var(--accent-warm)" }} />
            <rect x={x} y={y! + 6} width="26" height="3" style={{ fill: mix("var(--accent-warm)", 60, "var(--text-strong)") }} />
            <circle cx={x! + 13} cy={y! + 13} r="4" style={{ fill: mix("var(--accent-warm)", 30) }} />
          </g>
        ))}
      <path d="M6 66V46M6 46H24L20 52L24 58H6" strokeWidth="2" style={{ stroke: mix("var(--text-strong)", 62), fill: "var(--primary-soft)" }} />
      <path d="M-4 108Q20 100 44 108T92 108T140 108T204 108" fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: mix("var(--page-bg)", 70, "transparent") }} />
    </svg>
  );
}
