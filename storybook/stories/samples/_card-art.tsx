/* Drawn subjects of the research cards: a field seen closer and closer, a street as raw and labelled
 * frames, the four research areas and the energy curve of a small simulation. */

const mix = (color: string, amount: number, base = "var(--page-bg)") => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
const FIELD = [mix("var(--chart-1)", 58), mix("var(--chart-1)", 34), mix("var(--chart-5)", 56), mix("var(--chart-1)", 76), mix("var(--chart-5)", 30)];
const LEAF = mix("var(--chart-1)", 72);
const SPOT = "var(--chart-4)";

/** Level 0: the valley from above. 1: one field's rows. 2: one sick leaf, measured. */
export function FieldView({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label={["Vadi, kuş bakışı", "Tek tarladaki sıralar", "Lekeli yaprak"][level]} className="block size-full">
      <rect width="240" height="160" fill={mix("var(--chart-5)", 16)} />
      {level === 0 ? (
        <>
          {[[0, 0, 74, 62], [78, 0, 92, 46], [174, 0, 66, 74], [0, 66, 50, 94], [54, 66, 62, 50], [78, 50, 92, 12], [120, 66, 50, 94], [54, 120, 62, 40], [174, 78, 66, 82]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill={FIELD[i % 5]} />
          ))}
          <path d="M-4 30C60 40 80 108 150 104s60 30 96 34" stroke={mix("var(--chart-2)", 62)} strokeWidth="9" fill="none" />
          <rect x="118" y="64" width="54" height="34" fill="none" stroke="var(--primary)" strokeWidth="3" rx="4" />
        </>
      ) : level === 1 ? (
        <>
          {Array.from({ length: 7 }, (_, row) =>
            Array.from({ length: 11 }, (_, col) => {
              const sick = row > 1 && row < 5 && col > 5 && col < 9;
              return <circle key={`${row}-${col}`} cx={14 + col * 21.5} cy={16 + row * 21.5} r={7 + ((row * col) % 3)} fill={sick ? mix("var(--chart-5)", 74) : LEAF} />;
            }),
          )}
          <rect x="132" y="47" width="64" height="66" rx="6" fill="none" stroke="var(--primary)" strokeWidth="3" />
        </>
      ) : (
        <>
          <path d="M30 120C50 40 140 14 214 34 208 110 126 160 30 120Z" fill={LEAF} />
          <path d="M30 120C90 100 150 68 214 34M80 100 76 62M120 83l-2-42M160 62l2-28M86 98l44 22M128 78l46 14" stroke={mix("var(--chart-1)", 40)} strokeWidth="3" fill="none" strokeLinecap="round" />
          {[[112, 100, 11], [144, 66, 8], [98, 68, 6]].map(([x, y, r]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={r} fill={SPOT} />
              <circle cx={x} cy={y} r={r! + 6} fill="none" stroke="var(--primary)" strokeWidth="2" />
            </g>
          ))}
          <rect x="150" y="122" width="78" height="24" rx="12" fill="var(--overlay)" />
          <text x="189" y="138" fontSize="11" fontWeight="600" textAnchor="middle" fill="var(--text-strong)">3 leke · %7</text>
        </>
      )}
    </svg>
  );
}

const CARS = [
  { x: 24, y: 84, tone: 2, tag: "Araba" },
  { x: 106, y: 116, tone: 4, tag: "Araba" },
  { x: 164, y: 80, tone: 5, tag: "Kamyon", long: true },
];

