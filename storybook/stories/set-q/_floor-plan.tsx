/**
 * The scene of each step in the "Nasıl Çalışır" example: one floor plan of the sample café growing from
 * a pencil sketch to a measured drawing. Token colours only.
 */

const soft = (token: string, percent: number) => `color-mix(in oklab, var(--${token}) ${percent}%, var(--page-bg))`;

const OUTER = "M70 36 H410 V224 H70Z";
const ROOMS: readonly [number, number, number, number, string][] = [
  [74, 40, 130, 110, "Kavrum"],
  [208, 40, 198, 110, "Salon"],
  [74, 154, 130, 66, "Depo"],
  [208, 154, 198, 66, "Tezgâh"],
];

export function FloorPlan({ stage }: { stage: "sketch" | "plot" | "build" | "tune" }) {
  const built = stage === "build" || stage === "tune";
  // The last step moves one wall and the measure follows.
  const shift = stage === "tune" ? 34 : 0;
  return (
    <div className="h-44 overflow-hidden rounded-2xl bg-surface @3xl:h-96">
      <svg viewBox="0 0 480 260" className="h-full w-full" role="img" aria-label={`Kafe planı: ${{ sketch: "kurşun kalem taslağı", plot: "seçilen alan", build: "üretilen odalar", tune: "taşınan duvar ve yeni ölçü" }[stage]}`}>
        <defs>
          <pattern id="fp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0 H0 V20" fill="none" stroke="var(--line)" />
          </pattern>
        </defs>
        <rect width="480" height="260" fill="url(#fp-grid)" />
        {stage === "sketch" ? (
          <g fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
            <path d="M72 40 C180 30 300 44 408 34 M410 36 C404 100 416 170 406 222 M408 224 C300 232 180 214 72 226 M70 224 C76 160 62 100 72 40" />
            <path d="M206 42 C210 100 200 170 208 220 M72 154 C110 150 160 158 204 150 M210 152 C280 158 340 146 406 154" strokeDasharray="8 7" />
            <path d="M262 92 c14 -18 46 -14 48 6 s-28 30 -46 16 s-10 -20 6 -26" />
            <path d="M356 198 l52 -46 l12 12 l-52 46 l-18 6Z" stroke="var(--primary)" />
          </g>
        ) : (
          <path d={OUTER} fill={soft("primary", stage === "plot" ? 18 : 6)} stroke="var(--primary)" strokeWidth={stage === "plot" ? 2.5 : 0} strokeDasharray="10 7" />
        )}
        {stage === "plot"
          ? [[70, 36], [410, 36], [410, 224], [70, 224]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="var(--page-bg)" stroke="var(--primary)" strokeWidth="3" />)
          : null}
        {built
          ? ROOMS.map(([x, y, w, h, name]) => {
              const left = x < 200;
              const width = w + (left ? shift : -shift);
              const start = x + (left ? 0 : shift);
              return (
                <g key={name}>
                  <rect x={start} y={y} width={width} height={h} fill={soft("primary", name === "Salon" ? 16 : 9)} stroke="var(--text-strong)" strokeWidth="4" />
                  <text x={start + width / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="15" fill="var(--text-strong)">
                    {name}
                  </text>
                </g>
              );
            })
          : null}
        {stage === "tune" ? (
          <g>
            <path d={`M${206 + shift} 36 V224`} stroke="var(--primary)" strokeWidth="6" />
            <circle cx={206 + shift} cy="96" r="12" fill="var(--primary)" />
            <path d={`M${200 + shift} 96 h12 M${203 + shift} 93 l-3 3 l3 3 M${209 + shift} 93 l3 3 l-3 3`} stroke="var(--on-primary)" strokeWidth="1.8" fill="none" />
          </g>
        ) : null}
        {stage !== "sketch" ? (
          <g stroke="var(--text-muted)" fill="var(--text-muted)" fontSize="13">
            <path d="M70 244 H410 M70 238 v12 M410 238 v12" fill="none" />
            {built ? <path d={`M${206 + shift} 238 v12`} fill="none" /> : null}
            <text x={built ? (70 + 206 + shift) / 2 : 240} y="256" textAnchor="middle" stroke="none">
              {built ? (stage === "tune" ? "5,1 m" : "4,1 m") : "10,2 m"}
            </text>
            {built ? (
              <text x={(206 + shift + 410) / 2} y="256" textAnchor="middle" stroke="none">
                {stage === "tune" ? "5,1 m" : "6,1 m"}
              </text>
            ) : null}
          </g>
        ) : null}
      </svg>
    </div>
  );
}
