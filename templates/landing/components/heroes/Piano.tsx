"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { hasSharp, semitone, type Pitch } from "./pitch";

/** Two octaves; a phone shows the first one with its closing Do, so a key stays wider than a finger. */
const WHITE = Array.from({ length: 14 }, (_, step) => step);
const LETTERS = ["a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j", "k"];
const KEYS: readonly Pitch[] = WHITE.flatMap((step) => (hasSharp(step) ? [{ step }, { step, sharp: true }] : [{ step }]));

/**
 * The keyboard at the foot of the `minimal` hero. Mouse and touch play by pressing and gliding;
 * one tab stop, arrows walk the keys, Enter plays. The letter keys work only while the piano has
 * focus, so they never take over the page (WCAG 2.1.4).
 */
export function Piano({ names, down, onPlay, label }: { names: readonly string[]; down: number | null; onPlay: (pitch: Pitch) => void; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(0);
  const [pressed, setPressed] = useState<number | null>(null);

  const play = (pitch: Pitch) => {
    setPressed(semitone(pitch));
    setStop(semitone(pitch));
    onPlay(pitch);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    const letter = LETTERS.indexOf(event.key.toLocaleLowerCase("en-US"));
    if (letter >= 0) return play(KEYS[letter]);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      return play(KEYS[stop]);
    }
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const visible = [...(root.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])].filter((key) => key.offsetParent !== null).sort((a, b) => Number(a.dataset.semitone) - Number(b.dataset.semitone));
    const next = visible[visible.findIndex((key) => Number(key.dataset.semitone) === stop) + by];
    if (!next) return;
    setStop(Number(next.dataset.semitone));
    next.focus();
  };

  const keyProps = (pitch: Pitch) => {
    const tone = semitone(pitch);
    return {
      type: "button" as const,
      "data-semitone": tone,
      "data-down": pressed === tone || down === tone || undefined,
      tabIndex: stop === tone ? 0 : -1,
      "aria-label": `${names[pitch.step % 7]}${pitch.sharp ? " Diyez" : ""}${pitch.step > 6 ? ", İnce" : ""}`,
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
        // Touch keeps the pointer on the first key; letting go of it makes gliding work.
        event.currentTarget.releasePointerCapture(event.pointerId);
        play(pitch);
      },
      onPointerEnter: (event: React.PointerEvent) => event.buttons === 1 && play(pitch),
      onClick: (event: React.MouseEvent) => event.detail === 0 && play(pitch),
    };
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      onKeyUp={() => setPressed(null)}
      onPointerUp={() => setPressed(null)}
      onPointerLeave={() => setPressed(null)}
      onPointerCancel={() => setPressed(null)}
      className="piano relative flex h-[clamp(10rem,28svh,17rem)] max-sm:h-40 touch-pan-y select-none"
    >
      {WHITE.map((step) => (
        <div key={step} className={cn("relative flex-1", step > 7 && "max-md:hidden")}>
          <button {...keyProps({ step })} className="piano-white absolute inset-x-px top-0 bottom-3 flex flex-col items-center justify-end gap-1 rounded-b-md pb-4 focus-visible:z-20 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-line-focus">
            {/* The letter is drawn by CSS: it is a hint, not a part of the key's name. */}
            <span aria-hidden data-letter={LETTERS[semitone({ step })]?.toLocaleUpperCase("en-US")} className="piano-letter font-mono text-small text-muted max-lg:hidden" />
            <span aria-hidden className="text-base font-medium text-body">{names[step % 7]}</span>
          </button>
          {hasSharp(step) ? (
            <button {...keyProps({ step, sharp: true })} className={cn("piano-black absolute top-0 right-0 z-10 h-[58%] w-[58%] translate-x-1/2 rounded-b-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus", step === 7 && "max-md:hidden")} />
          ) : null}
        </div>
      ))}
      <style href="hero-piano" precedence="default">{CSS}</style>
    </div>
  );
}

const CSS = `
.piano {
  --key: var(--page-bg);
  --key-edge: color-mix(in oklab, var(--text-strong) 20%, var(--page-bg));
  --ebony: color-mix(in oklab, var(--primary) 22%, var(--chart-ink));
  --ebony-top: color-mix(in oklab, var(--primary) 34%, var(--chart-ink));
  background: color-mix(in oklab, var(--primary) 38%, var(--chart-ink));
}
[data-theme="dark"] .piano { --key: color-mix(in oklab, var(--text-strong) 84%, var(--primary)); --key-edge: color-mix(in oklab, var(--text-strong) 48%, var(--page-bg)); }
[data-theme="dark"] .piano-white span { color: var(--chart-ink); }
.piano-white { background: linear-gradient(180deg, color-mix(in oklab, var(--key) 86%, var(--chart-ink)) 0, var(--key) 14%); box-shadow: 0 7px 0 var(--key-edge); transition: translate 90ms var(--ease-brand), box-shadow 90ms var(--ease-brand); }
.piano-letter::before { content: attr(data-letter); }
.piano-black { background: linear-gradient(180deg, var(--ebony), var(--ebony-top) 88%, var(--ebony) 88%); box-shadow: 0 4px 6px -2px var(--chart-ink); transition: scale 90ms var(--ease-brand); transform-origin: 50% 0; }
.piano-white:hover { background: linear-gradient(180deg, color-mix(in oklab, var(--key) 82%, var(--primary)) 0, color-mix(in oklab, var(--key) 95%, var(--primary)) 40%); }
.piano-white[data-down] { translate: 0 5px; box-shadow: 0 2px 0 var(--key-edge); background: color-mix(in oklab, var(--key) 74%, var(--primary)); }
.piano-black[data-down] { scale: 1 0.955; background: var(--primary); }
`;
