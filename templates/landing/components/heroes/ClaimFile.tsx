"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { ClaimRoom } from "./ClaimRoom";

export type ClaimCopy = {
  label: string;
  roomLabel: string;
  /** Words drawn in the room: covered, visit, message, closed. */
  tags: readonly string[];
  approve: string;
  waiting: string;
  approved: string;
  replay: string;
  payout: string;
  amount: string;
};

type Step = { title: string; detail: string; time: string };

/**
 * One claim, watched from the room it happened in. The assistant has done its
 * four steps; the fifth, paying, is the button only you can press.
 */
export function ClaimFile({ title, subtitle, steps, copy }: { title: string; subtitle: string; steps: readonly Step[]; copy: ClaimCopy }) {
  const [paid, setPaid] = useState(false);
  const [look, setLook] = useState(steps.length - 1);
  return (
    <div className="claim grid overflow-hidden rounded-xl bg-overlay text-left shadow-floating ring-1 ring-line lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <style href="hero-claim" precedence="default">{`
        .claim {
          --room-wall: color-mix(in oklab, var(--chart-5) 14%, var(--page-bg));
          --room-floor: color-mix(in oklab, var(--chart-5) 32%, var(--page-bg));
          --room-seam: color-mix(in oklab, var(--chart-5) 50%, var(--page-bg));
          --room-wood: color-mix(in oklab, var(--primary) 34%, var(--page-bg));
          --room-wood-deep: color-mix(in oklab, var(--primary) 52%, var(--page-bg));
          --room-top: color-mix(in oklab, var(--chart-5) 68%, var(--page-bg));
          --room-trim: color-mix(in oklab, var(--text-strong) 16%, var(--page-bg));
          --room-trim-deep: color-mix(in oklab, var(--text-strong) 55%, var(--page-bg));
          --room-pipe: color-mix(in oklab, var(--text-strong) 36%, var(--page-bg));
          --room-sky: color-mix(in oklab, var(--chart-6) 30%, var(--page-bg));
          --room-water: color-mix(in oklab, var(--chart-2) 62%, var(--page-bg));
          --room-box: color-mix(in oklab, var(--chart-5) 58%, var(--page-bg));
          --room-skin: color-mix(in oklab, var(--chart-4) 34%, color-mix(in oklab, var(--chart-5) 46%, var(--page-bg)));
        }
        .claim-in { animation: claim-in var(--duration-slow, .5s) cubic-bezier(.22,1,.36,1) both; }
        @keyframes claim-in { from { opacity: 0; transform: translateY(10px); } }
        .claim-drop { animation: claim-drop 1.1s cubic-bezier(.64,0,.78,0) 4; }
        .claim-drop-late { animation-delay: .5s; }
        @keyframes claim-drop { to { transform: translateY(44px); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .claim-in, .claim-drop { animation: none; } }
      `}</style>
      <div className="h-64 min-w-0 sm:h-96 lg:h-auto">
        <ClaimRoom step={paid ? 4 : look} labels={copy.tags} label={copy.roomLabel} />
      </div>
      <section aria-label={copy.label} className="flex min-w-0 flex-col p-4 sm:p-5">
        <h2 className="text-read font-semibold text-strong">{title}</h2>
        <p className="text-small text-muted">{subtitle}</p>
        <ol className="mt-3 grid">
          {steps.map((step, i) => (
            <li key={step.title}>
              <button type="button" aria-pressed={!paid && look === i} onClick={() => { setPaid(false); setLook(i); }} className="flex min-h-11 w-full items-start gap-3 rounded-md px-2 py-2 text-left outline-none hover:bg-surface focus-visible:outline-3 focus-visible:outline-line-focus aria-pressed:bg-surface">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success text-page">
                  <Check aria-hidden className="size-3" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-medium text-strong">{step.title}</span>
                  <span className="block text-small text-muted">{step.detail}</span>
                </span>
                <span className="font-mono text-small text-muted tabular-nums">{step.time}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-auto border-t border-line pt-3">
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-small text-muted">{copy.payout}</span>
            <span className="text-title font-semibold text-strong tabular-nums">{copy.amount}</span>
          </p>
          <button type="button" onClick={() => setPaid((now) => !now)} className={`mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 text-base font-medium outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:translate-y-px ${paid ? "text-body ring-1 ring-line ring-inset hover:bg-surface" : "bg-primary text-on-primary hover:bg-primary-hover"}`}>
            {paid ? copy.replay : copy.approve}
          </button>
          <p role="status" className="mt-2 text-center text-small text-body">{paid ? copy.approved : copy.waiting}</p>
        </div>
      </section>
    </div>
  );
}
