"use client";

import { useState } from "react";

/**
 * The one playful part of the 404 page: drag the dot along the path back home.
 * A native range input drives it, so mouse, touch and arrow keys all work; the
 * resting picture (lost dot, dashed path, house) reads without touching it.
 */

const PATH = "M40 150 C110 40 190 40 250 110 S390 200 440 120 S520 70 566 118";

export function NotFoundPath() {
  const [value, setValue] = useState(0);
  const home = value >= 100;

  return (
    <div className="nf mx-auto w-full max-w-2xl">
      <style href="not-found-path" precedence="default">{`
        .nf-dot { offset-path: path("${PATH}"); offset-rotate: 0deg; transition: offset-distance 220ms var(--ease-brand); }
        .nf-trail { transition: stroke-dashoffset 220ms var(--ease-brand); }
        .nf-lit, .nf-smoke { transition: opacity 400ms; }
        .nf-stage:has(input:focus-visible) { outline: 2px solid var(--primary); outline-offset: 4px; }
        @media (prefers-reduced-motion: reduce) { .nf * { transition: none !important; } }
      `}</style>
      <div className="nf-stage relative rounded-3xl bg-surface">
        <svg viewBox="0 0 640 220" aria-hidden className="block w-full">
          <path d="M0 184q90-18 180 0t200-4t260-6v46H0Z" fill="color-mix(in oklab, var(--chart-1) 22%, var(--page-bg))" />
          {[
            [128, 170],
            [316, 182],
            [398, 60],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-2 0h4v12h-4z" fill="var(--text-muted)" />
              <circle cy="-8" r="14" fill="color-mix(in oklab, var(--chart-1) 60%, var(--page-bg))" />
            </g>
          ))}
          <path d={PATH} fill="none" stroke="var(--line-strong)" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14" />
          <path d={PATH} pathLength={100} className="nf-trail" fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" strokeDasharray="100 100" strokeDashoffset={100 - value} opacity={value ? 1 : 0} />
          {/* the house at the end of the path */}
          <g transform="translate(556 62)">
            <path d="M0 34 32 6l32 28v48H0Z" fill="color-mix(in oklab, var(--primary) 22%, var(--page-bg))" />
            <path d="M-6 36 32 2l38 34" fill="none" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="24" y="54" width="18" height="28" rx="3" fill="var(--text-strong)" />
            <rect x="8" y="42" width="12" height="12" rx="2" fill="var(--page-bg)" />
            <rect className="nf-lit" x="8" y="42" width="12" height="12" rx="2" fill="var(--chart-5)" opacity={home ? 1 : 0} />
            <rect x="46" y="42" width="12" height="12" rx="2" fill="var(--page-bg)" />
            <rect className="nf-lit" x="46" y="42" width="12" height="12" rx="2" fill="var(--chart-5)" opacity={home ? 1 : 0} />
            <g className="nf-smoke" opacity={home ? 0.5 : 0} fill="var(--text-muted)">
              <circle cx="54" cy="4" r="5" />
              <circle cx="62" cy="-10" r="7" />
              <circle cx="74" cy="-24" r="9" />
            </g>
          </g>
          <g className="nf-dot" style={{ offsetDistance: `${value}%` }}>
            <circle r="24" fill="var(--primary)" opacity="0.16" />
            <circle r="14" fill="var(--primary)" />
            <circle cx="-5" cy="-3" r="2.6" fill="var(--on-primary)" />
            <circle cx="5" cy="-3" r="2.6" fill="var(--on-primary)" />
            <path d={home ? "M-6 4q6 6 12 0" : "M-5 7q5-4 10 0"} fill="none" stroke="var(--on-primary)" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value}
          onChange={(e) => setValue(Number(e.currentTarget.value))}
          aria-label="Noktayı Eve Götür"
          aria-valuetext={home ? "Eve vardı" : `Yolun yüzde ${value} kadarı`}
          className="absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing"
        />
      </div>
      <p role="status" className="mt-3 min-h-6 text-small text-muted">
        {home ? "Eve vardın. Aşağıdaki buton da aynı yere götürür." : "Kaybolan noktayı sürükleyerek ya da ok tuşlarıyla eve götür."}
      </p>
    </div>
  );
}
