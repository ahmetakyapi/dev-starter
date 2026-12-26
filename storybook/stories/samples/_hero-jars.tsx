/* A glass jar of coins: the level is what the envelope still holds. */

const mix = (a: string, pct: number, b = "var(--page-bg)") => `color-mix(in oklab, ${a} ${pct}%, ${b})`;
const GLASS = "M14 26Q6 32 6 46V108Q6 122 22 122H78Q94 122 94 108V46Q94 32 86 26Z";

export function Jar({ id, fill, paid }: { id: string; fill: number; paid?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 128" className="mx-auto block w-full max-w-28">
      <clipPath id={id}>
        <path d={GLASS} />
      </clipPath>
      <ellipse cx="50" cy="123" rx="44" ry="4" style={{ fill: mix("var(--text-strong)", 10, "transparent") }} />
      <path d={GLASS} style={{ fill: mix("var(--primary)", 6) }} />
      <g clipPath={`url(#${id})`}>
        <g className="transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateY(${(1 - fill) * 84}px)` }}>
          {Array.from({ length: 12 }, (_, row) =>
            [0, 1, 2, 3].map((col) => {
              // Seeded jitter: the pile looks poured, and renders the same every time.
              const x = 14 + col * 24 + ((row * 7 + col * 5) % 9) - 4 + (row % 2) * 8 - 4;
              const y = 120 - row * 8 + ((col * 3 + row) % 3);
              return (
                <g key={`${row}-${col}`}>
                  <ellipse cx={x} cy={y} rx="13" ry="6" style={{ fill: mix("var(--accent-warm)", 70, "var(--text-strong)") }} />
                  <ellipse cx={x} cy={y - 2} rx="13" ry="5.5" style={{ fill: mix("var(--accent-warm)", (row + col) % 2 ? 88 : 66) }} />
                </g>
              );
            }),
          )}
        </g>
      </g>
      <path d={GLASS} fill="none" strokeWidth="2.5" style={{ stroke: mix("var(--text-strong)", 34) }} />
      <path d="M16 44V104" strokeWidth="5" strokeLinecap="round" style={{ stroke: mix("var(--page-bg)", 65, "transparent") }} />
      <rect x="14" y="16" width="72" height="11" rx="3" style={{ fill: mix("var(--text-strong)", 16) }} />
      <rect x="18" y="6" width="64" height="12" rx="4" style={{ fill: "var(--primary)" }} />
      <rect x="18" y="14" width="64" height="4" style={{ fill: mix("var(--primary)", 74, "var(--text-strong)") }} />
      {paid ? (
        <g transform="rotate(-10 50 74)">
          <rect x="17" y="62" width="66" height="24" rx="5" strokeWidth="2.5" style={{ fill: "var(--page-bg)", stroke: "var(--success)" }} />
          <text x="50" y="79" textAnchor="middle" fontSize="13" fontWeight="700" style={{ fill: "var(--success)" }}>
            Ödendi
          </text>
        </g>
      ) : null}
    </svg>
  );
}
