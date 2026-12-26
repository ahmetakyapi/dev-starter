"use client";

import { Bell, Bus, CalendarDays, CheckCheck, PenLine, SendHorizontal, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { DeviceFrame, DeviceRow } from "@/components/ui/device-frame";

export type SendCopy = {
  teacher: string;
  heading: string;
  send: string;
  status: string;
  day: string;
  app: string;
  hint: string;
  rowLabel: string;
  messages: readonly { chip: string; icon: string; title: string; body: string; time: string }[];
  parents: readonly string[];
};

const ICONS: Record<string, LucideIcon> = { bus: Bus, pen: PenLine, calendar: CalendarDays };

function Notice({ copy, index, latest }: { copy: SendCopy; index: number; latest?: boolean }) {
  const message = copy.messages[index];
  const Icon = ICONS[message.icon] ?? Bell;
  return (
    <div className={`rounded-lg p-2.5 text-left shadow-raised ${latest ? "bg-overlay" : "bg-overlay/60"}`}>
      <p className="flex items-center gap-1.5 text-micro text-muted">
        <span className="grid size-4 place-items-center rounded-sm bg-primary text-on-primary">
          <Icon aria-hidden className="size-2.5" />
        </span>
        {copy.app}
        <span className="ml-auto tabular-nums">{message.time}</span>
      </p>
      <p className="mt-1.5 text-small leading-tight font-semibold text-strong">{message.title}</p>
      <p className="mt-0.5 text-micro leading-snug text-body">{message.body}</p>
    </div>
  );
}

/**
 * The product's promise as one gesture: the teacher sends once and the same
 * notice lands on every parent's lock screen. It opens with the first notice
 * delivered and the second one picked, so the first press already shows something new.
 */
export function SchoolSend({ copy }: { copy: SendCopy }) {
  const [pick, setPick] = useState(Math.min(1, copy.messages.length - 1));
  const [{ log, sent }, setSent] = useState<{ log: readonly number[]; sent: number }>({ log: [0], sent: 0 });
  const delivered = log[0];
  return (
    <div className="school contents">
      <style href="hero-school" precedence="default">{`
        .school-screen { background: linear-gradient(color-mix(in oklab, var(--primary) 34%, var(--page-bg)), color-mix(in oklab, var(--chart-5) 28%, var(--page-bg))); }
        .school-drop { animation: school-drop var(--duration-slow, .5s) cubic-bezier(.22,1,.36,1) both; }
        @keyframes school-drop { from { opacity: 0; transform: translateY(-1.5rem) scale(.96); } }
        @media (prefers-reduced-motion: reduce) { .school-drop { animation: none; } }
      `}</style>
      <form
        className="order-2 w-full self-start rounded-xl bg-on-brand/10 p-4 text-left ring-1 ring-on-brand/20 ring-inset lg:order-none lg:col-start-1 lg:row-start-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSent((now) => ({ log: [pick, ...now.log.filter((i) => i !== pick)], sent: now.sent + 1 }));
        }}
      >
        <p className="text-small text-on-brand/75">{copy.teacher}</p>
        <fieldset className="mt-2">
          <legend className="sr-only">{copy.heading}</legend>
          <div className="flex flex-wrap gap-2">
            {copy.messages.map((message, i) => (
              <label key={message.chip} className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-small font-medium text-on-brand ring-1 ring-on-brand/35 ring-inset hover:bg-on-brand/10 has-checked:bg-on-brand has-checked:text-chart-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-on-brand">
                <input type="radio" name="school-message" className="sr-only" checked={i === pick} onChange={() => setPick(i)} />
                {message.chip}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-3 min-h-12 rounded-md bg-chart-ink/35 px-3 py-2 text-small text-on-brand">{copy.messages[pick].body}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-on-brand px-5 text-base font-medium text-chart-ink outline-none hover:bg-on-brand/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-on-brand active:translate-y-px">
            {copy.send}
            <SendHorizontal aria-hidden className="size-4" />
          </button>
          <p role="status" className="flex items-center gap-1.5 text-small text-on-brand/80">
            <CheckCheck aria-hidden className="size-4" />
            {`${copy.messages[delivered].chip}: ${copy.status}`}
          </p>
        </div>
        <p className="mt-2 text-micro text-on-brand/65">{copy.hint}</p>
      </form>

      <div className="order-3 h-[25rem] min-w-0 self-end overflow-hidden lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-[36rem]">
        <DeviceRow label={copy.rowLabel} className="items-start pt-6 lg:pt-12">
          {copy.parents.map((parent, p) => (
            <DeviceFrame key={parent} size={p === 1 ? 266 : 236} time="07.44">
              <div className="school-screen -mt-px h-full px-3 pt-4 pb-8">
                <p className="text-center text-display leading-none font-semibold text-strong tabular-nums">07.44</p>
                <p className="mt-1 text-center text-micro text-body">{copy.day}</p>
                <p className="mt-2 mb-3 text-center text-small font-medium text-strong">{parent}</p>
                <div className="grid gap-2">
                  <div key={sent} className="school-drop" style={{ animationDelay: `${p * 0.18}s` }}>
                    <Notice copy={copy} index={delivered} latest />
                  </div>
                  {log.slice(1, 3).map((i) => (
                    <Notice key={i} copy={copy} index={i} />
                  ))}
                </div>
              </div>
            </DeviceFrame>
          ))}
        </DeviceRow>
      </div>
    </div>
  );
}
