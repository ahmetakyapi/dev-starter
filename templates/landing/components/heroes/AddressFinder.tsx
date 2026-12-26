"use client";

import { MapPin, Search } from "lucide-react";
import { useState } from "react";

export type Street = {
  name: string;
  district: string;
  code: string;
  /** Start and end on the 600 x 420 map. */
  from: readonly [number, number];
  to: readonly [number, number];
};

export type StreetCopy = {
  label: string;
  placeholder: string;
  presets: readonly { label: string; value: string }[];
  /** Before anything is typed. */
  start: string;
  empty: string;
  match: string;
  map: string;
  streets: readonly Street[];
};

/** Half-typed words still match: ASCII fold, then every word must start one. */
const fold = (value: string) => value.toLocaleLowerCase("tr-TR").replace(/[çğıöşü]/g, (c) => "cgiosu"["çğıöşü".indexOf(c)]);

function find(streets: readonly Street[], query: string) {
  const typed = fold(query).split(/\s+/).filter(Boolean);
  if (!typed.length) return [];
  return streets
    .map((street) => {
      const words = fold(street.name).split(/\s+/);
      const hit = typed.every((t) => words.some((w) => w.startsWith(t)));
      const share = typed.join("").length / words.join("").length;
      return { street, hit, score: Math.round(58 + Math.min(share, 1) * 40) };
    })
    .filter((row) => row.hit)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function CityMap({ streets, found, label }: { streets: readonly Street[]; found: ReturnType<typeof find>; label: string }) {
  return (
    <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className="block size-full">
      <rect width="600" height="420" fill="var(--city-block)" />
      {/* the bay, a park and a few roofs: enough to read as a town */}
      <path d="M0 0 H210 C170 50 120 46 92 100 S30 150 0 146 Z" fill="var(--city-water)" />
      <rect x="250" y="214" width="96" height="66" rx="14" fill="var(--city-park)" />
      {[[266, 232], [296, 260], [322, 234]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" fill="var(--city-tree)" />
      ))}
      {Array.from({ length: 34 }, (_, i) => {
        const x = 34 + ((i * 97) % 540);
        const y = 160 + ((i * 61) % 240);
        return <rect key={i} x={x} y={y} width={16 + (i % 3) * 8} height={14 + (i % 2) * 6} rx="3" fill="var(--city-roof)" />;
      })}
      {streets.map((s) => {
        const on = found.some((f) => f.street === s);
        const angle = (Math.atan2(s.to[1] - s.from[1], s.to[0] - s.from[0]) * 180) / Math.PI;
        const mid = [(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2];
        return (
          <g key={s.name}>
            <line x1={s.from[0]} y1={s.from[1]} x2={s.to[0]} y2={s.to[1]} stroke="var(--city-road)" strokeWidth="18" strokeLinecap="round" />
            {on ? <line x1={s.from[0]} y1={s.from[1]} x2={s.to[0]} y2={s.to[1]} stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" /> : null}
            <text x={mid[0]} y={mid[1]} dy="4" transform={`rotate(${angle} ${mid[0]} ${mid[1]})`} textAnchor="middle" fontSize="11" fontWeight={on ? 600 : 400} fill={on ? "var(--on-primary)" : "var(--text-muted)"}>
              {s.name}
            </text>
          </g>
        );
      })}
      {found.map(({ street }, i) => {
        const x = street.from[0] + (street.to[0] - street.from[0]) * 0.82;
        const y = street.from[1] + (street.to[1] - street.from[1]) * 0.82;
        return (
          <g key={street.name} transform={`translate(${x} ${y})`}>
            <g className="city-pin" style={{ animationDelay: `${i * 70}ms` }}>
              <path d="M0 0 C-4 -12 -17 -18 -17 -31 a17 17 0 0 1 34 0 C17 -18 4 -12 0 0 Z" fill={i ? "var(--page-bg)" : "var(--primary)"} stroke={i ? "var(--primary)" : "var(--page-bg)"} strokeWidth="3" />
              <text y="-26" textAnchor="middle" fontSize="16" fontWeight="700" fill={i ? "var(--text-strong)" : "var(--on-primary)"}>
                {i + 1}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * The call, tried by hand: type part of a street and the town answers as you
 * type, with the request it would send written underneath.
 */
export function AddressFinder({ copy, path, sample }: { copy: StreetCopy; path: string; sample: string }) {
  const [query, setQuery] = useState(copy.presets[0].value);
  const found = find(copy.streets, query);
  return (
    <div className="city grid overflow-hidden rounded-xl bg-overlay text-left shadow-floating ring-1 ring-line lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <style href="hero-city" precedence="default">{`
        .city {
          --city-block: color-mix(in oklab, var(--chart-5) 12%, var(--page-bg));
          --city-road: var(--page-bg);
          --city-roof: color-mix(in oklab, var(--chart-5) 26%, var(--page-bg));
          --city-water: color-mix(in oklab, var(--chart-6) 40%, var(--page-bg));
          --city-park: color-mix(in oklab, var(--chart-1) 30%, var(--page-bg));
          --city-tree: color-mix(in oklab, var(--chart-1) 62%, var(--page-bg));
        }
        .city-pin { animation: city-pin var(--duration-slow, .5s) cubic-bezier(.22,1,.36,1) both; }
        @keyframes city-pin { from { opacity: 0; transform: translateY(-18px); } }
        @media (prefers-reduced-motion: reduce) { .city-pin { animation: none; } }
      `}</style>
      <div className="flex min-w-0 flex-col gap-3 p-4">
        <label className="flex items-center gap-2 rounded-lg bg-surface px-3 ring-1 ring-line ring-inset focus-within:ring-2 focus-within:ring-line-focus">
          <Search aria-hidden className="size-4 shrink-0 text-muted" />
          <span className="sr-only">{copy.label}</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.placeholder} autoComplete="off" spellCheck={false} className="min-h-12 min-w-0 flex-1 bg-transparent text-read text-strong outline-none placeholder:text-muted" />
        </label>
        <div className="flex flex-wrap gap-2">
          {copy.presets.map((p) => (
            <button key={p.value} type="button" aria-pressed={query === p.value} onClick={() => setQuery(p.value)} className="min-h-11 rounded-full px-4 text-base font-medium text-body ring-1 ring-line ring-inset outline-none hover:bg-surface focus-visible:outline-3 focus-visible:outline-line-focus aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:ring-0">
              {p.label}
            </button>
          ))}
        </div>
        <ol aria-live="polite" className="grid min-h-44 content-start gap-1">
          {found.map(({ street, score }, i) => (
            <li key={street.name} className="flex items-center gap-3 rounded-md px-2 py-2 first:bg-surface">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-wash text-small font-semibold text-primary-ink">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-medium text-strong">{street.name}</span>
                <span className="block text-small text-muted">
                  {street.district} · {street.code}
                </span>
              </span>
              <span className="text-small text-body tabular-nums">
                %{score} <span className="max-sm:sr-only">{copy.match}</span>
              </span>
            </li>
          ))}
          {found.length ? null : (
            <li className="flex items-start gap-2 px-2 py-2 text-base text-body">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
              {query.trim() ? copy.empty : copy.start}
            </li>
          )}
        </ol>
        <p className="mt-auto rounded-md bg-surface px-3 py-2.5 font-mono text-small break-all text-body">
          <span className="font-semibold text-strong">GET</span> {path}?q=<span className="text-primary-ink">{query.trim().replace(/\s+/g, "+")}</span>&limit=3
        </p>
        <p className="text-micro text-muted">{sample}</p>
      </div>
      <div className="h-64 min-w-0 sm:h-80 lg:h-auto">
        <CityMap streets={copy.streets} found={found} label={copy.map} />
      </div>
    </div>
  );
}
