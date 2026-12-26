/*
 * The damaged kitchen itself. `step` adds what each stage of the claim adds to
 * the room: photos, the covered area, the adjuster, the message, the repair.
 */
export function ClaimRoom({ step, labels, label }: { step: number; labels: readonly string[]; label: string }) {
  const dry = step >= 4;
  return (
    <svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} className="claim-room block size-full">
      <rect width="600" height="440" fill="var(--room-wall)" />
      <rect y="344" width="600" height="96" fill="var(--room-floor)" />
      {[60, 140, 220, 300, 380, 460, 540].map((x) => (
        <path key={x} d={`M${x} 344 L${(x - 300) * 1.34 + 300} 440`} stroke="var(--room-seam)" strokeWidth="2" />
      ))}

      {/* window */}
      <rect x="56" y="52" width="128" height="112" rx="6" fill="var(--room-trim)" />
      <rect x="64" y="60" width="112" height="96" fill="var(--room-sky)" />
      <path d="M120 60 V156 M64 108 H176" stroke="var(--room-trim)" strokeWidth="6" />

      {/* wall cupboards and counter run */}
      {[248, 334, 420].map((x) => (
        <g key={x}>
          <rect x={x} y="56" width="82" height="96" rx="4" fill="var(--room-wood)" />
          <rect x={x + 66} y="118" width="5" height="20" rx="2" fill="var(--room-trim)" />
        </g>
      ))}
      <rect x="40" y="228" width="490" height="16" rx="3" fill="var(--room-top)" />
      <rect x="48" y="244" width="120" height="100" fill="var(--room-wood)" />
      <rect x="92" y="254" width="32" height="5" rx="2" fill="var(--room-trim)" />
      <rect x="352" y="244" width="170" height="100" fill="var(--room-wood)" />
      <path d="M437 244 V344" stroke="var(--room-wood-deep)" strokeWidth="3" />
      {/* the open cupboard under the sink, with the pipe that failed */}
      <rect x="168" y="244" width="184" height="100" fill="var(--room-wood-deep)" />
      <path d="M260 244 V286 q0 16 16 16 h22 q16 0 16 16 V344" fill="none" stroke="var(--room-pipe)" strokeWidth="12" />
      <rect x="250" y="270" width="20" height="10" rx="2" fill={dry ? "var(--success)" : "var(--danger)"} />
      <path d="M168 244 l-34 12 v100 l34 -12 Z" fill="var(--room-wood)" />
      <path d="M232 228 V196 q0 -18 18 -18 h14 q14 0 14 14" fill="none" stroke="var(--room-pipe)" strokeWidth="9" strokeLinecap="round" />
      <rect x="200" y="226" width="120" height="6" rx="2" fill="var(--room-trim)" />

      {dry ? null : (
        <g>
          <path className="claim-drop" d="M270 280 q7 11 0 15 q-7 -4 0 -15 Z" fill="var(--room-water)" />
          <path className="claim-drop claim-drop-late" d="M250 284 q6 10 0 13 q-6 -3 0 -13 Z" fill="var(--room-water)" />
          <path d="M70 384 C90 350 190 358 240 348 S380 346 420 362 S540 372 516 396 S400 418 310 408 S60 420 70 384 Z" fill="var(--room-water)" opacity=".85" />
          <path d="M140 386 h60 M300 374 h84 M250 398 h40" stroke="var(--room-wall)" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* a chair and a soaked box give the water something to reach */}
      <path d="M92 300 V388 M92 340 H140 V388" stroke="var(--room-trim-deep)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <rect x="446" y="352" width="62" height="44" rx="4" fill="var(--room-box)" />
      <path d="M446 366 H508 M477 352 V366" stroke="var(--room-wood-deep)" strokeWidth="3" />

      {step === 0 ? (
        <g className="claim-in" fill="none" stroke="var(--text-strong)" strokeWidth="5" strokeLinecap="round">
          <path d="M140 300 v-28 h28 M440 272 h28 v28 M468 398 v28 h-28 M168 426 h-28 v-28" />
        </g>
      ) : null}
      {step === 1 ? (
        <g className="claim-in">
          <path d="M70 384 C90 350 190 358 240 348 S380 346 420 362 S540 372 516 396 S400 418 310 408 S60 420 70 384 Z" fill="none" stroke="var(--primary)" strokeWidth="5" strokeDasharray="12 8" />
          <Tag x={300} y={318} text={labels[0]} />
        </g>
      ) : null}
      {step >= 2 && step < 4 ? (
        <g className="claim-in">
          <path d="M524 420 V346 M556 420 V346" stroke="var(--room-trim-deep)" strokeWidth="16" strokeLinecap="round" />
          <path d="M512 350 C512 288 520 272 540 272 S570 288 570 350 Z" fill="var(--primary)" />
          <circle cx="540" cy="248" r="23" fill="var(--room-skin)" />
          <path d="M516 242 a24 24 0 0 1 48 0 Z" fill="var(--chart-5)" />
          <rect x="488" y="296" width="36" height="46" rx="4" fill="var(--page-bg)" stroke="var(--text-strong)" strokeWidth="2" />
          <path d="M495 310 h22 M495 320 h22 M495 330 h14" stroke="var(--text-muted)" strokeWidth="2" />
          {step === 2 ? <Tag x={486} y={206} text={labels[1]} /> : null}
        </g>
      ) : null}
      {step === 3 ? (
        <g className="claim-in">
          <rect x="250" y="164" width="232" height="56" rx="16" fill="var(--page-bg)" stroke="var(--primary)" strokeWidth="3" />
          <path d="M448 218 l22 22 v-24 Z" fill="var(--primary)" />
          <text x="366" y="198" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--text-strong)">{labels[2]}</text>
        </g>
      ) : null}
      {dry ? (
        <g className="claim-in">
          <circle cx="300" cy="380" r="30" fill="var(--success)" />
          <path d="M286 380 l10 10 18 -20" fill="none" stroke="var(--page-bg)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <Tag x={300} y={326} text={labels[3]} />
        </g>
      ) : null}
    </svg>
  );
}

function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  const width = text.length * 9.6 + 28;
  return (
    <g>
      <rect x={x - width / 2} y={y - 22} width={width} height="34" rx="17" fill="var(--text-strong)" />
      <text x={x} y={y} textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--page-bg)">{text}</text>
    </g>
  );
}
