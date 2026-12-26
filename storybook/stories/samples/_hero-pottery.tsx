/* The pieces of the workshop, thrown in SVG: bare clay at the foot, the chosen glaze dripping over it. */

const mix = (a: string, pct: number, b = "var(--page-bg)") => `color-mix(in oklab, ${a} ${pct}%, ${b})`;
const CLAY = mix("var(--accent-warm)", 46);
const CLAY_DARK = mix("var(--accent-warm)", 62, "var(--text-strong)");

export type PieceId = "mug" | "bowl" | "vase";

const BODY: Record<PieceId, { body: string; drip: string; mouth: [cy: number, rx: number]; shade: string; handle?: string }> = {
  mug: {
    body: "M62 74H170V188Q170 214 144 214H88Q62 214 62 188Z",
    drip: "M50 60H184V168Q176 180 168 172Q162 166 156 180Q150 198 142 182Q136 170 126 174Q116 178 112 190Q106 202 100 186Q96 172 86 176Q74 182 68 170Q62 164 50 172Z",
    mouth: [74, 54],
    shade: "M142 74H170V188Q170 214 144 214H134Q146 200 146 176Z",
    handle: "M168 100Q208 98 206 134Q204 168 168 174",
  },
  bowl: {
    body: "M34 112H206Q200 190 152 206H88Q40 190 34 112Z",
    drip: "M24 100H216V152Q204 166 192 156Q182 150 176 170Q168 186 160 166Q152 154 138 164Q126 172 118 184Q108 194 102 172Q96 158 80 164Q68 174 60 160Q52 150 24 156Z",
    mouth: [112, 86],
    shade: "M172 112H206Q200 190 152 206H134Q172 180 172 112Z",
  },
  vase: {
    body: "M98 40H142Q134 70 150 88Q182 116 178 154Q174 200 146 214H94Q66 200 62 154Q58 116 90 88Q106 70 98 40Z",
    drip: "M50 24H190V152Q178 168 168 154Q160 144 154 164Q146 184 138 160Q130 148 120 158Q112 164 108 180Q100 194 94 170Q88 154 78 160Q68 166 50 154Z",
    mouth: [40, 22],
    shade: "M144 84Q182 116 178 154Q174 200 146 214H130Q160 190 160 150Q162 112 134 84Z",
  },
};

export function Piece({ id, glaze, clip }: { id: PieceId; glaze: string; clip: string }) {
  const p = BODY[id];
  const [cy, rx] = p.mouth;
  return (
    <svg aria-hidden viewBox="20 24 200 200" className="block size-full">
      <clipPath id={clip}>
        <path d={p.body} />
      </clipPath>
      <ellipse cx="124" cy="215" rx="88" ry="9" style={{ fill: mix("var(--text-strong)", 14, "transparent") }} />
      {p.handle ? (
        <>
          <path d={p.handle} fill="none" strokeWidth="18" strokeLinecap="round" className="transition-[stroke] duration-500" style={{ stroke: mix(glaze, 80, "var(--text-strong)") }} />
          <path d={p.handle} fill="none" strokeWidth="5" strokeLinecap="round" style={{ stroke: mix("var(--page-bg)", 30, "transparent") }} />
        </>
      ) : null}
      <path d={p.body} style={{ fill: CLAY }} />
      <g clipPath={`url(#${clip})`}>
        <path d={p.drip} className="transition-[fill] duration-500 motion-reduce:transition-none" style={{ fill: glaze }} />
        {Array.from({ length: 70 }, (_, i) => (
          // Seeded speckle, the iron in the clay showing through.
          <circle key={i} cx={36 + ((i * 47) % 170)} cy={44 + ((i * 71) % 168)} r={i % 5 === 0 ? 1.7 : 0.9} style={{ fill: mix("var(--text-strong)", 36, "transparent") }} />
        ))}
        <path d={p.shade} style={{ fill: mix("var(--text-strong)", 16, "transparent") }} />
        <path d={`M20 205H220V232H20Z`} style={{ fill: mix(CLAY_DARK, 45, "transparent") }} />
      </g>
      <path d={id === "vase" ? "M92 122Q76 146 82 178" : id === "bowl" ? "M52 128Q58 160 76 176" : "M76 94V160"} fill="none" strokeWidth="8" strokeLinecap="round" style={{ stroke: mix("var(--page-bg)", 55, "transparent") }} />
      <ellipse cx={id === "bowl" ? 120 : id === "vase" ? 120 : 116} cy={cy} rx={rx} ry={rx * 0.16 + 3} className="transition-[fill] duration-500" style={{ fill: mix(glaze, 66, "var(--text-strong)"), stroke: mix(glaze, 45) }} strokeWidth="4" />
    </svg>
  );
}

/** A torn sheet: a closed outline with a seeded ragged edge, in a 0 0 100 100 box. */
function torn(seed: number, inset: number) {
  const jag = (i: number) => ((((i + seed) * 37) % 11) / 11) * 1.4;
  const lo = inset;
  const hi = 100 - inset;
  const step = (hi - lo) / 24;
  const side = (f: (t: number, j: number) => [number, number], offset: number) =>
    Array.from({ length: 24 }, (_, i) => f(lo + i * step, jag(i + offset)).map((v) => v.toFixed(2)).join(" "));
  return `M${[
    ...side((t, j) => [t, lo + j], 0),
    ...side((t, j) => [hi - j, t], 24),
    ...side((t, j) => [100 - t, hi - j], 48),
    ...side((t, j) => [lo + j, 100 - t], 72),
  ].join("L")}Z`;
}

/** The hand-made frame: three layers of painted paper, taking the glaze that is on the wheel. */
export function PaintedPaper({ glaze }: { glaze: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full">
      {[
        { d: torn(3, 0), fill: mix(glaze, 26) },
        { d: torn(8, 1.1), fill: mix("var(--accent-warm)", 20) },
        { d: torn(5, 2), fill: mix(glaze, 52) },
      ].map((l) => (
        <path key={l.d} d={l.d} className="transition-[fill] duration-500 motion-reduce:transition-none" style={{ fill: l.fill }} />
      ))}
      {[14, 31, 47, 66, 83].map((y, i) => (
        <path key={y} d={`M${2 + i} ${y}C30 ${y - 4} 62 ${y + 5} ${97 - i} ${y - 1}`} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={10 + (i % 3) * 7} strokeLinecap="round" style={{ stroke: mix("var(--page-bg)", 22, "transparent") }} />
      ))}
    </svg>
  );
}
