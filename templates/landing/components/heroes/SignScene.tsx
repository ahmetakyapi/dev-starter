"use client";

import { Check, PenLine, RotateCcw } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { FieldScene } from "@/lib/content";
import { cn } from "@/lib/utils";

/* The third scene: the service form on a clipboard. The customer signs with pointer or finger;
   the button writes a sample signature for keyboard users. */

const SAMPLE = "M18 62C30 30 48 20 46 46C44 70 30 82 34 62C40 38 70 36 70 56C70 68 82 52 92 46C98 42 92 66 104 62C116 56 122 36 130 40C136 46 122 68 138 62C154 54 158 46 168 50C176 54 170 66 184 60C200 52 214 30 228 34C240 40 214 70 236 62C248 58 262 50 280 52";

export function SignScene({ data, code }: { data: FieldScene["form"]; code: string }) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const [sample, setSample] = useState(false);
  const [signed, setSigned] = useState(false);
  const drawing = useRef(false);

  function point(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return `${(((event.clientX - box.left) / box.width) * 300).toFixed(1)} ${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}`;
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const at = point(event);
    setSample(false);
    setStrokes((all) => [...(sample ? [] : all), `M${at}L${at}`]);
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (!drawing.current) return;
    const at = point(event);
    setStrokes((all) => [...all.slice(0, -1), `${all[all.length - 1]}L${at}`]);
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    setSigned(true);
  }

  function clear() {
    setStrokes([]);
    setSample(false);
    setSigned(false);
  }

  return (
    <div className="field-desk absolute inset-0 grid place-items-center p-4 sm:p-6">
      <style href="field-sign" precedence="default">{`
.field-desk { background: color-mix(in oklab, var(--warning) 16%, var(--surface)); }
.field-clip { background: color-mix(in oklab, var(--text-strong) 62%, var(--overlay)); }
.field-ink { stroke: color-mix(in oklab, var(--primary) 45%, var(--text-strong)); }
@media (prefers-reduced-motion: no-preference) {
  .field-write { animation: field-write 1.1s var(--ease-brand) both; }
  .field-stamp { animation: field-stamp 0.45s var(--ease-brand) both; }
}
@keyframes field-write { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes field-stamp { from { opacity: 0; transform: scale(1.5) rotate(-18deg); } }
`}</style>
      <div className="relative w-full max-w-sm rounded-xl bg-overlay p-3 pt-6 shadow-floating sm:p-5 sm:pt-7">
        <span aria-hidden className="field-clip absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rounded-lg" />
        <span aria-hidden className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-overlay" />
        <p className="flex items-baseline justify-between gap-2">
          <span className="text-read font-semibold text-strong">{data.title}</span>
          <span className="text-small text-muted tabular-nums">{code}</span>
        </p>
        <dl className="mt-2 sm:mt-3">
          {data.lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-3 border-t border-line-soft py-1 text-small sm:py-2">
              <dt className="text-muted">{line.label}</dt>
              <dd className="text-right font-medium text-strong">{line.value}</dd>
            </div>
          ))}
        </dl>
        <div className="relative mt-1 rounded-lg bg-surface">
          <svg
            role="img"
            aria-label={data.padLabel}
            viewBox="0 0 300 100"
            preserveAspectRatio="none"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className="h-20 w-full cursor-crosshair touch-none sm:h-28"
          >
            <line x1="16" x2="284" y1="78" y2="78" className="stroke-line-strong" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            {(sample ? [SAMPLE] : strokes).map((d, index) => (
              <path key={index} d={d} fill="none" className={cn("field-ink", sample && "field-write")} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <p className="pointer-events-none absolute bottom-0.5 left-4 text-micro text-muted">{data.customer}</p>
          {!signed ? <p className="pointer-events-none absolute inset-x-0 top-3 text-center text-small text-muted">{data.hint}</p> : null}
          {signed ? (
            <p className="field-stamp pointer-events-none absolute top-2 right-2 flex -rotate-6 items-center gap-1 rounded-md border-2 border-success bg-overlay px-2 py-0.5 text-small font-semibold text-success">
              <Check aria-hidden className="size-4" />
              {data.signedLabel}
            </p>
          ) : null}
        </div>
        <div className="mt-2 flex items-center gap-2">
          {signed ? (
            <button type="button" onClick={clear} className={buttonClass({ variant: "ghost", size: "md", className: "min-h-11 ring-1 ring-line ring-inset" })}>
              <RotateCcw aria-hidden />
              {data.clearLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStrokes([]);
                setSample(true);
                setSigned(true);
              }}
              className={buttonClass({ variant: "primary", size: "md", className: "min-h-11" })}
            >
              <PenLine aria-hidden />
              {data.sampleLabel}
            </button>
          )}
          <p role="status" className="min-w-0 flex-1 text-small text-pretty text-body">
            {signed ? data.sentNote : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
