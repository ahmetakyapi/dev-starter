/*
 * Each customer's own world, before and after: a motorcycle workshop, an agency
 * wall, a shop that sells by video and a lighting maker. Token mixes only, so
 * the drawings follow the palette and both themes.
 */

export type World = "moto" | "agency" | "video" | "lamps";

const mix = (color: string, amount: number, base = "var(--page-bg)") => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
const INK = mix("var(--text-strong)", 82);
const SOFT = mix("var(--text-strong)", 22);
const PAPER = "var(--overlay)";
const LINE = "var(--line-strong)";

function Note({ x, y, turn = 0, color }: { x: number; y: number; turn?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect width="50" height="30" rx="6" fill={PAPER} stroke={LINE} />
      <circle cx="10" cy="10" r="4" fill={color} />
      <path d="M18 10h24M8 21h34" stroke={SOFT} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 128)`}>
      <circle r="27" fill={INK} />
      <circle r="17" fill={mix("var(--text-strong)", 12)} />
      <path d="M-17 0h34M0-17v34M-12-12l24 24M12-12l-24 24" stroke={SOFT} strokeWidth="1.5" />
      <circle r="5" fill={INK} />
    </g>
  );
}

function Moto({ after }: { after: boolean }) {
  return (
    <>
      <rect y="156" width="320" height="24" fill={mix("var(--text-strong)", 10)} />
      {after ? (
        <g transform="translate(214 18)">
          <rect width="90" height="84" rx="8" fill={PAPER} stroke={LINE} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(10 ${12 + i * 17})`}>
              <circle cx="5" cy="5" r="5" fill="var(--success)" />
              <path d="M16 5h50" stroke={SOFT} strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : (
        <>
          <Note x={14} y={16} turn={-9} color="var(--chart-4)" />
          <Note x={90} y={8} turn={7} color="var(--chart-2)" />
          <Note x={190} y={22} turn={-5} color="var(--chart-5)" />
          <Note x={252} y={58} turn={10} color="var(--chart-4)" />
          <Note x={18} y={66} turn={6} color="var(--chart-1)" />
        </>
      )}
      <rect x="70" y="155" width="180" height="8" rx="3" fill={SOFT} />
      <Wheel x={100} />
      <Wheel x={216} />
      <path d="M100 128 128 96h26l16 34h-38zM216 128 190 78" stroke={INK} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <path d="M112 100q10-20 40-16l14 6 22-10q12 6 8 18l-26 12-24 2-10-8z" fill="var(--chart-4)" />
      <rect x="112" y="84" width="34" height="11" rx="5.5" fill={INK} />
      <path d="m180 72 18-4" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="200" cy="88" r="8" fill="var(--chart-5)" />
      <rect x="136" y="112" width="32" height="24" rx="8" fill={mix("var(--text-strong)", 45)} />
    </>
  );
}

function Agency({ after }: { after: boolean }) {
  const tones = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <rect y="150" width="320" height="30" fill={mix("var(--chart-5)", 28)} />
      {after ? (
        <g transform="translate(46 18)">
          <rect width="228" height="124" rx="10" fill={PAPER} stroke={LINE} />
          {["Pzt", "Sal", "Çar", "Per", "Cum"].map((day, c) => (
            <g key={day} transform={`translate(${12 + c * 42} 0)`}>
              <text x="18" y="18" fontSize="10" textAnchor="middle" fill="var(--text-muted)">{day}</text>
              {[0, 1, 2].map((r) => (
                <rect key={r} y={28 + r * 30} width="36" height="24" rx="5" fill={mix(`var(--chart-${tones[(c + r * 2) % 6]})`, 62)} />
              ))}
            </g>
          ))}
        </g>
      ) : (
        <>
          {[[30, 24, -12], [96, 56, 9], [60, 98, -4], [150, 20, 6], [176, 90, -10], [236, 40, 13], [228, 106, 3], [118, 116, 14]].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect width="52" height="36" rx="3" fill={mix(`var(--chart-${tones[i % 6]})`, 48)} />
              <path d="M8 11h32M8 19h24M8 27h28" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
            </g>
          ))}
        </>
      )}
    </>
  );
}

function Parcel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="42" height="34" rx="4" fill={mix("var(--chart-5)", 70)} />
      <path d="M17 0h8v13h-8z" fill={mix("var(--chart-5)", 34)} />
    </g>
  );
}

function Video({ after }: { after: boolean }) {
  return (
    <>
      <rect y="152" width="320" height="28" fill={mix("var(--text-strong)", 8)} />
      <g transform="translate(58 16)">
        <rect width="80" height="146" rx="14" fill={INK} />
        <rect x="5" y="5" width="70" height="136" rx="10" fill={mix("var(--chart-2)", 30)} />
        <path d="M14 92q6-4 12-24l16 6q8 14 24 16 6 4 2 12H14z" fill="var(--chart-4)" />
        <path d="M14 102h54v6H14z" fill={PAPER} />
        {after ? <rect x="12" y="116" width="56" height="18" rx="9" fill="var(--primary)" /> : null}
        {after ? <text x="40" y="129" fontSize="9" fontWeight="700" textAnchor="middle" fill="var(--on-primary)">Sepete Ekle</text> : null}
        <path d="M33 32v22l19-11z" fill={PAPER} />
      </g>
      {after ? (
        <>
          <path d="M148 134h34m-8-7 9 7-9 7" stroke="var(--primary)" strokeWidth="4" fill="none" strokeLinecap="round" />
          {[[194, 118], [238, 118], [194, 82], [238, 82], [216, 46]].map(([x, y]) => (
            <Parcel key={`${x}-${y}`} x={x!} y={y!} />
          ))}
        </>
      ) : (
        <>
          <Parcel x={214} y={118} />
          <text x="196" y="88" fontSize="44" fontWeight="700" fill="var(--text-muted)">?</text>
        </>
      )}
    </>
  );
}

function Lamps({ after }: { after: boolean }) {
  return (
    <>
      <rect y="152" width="320" height="28" fill={mix("var(--text-strong)", 14)} />
      {[44, 102, 160, 218, 276].map((x, i) => {
        const lit = after || i === 2;
        const drop = 40 + ((i * 29) % 46);
        return (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d={`M0 0v${drop}`} stroke={INK} strokeWidth="2" />
            {lit ? <path d={`M-18 ${drop + 24}-34 152h68L18 ${drop + 24}z`} fill="var(--chart-5)" opacity="0.2" /> : null}
            <path d={`M-22 ${drop + 24}Q-20 ${drop} 0 ${drop}T22 ${drop + 24}z`} fill={lit ? mix(`var(--chart-${[4, 2, 1, 6, 3][i]})`, 80) : SOFT} />
            <ellipse cy={drop + 25} rx="11" ry="6" fill={lit ? mix("var(--chart-5)", 70, "var(--on-brand)") : mix("var(--text-strong)", 38)} />
          </g>
        );
      })}
    </>
  );
}

const SCENE = { moto: Moto, agency: Agency, video: Video, lamps: Lamps };
const BACKDROP: Record<World, string> = {
  moto: mix("var(--chart-2)", 14),
  agency: mix("var(--chart-3)", 12),
  video: mix("var(--chart-1)", 14),
  lamps: mix("var(--chart-ink)", 10),
};

export function WorldScene({ world, after, label }: { world: World; after: boolean; label: string }) {
  const Scene = SCENE[world];
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={label} preserveAspectRatio="xMidYMax slice" className="block size-full">
      <rect width="320" height="180" fill={BACKDROP[world]} />
      <Scene after={after} />
    </svg>
  );
}