/** One camera frame of a road; labelled, every vehicle gets its box and name. */
export function RoadFrame({ labelled }: { labelled: boolean }) {
  return (
    <svg viewBox="0 0 240 180" role="img" aria-label={labelled ? "Etiketlenmiş yol karesi" : "Ham yol karesi"} className="block size-full">
      <rect width="240" height="180" fill={mix("var(--chart-1)", 22)} />
      <rect y="66" width="240" height="80" fill={mix("var(--text-strong)", 42)} />
      <path d="M8 106h224" stroke="var(--page-bg)" strokeWidth="3" strokeDasharray="16 12" />
      {[18, 66, 136, 204].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 40 : 34} r={14 + (i % 2) * 4} fill={LEAF} />
      ))}
      {CARS.map((car) => (
        <g key={car.x} transform={`translate(${car.x} ${car.y})`}>
          <rect width={car.long ? 62 : 44} height="20" rx="7" fill={mix(`var(--chart-${car.tone})`, 82)} />
          <rect x={car.long ? 44 : 12} y="-7" width={car.long ? 16 : 22} height="12" rx="4" fill={mix(`var(--chart-${car.tone})`, 56)} />
          <circle cx="10" cy="20" r="5" fill={mix("var(--text-strong)", 90)} />
          <circle cx={car.long ? 50 : 34} cy="20" r="5" fill={mix("var(--text-strong)", 90)} />
          {labelled ? (
            <>
              <rect x="-5" y="-12" width={car.long ? 72 : 54} height="42" rx="4" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
              <rect x="-6" y="-28" width="50" height="16" rx="4" fill="var(--primary)" />
              <text x="19" y="-17" fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--on-primary)">{car.tag}</text>
            </>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export const AREAS = ["Görsel Veri", "Model", "Dünya", "Ses"] as const;
export type Area = (typeof AREAS)[number];

export function AreaArt({ area }: { area: Area }) {
  return (
    <svg viewBox="0 0 200 140" aria-hidden className="block size-full">
      {area === "Görsel Veri" ? (
        <>
          {Array.from({ length: 24 }, (_, i) => (
            <rect key={i} x={22 + (i % 6) * 27} y={16 + Math.floor(i / 6) * 28} width="22" height="23" rx="4" fill={mix("var(--primary)", [14, 30, 52, 76][(i * 7) % 4]!)} />
          ))}
          <rect x="72" y="41" width="56" height="57" rx="5" fill="none" stroke="var(--primary)" strokeWidth="3" />
        </>
      ) : area === "Model" ? (
        <>
          {[30, 100, 170].slice(0, 2).map((x, layer) =>
            [30, 70, 110].map((y) => [30, 70, 110].map((next) => <path key={`${x}-${y}-${next}`} d={`M${x} ${y}L${x + 70} ${next}`} stroke={mix("var(--primary)", layer ? 26 : 42)} strokeWidth="1.5" />)),
          )}
          {[30, 100, 170].map((x) => [30, 70, 110].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="11" fill={x === 170 && y === 70 ? "var(--primary)" : mix("var(--primary)", 36)} />))}
        </>
      ) : area === "Dünya" ? (
        <>
          <circle cx="100" cy="70" r="58" fill={mix("var(--primary)", 20)} />
          <path d="M42 70h116M100 12v116M52 40h96M52 100h96M100 12c-40 30-40 86 0 116M100 12c40 30 40 86 0 116" stroke={mix("var(--primary)", 48)} strokeWidth="1.5" fill="none" />
          {[[78, 52], [122, 44], [112, 94], [66, 88]].map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r="9" fill="var(--primary)" opacity="0.22" />
              <circle cx={x} cy={y} r="4" fill="var(--primary)" />
            </g>
          ))}
        </>
      ) : (
        Array.from({ length: 27 }, (_, i) => {
          const h = 8 + Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.23)) * 96;
          return <rect key={i} x={8 + i * 7} y={70 - h / 2} width="4" height={h} rx="2" fill={i > 8 && i < 18 ? "var(--primary)" : mix("var(--primary)", 34)} />;
        })
      )}
    </svg>
  );
}

/** Energy against angle; a stronger coupling deepens the well and moves it. */
export function EnergyCurve({ coupling }: { coupling: number }) {
  const at = (i: number) => {
    const x = i / 40;
    return 42 + Math.cos(x * Math.PI * 2 + coupling * 0.35) * (8 + coupling * 2.6) + Math.cos(x * Math.PI * 4) * 6;
  };
  const points = Array.from({ length: 41 }, (_, i) => at(i));
  const lowest = points.indexOf(Math.max(...points));
  return (
    <svg viewBox="0 0 240 90" role="img" aria-label="Enerji eğrisi, en düşük nokta işaretli" className="block w-full">
      <path d="M0 80h240" stroke="var(--line)" />
      <path d={points.map((y, i) => `${i ? "L" : "M"}${i * 6} ${y}`).join("")} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lowest * 6} cy={points[lowest]} r="9" fill="var(--primary)" opacity="0.2" />
      <circle cx={lowest * 6} cy={points[lowest]} r="4.5" fill="var(--primary)" />
    </svg>
  );
}
