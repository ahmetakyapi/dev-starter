"use client";

import { ButtonLink } from "@/components/ui/Button";
import { HALLS, PROGRAMME, type Slot } from "./_event-data";
import { Harbour } from "./_event-harbour";

/**
 * First screen of the event page. The hour slider is the signature control: it
 * moves the light over the harbour and says what is on in each hall.
 */

const talk = (slot: Slot) =>
  "shared" in slot
    ? [{ place: "İki Salon Birlikte", title: slot.shared.title, who: undefined }]
    : (["main", "lab"] as const).map((hall) => ({ place: HALLS[hall], title: slot[hall].title, who: slot[hall].who }));

export function Poster({ hour, onHourChange, current, action }: { hour: number; onHourChange: (hour: number) => void; current?: Slot; action: { href: string; action: string; note: string } }) {
  const slot = PROGRAMME[hour];
  const t = hour / (PROGRAMME.length - 1);

  return (
    <section aria-labelledby="event-title" className="event-poster">
      <style href="event-poster" precedence="default">{`
        .event-poster { background: linear-gradient(180deg, color-mix(in oklab, var(--primary) 22%, var(--page-bg)), color-mix(in oklab, var(--primary) 7%, var(--page-bg)) 80%); }
        .event-hour { appearance: none; width: 100%; height: 2.75rem; background: transparent; cursor: ew-resize; }
        .event-hour::-webkit-slider-runnable-track { height: 6px; border-radius: 99px; background: linear-gradient(90deg, var(--primary) var(--at), var(--line-strong) var(--at)); }
        .event-hour::-moz-range-track { height: 6px; border-radius: 99px; background: var(--line-strong); }
        .event-hour::-moz-range-progress { height: 6px; border-radius: 99px; background: var(--primary); }
        .event-hour::-webkit-slider-thumb { appearance: none; margin-top: -11px; width: 28px; height: 28px; border-radius: 99px; background: var(--page-bg); border: 6px solid var(--primary); box-shadow: var(--shadow-md); }
        .event-hour::-moz-range-thumb { width: 16px; height: 16px; border-radius: 99px; background: var(--page-bg); border: 6px solid var(--primary); }
        .event-hour:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; border-radius: 99px; }
      `}</style>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 md:px-6 md:pt-12 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-lead font-medium text-strong md:text-title">17 Nisan 2027 · İzmir Liman Ambarı</p>
          <h1 id="event-title" className="mt-2 text-[clamp(2.75rem,8.4vw,6.5rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance text-strong">
            Kıyı Tasarım Günü
          </h1>
        </div>
        <div className="flex max-w-xs shrink-0 flex-col items-start gap-3 lg:pb-2">
          <p className="text-read text-strong">Arayüz, yazı ve araştırma üzerine tek günlük buluşma. 09:00 ile 17:00 arası, iki salonda.</p>
          <ButtonLink variant="primary" size="lg" href={action.href}>
            {action.action}
          </ButtonLink>
          <p className="text-small text-strong">{action.note}</p>
          {current ? <p className="text-base font-medium text-strong">Şu an: {talk(current).map((x) => x.title).join(" ve ")}</p> : null}
        </div>
      </div>

      <div className="-mt-2 h-60 md:h-80 lg:-mt-12 lg:h-[24rem]">
        <Harbour t={t} />
      </div>

      <div className="border-b border-line bg-page">
        <div className="mx-auto grid w-full max-w-6xl gap-x-10 gap-y-3 px-4 py-5 md:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <div>
            <label htmlFor="event-hour" className="flex items-baseline justify-between gap-3 text-base font-medium text-strong">
              Günü Saat Saat Gez
              <span className="text-heading tabular-nums">{slot.start}</span>
            </label>
            <input
              id="event-hour"
              type="range"
              min={0}
              max={PROGRAMME.length - 1}
              value={hour}
              onChange={(e) => onHourChange(Number(e.currentTarget.value))}
              aria-valuetext={`${slot.start}: ${talk(slot).map((x) => x.title).join(", ")}`}
              className="event-hour"
              style={{ "--at": `${t * 100}%` } as React.CSSProperties}
            />
            <p aria-hidden className="flex justify-between text-micro text-muted tabular-nums">
              <span>Sabah</span>
              <span>Öğle</span>
              <span>Kapanış</span>
            </p>
          </div>
          <dl className="grid min-h-20 content-center gap-x-6 gap-y-2 sm:grid-cols-2">
            {talk(slot).map((x) => (
              <div key={x.place} className={"shared" in slot ? "sm:col-span-2" : undefined}>
                <dt className="text-small text-muted">{x.place}</dt>
                <dd className="text-read font-medium text-balance text-strong">{x.title}</dd>
                {x.who ? <dd className="text-small text-muted">{x.who}</dd> : null}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
