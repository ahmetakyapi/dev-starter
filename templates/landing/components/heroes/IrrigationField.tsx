"use client";

import { Droplets, TriangleAlert } from "lucide-react";
import type { CSSProperties } from "react";
import type { IrrigationScene } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * The farm in one-point perspective: a canal runs from the water tower to the front, plots lie
 * on both sides. Geometry is computed, so the wide (4 across) and the phone (2 across) farm are
 * the same drawing and every plot stays whole in both.
 */
export type Farm = { cols: 2 | 4; width: number; height: number; far: number; ratio: number };
export const WIDE: Farm = { cols: 4, width: 1200, height: 296, far: 22, ratio: 0.68 };
export const NARROW: Farm = { cols: 2, width: 360, height: 468, far: 16, ratio: 0.74 };

const CANAL = { 4: 0.035, 2: 0.07 } as const;

function projection({ width, height, far, ratio }: Farm) {
  const near = height - 8;
  const vanish = (far - ratio * near) / (1 - ratio);
  const half = width / 2 - 6;
  /** `u` runs -1..1 across, `t` 0..1 from the front edge to the far edge. */
  return (u: number, t: number) => {
    const s = 1 / (1 + t * (1 / ratio - 1));
    return { x: width / 2 + u * half * s, y: vanish + (near - vanish) * s, s };
  };
}

function cells(cols: 2 | 4, count: number) {
  const rows = count / cols;
  const gap = CANAL[cols];
  const side = (1 - gap) / (cols / 2);
  return Array.from({ length: count }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const fromCanal = col < cols / 2 ? cols / 2 - 1 - col : col - cols / 2;
    const dir = col < cols / 2 ? -1 : 1;
    const a = dir * (gap + fromCanal * side + (fromCanal ? 0.014 : 0.01));
    const b = dir * (gap + (fromCanal + 1) * side - (fromCanal === cols / 2 - 1 ? 0 : 0.014));
    const depth = 1 / rows;
    return { inner: a, outer: b, t0: row * depth + 0.012, t1: (row + 1) * depth - 0.012, dir };
  });
}

const mix = (token: string, amount: number, base = "var(--page-bg)") => `color-mix(in oklab, ${token} ${Math.round(amount)}%, ${base})`;

