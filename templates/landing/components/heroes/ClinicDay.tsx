"use client";

import { RotateCcw, Send } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SAMPLE_NOTE, type ClinicScene } from "@/lib/content";
import { DUR, EASE, EASE_IN } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
 * The signature of the editorial-split hero: the headline happens. Pressing a booking cancels
 * it, the first person on the waiting list gets the message and slides into the gap. Slots are
 * real buttons (Enter and Space work); the outcome is announced to screen readers.
 */

type Phase = "booked" | "cancelled" | "asking";
type Slot = { time: string; name: string; reason: string; filled?: string; phase: Phase };
type Note = { id: number; time: string; to: string; answered: boolean };

const firstName = (name: string) => name.split(" ")[0];

export function ClinicDay({ scene }: { scene: ClinicScene }) {
  const reduce = useMotionPreference();
  const initialSlots = (): Slot[] => scene.slots.map((slot) => ({ ...slot, phase: "booked" }));
  const initialNotes = (): Note[] => scene.slots.filter((slot) => slot.filled).map((slot, id) => ({ id, time: slot.time, to: slot.name, answered: true }));

  const [slots, setSlots] = useState(initialSlots);
  const [waiting, setWaiting] = useState(scene.waiting);
  const [notes, setNotes] = useState(initialNotes);
  const [touched, setTouched] = useState(false);
  const [announce, setAnnounce] = useState("");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const busy = slots.some((slot) => slot.phase !== "booked");
  const filledCount = slots.filter((slot) => slot.phase === "booked").length;
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, reduce ? 0 : ms));
  const patch = (time: string, next: Partial<Slot>) => setSlots((all) => all.map((slot) => (slot.time === time ? { ...slot, ...next } : slot)));

  function cancel(slot: Slot) {
    const person = waiting[0];
    if (busy || !person) return;
    const id = notes.length;
    setTouched(true);
    patch(slot.time, { phase: "cancelled" });
    setAnnounce(`${slot.time} iptal edildi.`);
    later(650, () => {
      patch(slot.time, { phase: "asking" });
      setNotes((all) => [...all, { id, time: slot.time, to: person.name, answered: false }]);
    });
    later(2100, () => {
      patch(slot.time, { phase: "booked", name: person.name, reason: slot.reason, filled: "now" });
      setWaiting((all) => all.slice(1));
      setNotes((all) => all.map((note) => (note.id === id ? { ...note, answered: true } : note)));
      setAnnounce(`${person.name} ${slot.time} saatini aldı.`);
    });
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    setSlots(initialSlots());
    setWaiting(scene.waiting);
    setNotes(initialNotes());
    setTouched(false);
    setAnnounce("");
  }

  const note = notes[notes.length - 1];

  return (
    <div className="grid gap-3 rounded-2xl bg-surface p-2 sm:grid-cols-[minmax(0,1fr)_14rem] sm:p-3">
      <section aria-label={`${scene.day}, ${scene.doctor}`} className="rounded-xl bg-overlay p-3 shadow-raised sm:p-4">
        <header className="mb-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-read font-semibold text-strong">{scene.day}</p>
            <p className="text-small text-muted">{scene.doctor}</p>
          </div>
          <p className="shrink-0 text-right text-small text-muted">
            <span className={cn("block text-heading font-semibold tabular-nums", filledCount < slots.length ? "text-warning" : "text-strong")}>
              {filledCount}/{slots.length}
            </span>
            Saat Dolu
          </p>
        </header>

        <ol className="grid">
          {slots.map((slot) => (
            <li key={slot.time} className="grid grid-cols-[3rem_minmax(0,1fr)] items-stretch gap-2 border-t border-line-soft py-0.5">
              <span className="pt-2 text-small text-muted tabular-nums">{slot.time}</span>
              <div className="relative h-12">
                <AnimatePresence initial={false}>
                  {slot.phase === "asking" ? (
                    <m.p
                      key="gap"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: DUR.fast } }}
                      className="absolute inset-0 flex items-center rounded-lg border-2 border-dashed border-warning px-3 text-small font-medium text-warning"
                    >
                      Boş Saat · {firstName(waiting[0]?.name ?? "")} Aranıyor
                    </m.p>
                  ) : (
                    <m.button
                      key={slot.name}
                      type="button"
                      onClick={() => cancel(slot)}
                      aria-disabled={busy || !waiting.length || undefined}
                      initial={reduce ? false : { opacity: 0, x: 56 }}
                      animate={{ opacity: 1, x: 0, transition: { duration: DUR.slow, ease: EASE } }}
                      exit={{ opacity: 0, x: -40, transition: { duration: DUR.base, ease: EASE_IN } }}
                      className={cn(
                        "group absolute inset-0 flex w-full items-center justify-between gap-2 rounded-lg px-3 text-left transition-colors duration-150 enabled:cursor-pointer aria-disabled:cursor-default",
                        slot.phase === "cancelled" ? "bg-danger-wash" : slot.filled ? "bg-primary-wash" : "bg-surface-raised not-aria-disabled:hover:bg-primary-wash",
                      )}
                    >
                      <span className="min-w-0">
                        <span className={cn("block truncate text-base font-semibold", slot.phase === "cancelled" ? "text-danger line-through" : "text-strong")}>{slot.name}</span>{" "}
                        <span className="block truncate text-small text-muted">{slot.phase === "cancelled" ? "İptal Edildi" : slot.filled ? "Yedekten Geldi" : slot.reason}</span>
                      </span>{" "}
                      <span className="sr-only">{slot.time}</span>{" "}
                      {slot.phase === "booked" && waiting.length ? (
                        <span className="shrink-0 rounded-full px-2 py-1 text-small font-semibold text-muted ring-1 ring-line-strong transition-colors duration-150 ring-inset group-hover:bg-overlay group-hover:text-danger group-focus-visible:text-danger">
                          İptal Et
                        </span>
                      ) : null}
                    </m.button>
                  )}
                </AnimatePresence>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-col gap-3 max-sm:order-first">
        <section aria-label={scene.waitingTitle} className="rounded-xl bg-overlay p-3 shadow-raised sm:p-4">
          <p className="text-base font-semibold text-strong">{scene.waitingTitle}</p>
          <ol className="mt-2 flex min-h-12 gap-2 sm:min-h-44 sm:flex-col">
            <AnimatePresence initial={false}>
              {waiting.map((person, i) => (
                <m.li
                  key={person.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: reduce ? 0 : -48, transition: { duration: DUR.base, ease: EASE_IN } }}
                  className={cn("min-w-0 flex-1 rounded-lg px-2.5 py-2 sm:flex-none", i === 0 ? "bg-primary-wash" : "bg-surface")}
                >
                  <p className="text-small font-semibold text-strong sm:truncate sm:text-base">{person.name}</p>
                  <p className="truncate text-small text-muted max-sm:hidden">{person.note}</p>
                </m.li>
              ))}
            </AnimatePresence>
            {waiting.length === 0 ? <li className="self-center text-small text-muted">Listede Kimse Kalmadı</li> : null}
          </ol>
        </section>

        <section aria-label="Gönderilen Mesaj" className="flex flex-1 flex-col rounded-xl bg-overlay p-3 shadow-raised sm:p-4">
          <p className="flex items-center gap-1.5 text-small text-muted">
            <Send aria-hidden className="size-3.5" />
            {note ? `${note.to} · SMS` : "SMS"}
          </p>
          <div className="mt-2 flex min-h-[5.5rem] flex-col gap-2 sm:min-h-28">
            {note ? (
              <>
                <m.p key={`ask-${note.id}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.base, ease: EASE }} className="mr-4 rounded-xl rounded-bl-sm bg-surface-raised px-3 py-2 text-small text-body">
                  {scene.message.replace("{name}", firstName(note.to)).replace("{time}", note.time)}
                </m.p>
                {note.answered ? (
                  <m.p key={`yes-${note.id}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.base, ease: EASE }} className="self-end rounded-xl rounded-br-sm bg-primary px-3 py-2 text-small font-medium text-on-primary">
                    {scene.reply}
                  </m.p>
                ) : (
                  <p aria-hidden className="clinic-typing self-end rounded-xl bg-surface-raised px-3 py-2 text-small text-muted">
                    Yazıyor
                  </p>
                )}
              </>
            ) : null}
          </div>
        </section>
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3 px-1 sm:col-span-2">
        <p className="text-small text-muted">
          {scene.hint} · {SAMPLE_NOTE}
        </p>
        {touched ? (
          <button type="button" onClick={reset} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-small font-semibold text-primary-ink hover:bg-primary-wash">
            <RotateCcw aria-hidden className="size-3.5" />
            Baştan Al
          </button>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
