"use client";

import { Check, Plus, TriangleAlert, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { HALLS, HALL_KEYS, PROGRAMME, phaseOf, pickKey, type Hall, type Session, type Slot } from "./_event-data";
import { atTime } from "./_turkish";

/**
 * Two halls side by side. A talk is a toggle: picking it adds it to "Benim
 * Günüm"; picking both halls of one hour shows the clash instead of hiding it.
 */

type Talks = Extract<Slot, { main: Session }>;

function TalkButton({ slot, hall, picked, clash, muted, onToggle }: { slot: Talks; hall: Hall; picked: boolean; clash: boolean; muted: boolean; onToggle: () => void }) {
  const session = slot[hall];
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={onToggle}
      className={cn(
        "group flex min-h-24 w-full items-start gap-3 rounded-xl p-4 text-left transition-[background-color,box-shadow,transform] duration-200 active:scale-[0.99]",
        picked ? (clash ? "bg-warning-wash shadow-[inset_0_0_0_1.5px_var(--warning)]" : "bg-primary-wash shadow-[inset_0_0_0_1.5px_var(--primary)]") : "bg-surface hover:bg-surface-raised",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="mb-1 block text-small text-muted md:sr-only">{HALLS[hall]}</span>
        <span className={cn("block text-base font-medium text-balance", muted ? "text-muted" : "text-strong")}>{session.title}</span>
        <span className="mt-1 block text-small text-muted">{session.who}</span>
      </span>
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full transition-colors", picked ? (clash ? "bg-warning-fill text-on-warning-fill" : "bg-primary text-on-primary") : "bg-page text-muted group-hover:text-strong")}>
        {picked ? <Check className="size-4" /> : <Plus className="size-4" />}
      </span>
    </button>
  );
}

function MyDay({ picks, onRemove }: { picks: ReadonlySet<string>; onRemove: (key: string) => void }) {
  const chosen = PROGRAMME.flatMap((slot) => ("shared" in slot ? [] : HALL_KEYS.filter((hall) => picks.has(pickKey(slot, hall))).map((hall) => ({ slot, hall }))));
  const clashes = [...new Set(chosen.filter((c) => chosen.some((o) => o !== c && o.slot === c.slot)).map((c) => c.slot.start))];
  return (
    <aside aria-labelledby="my-day-title" className="self-start rounded-2xl bg-surface p-5 lg:sticky lg:top-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="my-day-title" className="text-lead font-medium text-strong">
          Benim Günüm
        </h3>
        <span className="text-small text-muted tabular-nums">{chosen.length} konuşma</span>
      </div>
      {chosen.length === 0 ? (
        <p className="mt-2 text-base text-muted">Henüz boş. Programdan bir konuşma seç, saat sırasıyla burada birikir.</p>
      ) : (
        <ol className="mt-3 grid gap-1">
          {chosen.map(({ slot, hall }) => {
            const session = (slot as Talks)[hall];
            const clash = clashes.includes(slot.start);
            return (
              <li key={pickKey(slot, hall)} className={cn("flex items-center gap-3 rounded-lg py-1 ps-3 pe-1", clash ? "bg-warning-wash" : "bg-page")}>
                <time className="text-small text-muted tabular-nums">{slot.start}</time>
                <span className="min-w-0 flex-1 py-1">
                  <span className="block text-small font-medium text-strong">{session.title}</span>
                  <span className="block text-micro text-muted">{HALLS[hall]}</span>
                </span>
                <button type="button" aria-label={`${session.title} Konuşmasını Günümden Çıkar`} onClick={() => onRemove(pickKey(slot, hall))} className="grid size-11 shrink-0 place-items-center rounded-md text-muted transition-colors hover:text-strong">
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <p role="status" className={cn("mt-3 flex items-start gap-2 text-small", clashes.length ? "text-warning" : "sr-only")}>
        {clashes.length ? (
          <>
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>Saat {new Intl.ListFormat("tr-TR").format(clashes)} için iki salondan da seçtin. Aynı anda ikisine giremezsin, birini bırak.</span>
          </>
        ) : null}
      </p>
    </aside>
  );
}

export function Programme({ now, focus }: { now: string | null; /** Start time shown in the poster. */ focus: string }) {
  const [picks, setPicks] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (key: string) =>
    setPicks((old) => {
      const next = new Set(old);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  const cols = "md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)]";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
      <div>
        <div aria-hidden className={cn("hidden gap-3 border-b border-line pb-2 text-small font-semibold text-strong md:grid", cols)}>
          <span>Saat</span>
          {HALL_KEYS.map((hall) => (
            <span key={hall}>{HALLS[hall]}</span>
          ))}
        </div>
        <ol aria-label="Saat Saat Program">
          {PROGRAMME.map((slot) => {
            const phase = phaseOf(slot, now);
            const clash = HALL_KEYS.every((hall) => picks.has(pickKey(slot, hall)));
            return (
              <li
                key={slot.start}
                data-now={phase === "now" || undefined}
                aria-current={phase === "now" ? "time" : undefined}
                className={cn("grid gap-x-3 gap-y-2 border-b border-line-soft py-3", cols, phase === "now" && "-mx-3 rounded-xl bg-primary-wash px-3")}
              >
                <p className={cn("flex items-center gap-2 text-base tabular-nums md:block md:pt-1", slot.start === focus ? "font-semibold text-primary-ink" : "text-muted")}>
                  <time>{slot.start}</time>
                  {phase === "now" ? <span className="rounded-full bg-page px-2 py-0.5 text-micro font-semibold text-primary-ink md:mt-1 md:inline-block">Şimdi</span> : null}
                </p>
                {"shared" in slot ? (
                  <p className="flex items-center gap-3 text-base text-muted md:col-span-2">
                    {slot.shared.title}
                    <span aria-hidden className="h-px flex-1 bg-line" />
                    <span className="text-small tabular-nums">{atTime(slot.end)} biter</span>
                  </p>
                ) : (
                  HALL_KEYS.map((hall) => <TalkButton key={hall} slot={slot} hall={hall} picked={picks.has(pickKey(slot, hall))} clash={clash} muted={phase === "past"} onToggle={() => toggle(pickKey(slot, hall))} />)
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <MyDay picks={picks} onRemove={toggle} />
    </div>
  );
}
