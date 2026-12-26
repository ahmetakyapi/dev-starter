"use client";

import { Eraser, Play, Square, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { MinimalScene } from "@/lib/content";
import { MusicSheet, PER_LINE, type Written } from "./MusicSheet";
import { Piano } from "./Piano";
import { semitone, strike, type Pitch } from "./pitch";

const BEAT = 430;
const ROUND = "grid size-11 place-items-center rounded-full text-soft hover:bg-surface hover:text-strong";

/** The headline, playable: what the visitor plays below is written on the sheet above. */
export function MusicBench({ scene, children }: { scene: MinimalScene; children: ReactNode }) {
  const written = scene.tune.steps.map((step, id) => ({ step, id }));
  const [notes, setNotes] = useState<readonly Written[]>(written);
  const [own, setOwn] = useState(false);
  const [sound, setSound] = useState(true);
  const [beat, setBeat] = useState<number | null>(null);
  const count = useRef(written.length);
  const last = notes.at(-1);

  const write = (pitch: Pitch, fresh: boolean) => {
    if (sound) strike(pitch);
    const note = { ...pitch, id: count.current++ };
    // A full page turns up by one line: the second system becomes the first.
    setNotes((old) => (fresh ? [note] : [...(old.length >= PER_LINE * 2 ? old.slice(PER_LINE) : old), note]));
  };

  // The sample plays note by note; the last beat stops it.
  const step = beat === null ? undefined : scene.tune.steps[beat];
  const tick = useRef<() => void>(() => undefined);
  useEffect(() => {
    tick.current = () => {
      if (step === undefined) return setBeat(null);
      write({ step }, beat === 0);
      setBeat((now) => (now === null ? null : now + 1));
    };
  });
  useEffect(() => {
    if (beat === null) return;
    const timer = setTimeout(() => tick.current(), beat === 0 ? 0 : BEAT);
    return () => clearTimeout(timer);
  }, [beat]);

  const playing = beat !== null;
  const toggleTune = () => {
    setOwn(false);
    setBeat(playing ? null : 0);
  };
  const title = own ? scene.sheet : scene.tune.title;

  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-6 pb-6 sm:px-6 sm:pt-12 lg:grid-cols-2 lg:items-center lg:gap-14 lg:pb-10">
        {children}
        <div className="min-w-0 rounded-xl bg-overlay p-4 shadow-floating sm:p-6">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <p className="hero-serif text-heading text-strong">{title}</p>
            <div className="flex items-center gap-1">
              {/* A phone has no room for the row below the sheet: the sample moves up here. */}
              <button type="button" aria-label={playing ? scene.stop : scene.play} onClick={toggleTune} className={`${ROUND} sm:hidden`}>
                {playing ? <Square aria-hidden className="size-5" /> : <Play aria-hidden className="size-5" />}
              </button>
              <button type="button" aria-pressed={sound} aria-label={scene.sound} onClick={() => setSound((on) => !on)} className={ROUND}>
                {sound ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
              </button>
              <button
                type="button"
                aria-label={scene.clear}
                aria-disabled={notes.length === 0}
                onClick={(event) => {
                  setBeat(null);
                  setNotes([]);
                  setOwn(true);
                  // An empty page waits for the visitor's own tune: the letter keys play from here on.
                  event.currentTarget.closest("section")?.querySelector<HTMLElement>('.piano button[tabindex="0"]')?.focus({ preventScroll: true });
                }}
                className={`${ROUND} aria-disabled:opacity-40`}
              >
                <Eraser aria-hidden className="size-5" />
              </button>
            </div>
          </div>
          <MusicSheet notes={notes} names={scene.notes} title={title} freshId={own || playing ? (last?.id ?? null) : null} />
          <div className="mt-3 flex items-center justify-between gap-3 max-sm:hidden">
            <p className="max-w-[34ch] text-base text-pretty text-muted">{scene.hint}</p>
            <button type="button" onClick={toggleTune} className={buttonClass({ variant: "secondary", size: "md", className: "max-sm:hidden" })}>
              {playing ? <Square aria-hidden /> : <Play aria-hidden />}
              {playing ? scene.stop : scene.play}
            </button>
          </div>
        </div>
      </div>
      <div className="mt-auto">
        <Piano
          label="Piyano"
          names={scene.notes}
          down={playing && last ? semitone(last) : null}
          onPlay={(pitch) => {
            const fresh = !own || playing;
            setBeat(null);
            setOwn(true);
            write(pitch, fresh);
          }}
        />
      </div>
    </>
  );
}
