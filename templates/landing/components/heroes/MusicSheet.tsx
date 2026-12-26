"use client";

import { m, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import type { Pitch } from "./pitch";

export type Written = Pitch & { id: number };

export const PER_LINE = 8;
const GAP = 12;
const FIRST = 78;
const SLOT = 46;
const SYSTEM = 116;
/** Staff y of a step: the lowest line is Mi (step 2). */
const yOf = (step: number) => 78 - (step - 2) * (GAP / 2);

const CLEF = "M2 8C-6 8-7-2 1-4C9-6 14 1 12 8C10 16-2 18-9 11C-17 2-10-10-2-18C5-25 9-32 7-41C5-48-1-44-1-35C-1-24 5 5 7 22C8 31 0 34-4 29";

function Note({ note, x, name, fresh, still }: { note: Written; x: number; name: string; fresh: boolean; still: boolean }) {
  const y = yOf(note.step);
  const up = note.step < 6;
  const ledger = note.step === 0 ? yOf(0) : note.step >= 12 ? yOf(12) : null;
  return (
    <m.g
      initial={still ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: EASE }}
      className={`transition-colors duration-500 ${fresh ? "text-primary" : "text-strong"}`}
    >
      {ledger === null ? null : <path d={`M${x - 13} ${ledger}H${x + 13}`} className="stroke-line-strong" strokeWidth="1.200" />}
      {note.sharp ? <path d={`M${x - 19} ${y - 7}V${y + 8}M${x - 14.500} ${y - 8}V${y + 7}M${x - 21.500} ${y - 1.500}L${x - 12} ${y - 4}M${x - 21.500} ${y + 4}L${x - 12} ${y + 1.500}`} stroke="currentColor" strokeWidth="1.500" /> : null}
      <ellipse cx={x} cy={y} rx="7.300" ry="5.300" transform={`rotate(-22 ${x} ${y})`} fill="currentColor" />
      <path d={up ? `M${x + 6.300} ${y - 2}V${y - 37}` : `M${x - 6.300} ${y + 2}V${y + 37}`} stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" />
      <text x={x} y="113" textAnchor="middle" fontSize="11" className="fill-muted">
        {name}
      </text>
    </m.g>
  );
}

/** Two systems of eight quarter notes. What is written is also said as text for a screen reader. */
export function MusicSheet({ notes, names, title, freshId }: { notes: readonly Written[]; names: readonly string[]; title: string; freshId: number | null }) {
  const still = useReducedMotion() ?? false;
  const nameOf = (note: Pitch) => `${names[note.step % 7]}${note.sharp ? "♯" : ""}`;
  return (
    <svg viewBox={`0 0 456 ${SYSTEM * 2 + 6}`} role="img" aria-label={`${title}: ${notes.map(nameOf).join(", ") || "boş"}`} className="block w-full">
      {[0, 1].map((line) => {
        const row = notes.slice(line * PER_LINE, (line + 1) * PER_LINE);
        return (
          <g key={line} transform={`translate(0 ${line * SYSTEM})`}>
            <path d={[2, 4, 6, 8, 10].map((step) => `M6 ${yOf(step)}H450`).join("")} className="stroke-line-strong" strokeWidth="1.100" />
            <path d={`M6 ${yOf(10)}V${yOf(2)}M${FIRST + SLOT * 3.500} ${yOf(10)}V${yOf(2)}M450 ${yOf(10)}V${yOf(2)}`} className="stroke-line-strong" strokeWidth="1.300" />
            <g transform={`translate(26 ${yOf(4)})`} className="text-strong">
              <path d={CLEF} fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="-3" cy="28" r="3.200" fill="currentColor" />
            </g>
            {line === 0 ? (
              <g fontSize="25" fontWeight="700" textAnchor="middle" className="fill-strong font-display">
                <text x="52" y={yOf(6) - 1.500}>4</text>
                <text x="52" y={yOf(2) - 1.500}>4</text>
              </g>
            ) : null}
            {row.map((note, i) => (
              <Note key={note.id} note={note} x={FIRST + i * SLOT + (i > 3 ? 4 : -2)} name={nameOf(note)} fresh={note.id === freshId} still={still} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
