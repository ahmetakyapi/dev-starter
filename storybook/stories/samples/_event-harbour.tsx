/**
 * The harbour outside the venue, drawn with theme tokens. One number drives it:
 * the programme hour. The sun travels, shadows lengthen, the ferry crosses and
 * the warehouse windows light up towards closing time.
 */

/** 0 at 09:00, 1 at 16:00 (the last slot). */
export function Harbour({ t }: { t: number }) {
  const sunX = 310 + t * 580;
  const sunY = 148 + Math.pow(t - 0.45, 2) * 380;
  const warm = Math.max(0, (t - 0.5) * 2);
  const shadow = (t - 0.45) * -150;
  const move = { transition: "transform 700ms var(--ease-brand), opacity 700ms var(--ease-brand), d 700ms var(--ease-brand)" };

  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden className="harbour block h-full w-full">
      <style href="event-harbour" precedence="default">{`
        .harbour {
          --h-far: color-mix(in oklab, var(--primary) 26%, var(--page-bg));
          --h-sea: color-mix(in oklab, var(--primary) 52%, var(--page-bg));
          --h-wave: color-mix(in oklab, var(--primary) 24%, var(--page-bg));
          --h-quay: color-mix(in oklab, var(--text-strong) 14%, var(--page-bg));
          --h-quay-edge: color-mix(in oklab, var(--text-strong) 30%, var(--page-bg));
          --h-wall: color-mix(in oklab, var(--chart-4) 62%, var(--page-bg));
          --h-wall-side: color-mix(in oklab, var(--chart-4) 74%, black);
          --h-roof: color-mix(in oklab, var(--chart-4) 40%, black);
          --h-crane: color-mix(in oklab, var(--chart-5) 82%, black);
          --h-glass: color-mix(in oklab, var(--primary) 20%, var(--page-bg));
          --h-lit: var(--chart-5);
        }
        @media (max-width: 40rem) { .harbour .h-crane-group { transform: translateX(-190px); } }
        @media (prefers-reduced-motion: reduce) { .harbour * { transition: none !important; } }
      `}</style>

      {/* golden hour washes in over the sky painted by the section */}
      <rect width="1200" height="420" fill="url(#h-warm)" opacity={warm} style={move} />
      <defs>
        <linearGradient id="h-warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="var(--chart-5)" stopOpacity="0" />
          <stop offset="0.85" stopColor="var(--chart-5)" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      <g style={{ ...move, transform: `translate(${sunX}px, ${sunY}px)` }}>
        <circle r="52" fill="var(--chart-5)" opacity="0.18" />
        <circle r="28" fill="color-mix(in oklab, var(--chart-5) 80%, var(--page-bg))" />
      </g>

      {/* far shore of the gulf */}
      <path d="M0 292 Q90 246 190 270 T380 262 Q470 232 560 258 T760 250 Q900 214 1010 252 T1200 244 V310 H0Z" fill="var(--h-far)" />

      <rect y="296" width="1200" height="78" fill="var(--h-sea)" />
      <g stroke="var(--h-wave)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M40 320h60M170 346h40M300 316h30M980 352h70M1120 326h46M90 358h24" />
        <path d={`M${sunX - 40} 312h80M${sunX - 26} 328h52M${sunX - 12} 344h24`} style={move} />
      </g>

      {/* ferry: in the morning at the pier, later out on the water */}
      <g style={{ ...move, transform: `translate(${70 + t * 190}px, 0)` }}>
        <path d="M0 326h150l-16 24H14Z" fill="var(--h-roof)" />
        <rect x="22" y="304" width="96" height="22" rx="4" fill="var(--page-bg)" />
        <path d="M32 310h10v8H32zM50 310h10v8H50zM68 310h10v8H68zM86 310h10v8H86z" fill="var(--h-sea)" />
        <rect x="68" y="284" width="20" height="20" rx="3" fill="var(--h-crane)" />
      </g>

      <rect y="370" width="1200" height="50" fill="var(--h-quay)" />
      <rect y="370" width="1200" height="5" fill="var(--h-quay-edge)" />

      {/* gantry crane; on narrow screens it steps in behind the warehouse so it is not cropped away */}
      <g className="h-crane-group">
      <g fill="none" stroke="var(--h-crane)" strokeWidth="8" strokeLinejoin="round">
        <path d="M1040 372 1064 150h36l24 222" />
        <path d="M1052 260h60M1056 316l52-56M1108 316l-52-56" strokeWidth="4" />
        <path d="M930 150h240" />
        <path d="M950 150 1082 96l70 54" strokeWidth="3" />
        <path d="M968 150v92" strokeWidth="2" />
      </g>
      <rect x="946" y="242" width="44" height="30" rx="3" fill="var(--h-wall-side)" />
      </g>

      {/* warehouse 2: the venue */}
      <path d={`M520 375 H900 L${900 + shadow} 396 H${520 + shadow}Z`} fill="black" opacity="0.14" style={move} />
      <path d="M520 232 615 190v42l95-42v42l95-42v42l95-42v42H520Z" fill="var(--h-roof)" />
      <rect x="520" y="230" width="380" height="145" fill="var(--h-wall)" />
      <rect x="520" y="230" width="380" height="10" fill="var(--h-wall-side)" />
      <g>
        {[546, 596, 646, 696, 746, 796, 846].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 290v-22a14 14 0 0 1 28 0v22Z`} fill="var(--h-glass)" />
            <path d={`M${x} 290v-22a14 14 0 0 1 28 0v22Z`} fill="var(--h-lit)" opacity={t > 0.55 + (i % 3) * 0.1 ? 1 : 0} style={move} />
          </g>
        ))}
      </g>
      {[
        [580, "ANA SALON"],
        [746, "ATÖLYE"],
      ].map(([x, label]) => (
        <g key={label} transform={`translate(${x} 0)`}>
          <rect y="314" width="92" height="61" rx="4" fill="var(--h-wall-side)" />
          <rect x="6" y="320" width="80" height="55" fill="var(--h-lit)" opacity={0.45 + warm * 0.55} style={move} />
          <path d="M46 320v55" stroke="var(--h-wall-side)" strokeWidth="3" />
          <text x="46" y="308" textAnchor="middle" fontSize="12" fontWeight="600" letterSpacing="1" fill="var(--page-bg)">
            {label}
          </text>
        </g>
      ))}

      {/* small shed and bollards */}
      <path d="M392 320 450 292l58 28v55H392Z" fill="var(--h-wall-side)" />
      <rect x="432" y="336" width="36" height="39" fill="var(--h-glass)" />
      <g fill="var(--h-roof)">
        {[120, 260, 340, 960, 1000].map((x) => (
          <path key={x} d={`M${x} 384v-12q7-8 14 0v12Z`} />
        ))}
      </g>
      {/* two visitors walking to the door, closer as the day goes on */}
      <g style={{ ...move, transform: `translate(${200 + Math.min(t, 0.5) * 420}px, 0)` }} fill="var(--h-roof)">
        <circle cx="0" cy="356" r="6" />
        <path d="M-7 384v-14q7-10 14 0v14Z" />
        <circle cx="22" cy="362" r="5" />
        <path d="M16 384v-11q6-9 12 0v11Z" fill="var(--h-crane)" />
      </g>
    </svg>
  );
}