export function FarmDrawing({
  farm,
  scene,
  moisture,
  selected,
  running,
  onSelect,
  className,
}: {
  farm: Farm;
  scene: IrrigationScene;
  moisture: readonly number[];
  selected: number;
  running: { plot: number; progress: number } | null;
  onSelect: (plot: number) => void;
  className?: string;
}) {
  const at = projection(farm);
  const point = (u: number, t: number) => {
    const p = at(u, t);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  };
  const quad = (u0: number, u1: number, t0: number, t1: number) => [point(u0, t0), point(u1, t0), point(u1, t1), point(u0, t1)].join(" ");
  const layout = cells(farm.cols, scene.plots.length);
  const gap = CANAL[farm.cols];
  const furrows = farm.cols === 4 ? 6 : 5;
  const unit = farm.cols === 4 ? 13 : 9;

  return (
    <div className={cn("relative mx-auto w-full", className)} style={{ aspectRatio: `${farm.width} / ${farm.height}` }}>
      <svg aria-hidden viewBox={`0 0 ${farm.width} ${farm.height}`} className="block size-full overflow-visible">
        {layout.map((cell, i) => {
          const plot = scene.plots[i];
          const wet = Math.max(0, Math.min(1, (moisture[i] - 20) / (scene.target - 20)));
          const soil = mix("var(--success)", 8 + wet * 26, mix("var(--accent-warm)", 30 - wet * 6));
          const leaf = mix(mix("var(--success)", 40 + wet * 55, "var(--accent-warm)"), 82);
          const flow = running?.plot === i ? running.progress : 0;
          const lines = Array.from({ length: furrows }, (_, f) => cell.inner + ((cell.outer - cell.inner) * (f + 0.5)) / furrows);
          return (
            <g key={plot.name} className="irr-plot" onClick={() => onSelect(i)}>
              <polygon points={quad(cell.inner, cell.outer, cell.t0, cell.t1)} style={{ fill: soil }} />
              {lines.map((u) => (
                <polygon key={u} points={quad(u - 0.008, u + 0.008, cell.t0 + 0.012, cell.t1 - 0.012)} style={{ fill: mix("var(--text-strong)", 12, soil) }} />
              ))}
              {/* Water fills the furrows from the canal side. */}
              {flow > 0
                ? lines.map((u, f) => {
                    const share = Math.max(0, Math.min(1, flow * 1.5 - f / (furrows * 2)));
                    const t = cell.t0 + 0.012 + (cell.t1 - cell.t0 - 0.024) * share;
                    return <polygon key={u} points={quad(u - 0.014, u + 0.014, cell.t0 + 0.012, t)} style={{ fill: mix(WATER, 75) }} />;
                  })
                : null}
              {lines.map((u, f) =>
                Array.from({ length: 5 }, (_, n) => {
                  const t = cell.t1 - ((n + 0.5 + ((f * 7 + n * 3) % 5) / 20) * (cell.t1 - cell.t0)) / 5;
                  const p = at(u, t);
                  const r = unit * p.s * (0.62 + wet * 0.3 + (((f + 1) * (n + 2)) % 3) * 0.06);
                  return <Crop key={`${u}-${n}`} kind={plot.crop} x={p.x} y={p.y} r={r} leaf={leaf} />;
                }),
              )}
              {selected === i ? <polygon points={quad(cell.inner, cell.outer, cell.t0, cell.t1)} fill="none" strokeWidth="3.5" strokeLinejoin="round" style={{ stroke: "var(--primary)" }} /> : null}
            </g>
          );
        })}

        {/* The canal, its banks and one sluice per plot. */}
        <polygon points={quad(-gap - 0.006, gap + 0.006, -0.02, 1.04)} style={{ fill: mix("var(--accent-warm)", 46) }} />
        <polygon points={quad(-gap * 0.62, gap * 0.62, -0.02, 1.04)} style={{ fill: mix(WATER, 66) }} />
        {[-0.28, 0.3].map((u) => (
          <line key={u} {...line(at(u * gap, 0), at(u * gap, 1.02))} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="14 26" className={running ? "irr-flow" : undefined} style={{ stroke: mix("var(--page-bg)", 70, WATER) }} />
        ))}
        {layout.map((cell, i) => {
          const p = at(cell.dir * gap * 0.82, (cell.t0 + cell.t1) / 2);
          const open = running?.plot === i;
          return (
            <g key={scene.plots[i].name} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
              <rect x="-7" y="-9" width="14" height="18" rx="3" style={{ fill: open ? WATER : mix("var(--text-strong)", 55) }} />
              <rect x="-4" y={open ? -6 : 0} width="8" height="6" rx="1.5" style={{ fill: "var(--page-bg)" }} />
            </g>
          );
        })}
      </svg>

      {layout.map((cell, i) => {
        const plot = scene.plots[i];
        const p = at((cell.inner + cell.outer) / 2, (cell.t0 + cell.t1) / 2);
        const value = Math.round(moisture[i]);
        const dry = value < scene.low;
        return (
          <button
            key={plot.name}
            type="button"
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
            className={cn("irr-chip", selected === i && "irr-chip-on", dry && "irr-chip-dry")}
            style={{ left: `${(p.x / farm.width) * 100}%`, top: `${(p.y / farm.height) * 100}%` } as CSSProperties}
          >
            <span className="irr-chip-name">{plot.name}</span>{" "}
            <span className="irr-chip-value">
              {dry ? <TriangleAlert aria-hidden /> : <Droplets aria-hidden />}%{value}
            </span>
            <span className="sr-only">{dry ? ", sınırın altında" : ", toprak nemi"}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Water keeps its blue in every palette; an accent-coloured canal reads as anything but water. */
const WATER = "var(--chart-2)";
const line = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });

/** One plant, lit from the upper left, standing on its shadow. */
function Crop({ kind, x, y, r, leaf }: { kind: IrrigationScene["plots"][number]["crop"]; x: number; y: number; r: number; leaf: string }) {
  // Fixed light and ink, so the upper left stays the lit side in both themes.
  const dark = mix("var(--chart-ink)", 22, leaf);
  const light = mix("var(--on-brand)", 30, leaf);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 10).toFixed(3)})`}>
      <ellipse cx="4" cy="4" rx="10" ry="4" style={{ fill: "var(--chart-ink)", opacity: 0.18 }} />
      {kind === "vine" ? (
        <>
          <rect x="-1.2" y="-8" width="2.4" height="12" style={{ fill: mix("var(--accent-warm)", 70, "var(--chart-ink)") }} />
          <path d="M-9 -7q4.5 -6 9 -1q4.5 -5 9 1q-4 6 -9 1q-5 5 -9 -1Z" style={{ fill: leaf }} />
          <circle cx="3" cy="-2" r="2.6" style={{ fill: "var(--chart-3)" }} />
        </>
      ) : kind === "vegetable" ? (
        <>
          <path d="M-10 0C-10 -8 -3 -9 0 -3C3 -9 10 -8 10 0C6 5 -6 5 -10 0Z" style={{ fill: dark }} />
          <path d="M-5 -1C-5 -9 5 -9 5 -1C2 3 -2 3 -5 -1Z" style={{ fill: light }} />
        </>
      ) : (
        <>
          <circle cy="-5" r="9" style={{ fill: dark }} />
          <circle cx="-2" cy="-7" r="6.5" style={{ fill: kind === "olive" ? mix("var(--on-brand)", 18, leaf) : leaf }} />
          {kind === "fruit" ? (
            <>
              <circle cx="3.5" cy="-3.5" r="2.4" style={{ fill: "var(--danger)" }} />
              <circle cx="-4" cy="-4.5" r="2" style={{ fill: "var(--danger)" }} />
            </>
          ) : null}
        </>
      )}
    </g>
  );
}

/** Sky, far hills, a tree line and the water tower the canal starts from. Decoration only. */
export function Horizon({ forecast }: { forecast: string }) {
  return (
    <>
      <svg aria-hidden viewBox="0 0 1440 130" preserveAspectRatio="xMidYMax slice" className="block h-full w-full">
        <circle cx="1010" cy="62" r="24" style={{ fill: mix("var(--warning-fill)", 55) }} />
        <path d="M0 100C160 52 300 62 430 90C560 40 700 46 800 84C930 58 1060 50 1180 86C1280 62 1370 64 1440 74V130H0Z" style={{ fill: mix("var(--primary)", 10, mix("var(--success)", 14)) }} />
        <path d="M0 112C200 86 380 112 560 108C700 90 860 100 1000 108C1150 90 1300 96 1440 104V130H0Z" style={{ fill: mix("var(--success)", 30) }} />
        {[380, 406, 430, 540, 566, 840, 868, 892, 918, 1120, 1148].map((x, i) => (
          <ellipse key={x} cx={x} cy={110 - (i % 3) * 2} rx="8" ry={13 + (i % 2) * 4} style={{ fill: mix("var(--success)", 52) }} />
        ))}
        <g transform="translate(720 56)">
          <path d="M-12 74L-6 28M12 74L6 28M-9 52H9" strokeWidth="3" style={{ stroke: mix("var(--text-strong)", 48) }} />
          <rect x="-18" y="6" width="36" height="24" rx="4" style={{ fill: mix(WATER, 60) }} />
          <rect x="-18" y="6" width="14" height="24" rx="4" style={{ fill: mix(WATER, 44) }} />
          <path d="M-22 8L0 -6L22 8Z" style={{ fill: mix("var(--text-strong)", 55) }} />
        </g>
        <g transform="translate(628 98)">
          <rect x="0" y="6" width="38" height="24" style={{ fill: mix("var(--accent-warm)", 22) }} />
          <path d="M-4 8L19 -8L42 8Z" style={{ fill: mix("var(--danger)", 58) }} />
          <rect x="15" y="17" width="9" height="13" style={{ fill: mix("var(--text-strong)", 50) }} />
        </g>
      </svg>
      <p className="irr-forecast">{forecast}</p>
    </>
  );
}
