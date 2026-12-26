"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { BentoScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { clock, HOURS, isDay, isOpen, monthlyWaste, usefulKw, wastedKw } from "./office";
import { OfficeBuilding } from "./OfficeBuilding";

type Id = BentoScene["leaks"][number]["id"];
const BEAT = 420;
/** Where the pin of each line sits on the drawing, in per cent of its box. */
const PIN: Record<Id, string> = { roof: "right-3 top-[17%] sm:right-auto sm:left-[71%] sm:top-[9%]", floor: "right-3 top-[53%] sm:left-[73%] sm:right-auto" };
const MONEY = new Intl.NumberFormat("tr-TR");

/**
 * The headline, playable: the visitor drags the hour. By day everything is on and nothing looks
 * wrong; after closing time the building goes dark and the two forgotten lines are all that is
 * left. Switching them off empties the night half of the chart and the monthly loss.
 */
export function OfficeNight({ scene, children }: { scene: BentoScene; children: ReactNode }) {
  const [hour, setHour] = useState(22);
  const [off, setOff] = useState<readonly Id[]>([]);
  const [playing, setPlaying] = useState(false);
  const on = scene.leaks.filter(({ id }) => !off.includes(id));
  const waste = wastedKw(hour, on);
  const total = usefulKw(hour) + waste;
  const loss = monthlyWaste(on, scene.tariff);
  const day = isDay(hour);
  const state = isOpen(hour) ? scene.states.busy : waste > 0 ? scene.states.leaking : scene.states.empty;
  const peak = Math.max(...HOURS.map((h) => usefulKw(h) + wastedKw(h, scene.leaks)));

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setHour((h) => (h + 1) % 24), BEAT);
    // One day, then it rests on the hour that tells the story.
    const end = setTimeout(() => setPlaying(false), BEAT * 24 + 40);
    return () => {
      clearInterval(timer);
      clearTimeout(end);
    };
  }, [playing]);

  return (
    <div className="mx-auto grid w-full max-w-6xl grow gap-4 px-4 pt-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:grid-rows-[1fr_auto] lg:gap-x-8">
      <div className="min-w-0 self-center py-2">{children}</div>

      <div data-day={day || undefined} className="office relative isolate flex min-w-0 flex-col overflow-clip rounded-xl lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="office-stars" aria-hidden />
        <div className="office-orb" aria-hidden />
        <div className="relative z-10 p-4 sm:p-6">
          <p className="office-soft text-base">{scene.place}</p>
          <p className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
            <span className="text-display font-semibold tabular-nums sm:text-hero">{clock(hour)}</span>
            <span role="status" className="text-read font-medium">{state}</span>
          </p>
        </div>

        <div className="relative mt-auto aspect-[640/470] w-full max-sm:-mt-10 lg:mx-auto lg:max-w-[44rem]">
          <OfficeBuilding hour={hour} roof={on.some(({ id }) => id === "roof")} floor={on.some(({ id }) => id === "floor")} className="absolute inset-0 size-full overflow-visible" />
          {isOpen(hour)
            ? null
            : on.map((leak) => (
                <button key={leak.id} type="button" onClick={() => setOff((old) => [...old, leak.id])} className={cn("office-pin absolute flex min-h-11 items-center gap-2.5 rounded-full bg-overlay py-1.5 pr-4 pl-3 text-left shadow-floating", PIN[leak.id])}>
                  <span aria-hidden className="office-dot size-2.5 rounded-full bg-warning-fill" />
                  <span className="leading-tight">
                    <span className="block text-base font-semibold whitespace-nowrap text-strong">{leak.action}</span>
                    <span className="block text-small whitespace-nowrap text-muted tabular-nums max-sm:sr-only">
                      {leak.name}, {leak.kw} kW
                    </span>
                  </span>
                </button>
              ))}
        </div>

        <div className="relative z-10 m-3 -mt-1 flex items-end gap-3 rounded-lg bg-overlay p-3 shadow-raised sm:gap-4 sm:p-4">
          <button type="button" aria-label={playing ? scene.stop : scene.play} onClick={() => setPlaying((now) => !now)} className="mb-3 grid size-11 shrink-0 place-items-center rounded-full bg-primary-wash text-primary-ink hover:bg-primary-soft">
            {playing ? <Pause aria-hidden className="size-5" /> : <Play aria-hidden className="size-5 translate-x-px" />}
          </button>
          <div className="relative min-w-0 flex-1">
            <div aria-hidden className="flex h-16 items-end gap-[3px] sm:gap-1">
              {HOURS.map((h) => {
                const lost = wastedKw(h, scene.leaks);
                return (
                  <span key={h} data-now={h === hour || undefined} className="office-bar relative flex h-full flex-1 flex-col justify-end">
                    <span className="office-lost" data-off={wastedKw(h, on) === 0 || undefined} style={{ height: `${(wastedKw(h, on) / peak) * 100}%` }} hidden={lost === 0} />
                    <span className="office-used" style={{ height: `${(usefulKw(h) / peak) * 100}%` }} />
                  </span>
                );
              })}
            </div>
            <div aria-hidden className="mt-2.5 flex justify-between text-small text-muted tabular-nums">
              {["00", "06", "12", "18", "24"].map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={23}
              value={hour}
              aria-label={scene.slider}
              aria-valuetext={`${clock(hour)}, ${total} kW, ${state}`}
              onChange={(event) => {
                setPlaying(false);
                setHour(Number(event.target.value));
              }}
              className="office-range absolute inset-0 size-full cursor-ew-resize touch-pan-y appearance-none rounded-sm bg-transparent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-focus"
            />
          </div>
        </div>
      </div>

      <dl className="grid min-w-0 grid-cols-2 gap-4 lg:col-start-1">
        <div className="flex flex-col justify-between gap-4 rounded-xl bg-surface p-4 sm:p-5">
          <dt className="text-base text-soft">{scene.now}</dt>
          <dd>
            <span className="text-display font-semibold text-strong tabular-nums">{total}</span> <span className="text-read text-muted">kW</span>
            <span className="mt-1 block text-base text-muted">{clock(hour)}</span>
          </dd>
        </div>
        <div className={cn("flex flex-col justify-between gap-4 rounded-xl p-4 transition-colors duration-500 sm:p-5", loss > 0 ? "bg-warning-wash" : "bg-success-wash")}>
          <dt className={cn("text-base", loss > 0 ? "text-warning" : "text-success")}>{scene.waste}</dt>
          <dd>
            <span className="text-display font-semibold whitespace-nowrap text-strong tabular-nums">₺{MONEY.format(loss)}</span>
            {loss > 0 ? (
              <span className="mt-1 block text-base text-soft">{scene.wasteNote}</span>
            ) : (
              <button type="button" onClick={() => setOff([])} className="-mt-1.5 -mb-3 flex min-h-11 items-center gap-1.5 text-base font-medium text-strong underline-offset-4 hover:underline">
                <RotateCcw aria-hidden className="size-4" /> {scene.again}
              </button>
            )}
          </dd>
        </div>
      </dl>
      <style href="hero-office" precedence="default">{CSS}</style>
    </div>
  );
}

const STARS = Array.from({ length: 34 }, (_, i) => `radial-gradient(circle at ${((i * 61.8) % 100).toFixed(1)}% ${((i * i * 7.3) % 58).toFixed(1)}%, var(--on-brand) ${i % 5 ? 0.7 : 1.3}px, transparent ${i % 5 ? 1.3 : 2}px)`).join(", ");

/* The scene owns its sky, so the building reads the same in both themes; the hue is the palette's. */
const CSS = `
.office {
  --night: color-mix(in oklab, var(--primary) 26%, var(--chart-ink));
  --day: color-mix(in oklab, var(--primary) 24%, var(--on-brand));
  --lamp: var(--warning-fill);
  --sky: var(--night); --ink: var(--on-brand);
  --wall: color-mix(in oklab, var(--primary) 34%, color-mix(in oklab, var(--chart-ink) 82%, var(--on-brand)));
  --glass: color-mix(in oklab, var(--night) 74%, var(--chart-ink));
  background-color: var(--sky); color: var(--ink);
  transition: background-color 700ms var(--ease-brand), color 300ms;
}
.office[data-day] { --sky: var(--day); --ink: var(--chart-ink); --wall: color-mix(in oklab, var(--primary) 7%, var(--on-brand)); --glass: color-mix(in oklab, var(--primary) 44%, var(--on-brand)); }
.office-soft { color: color-mix(in oklab, var(--ink) 78%, var(--sky)); }
.office svg * { transition: fill 700ms var(--ease-brand), opacity 500ms var(--ease-brand); }
.o-far { fill: color-mix(in oklab, var(--sky) 90%, var(--ink)); }
.o-ground { fill: color-mix(in oklab, var(--sky) 76%, var(--chart-ink)); }
.o-front { fill: var(--wall); }
.o-side { fill: color-mix(in oklab, var(--wall) 76%, var(--chart-ink)); }
.o-ledge { fill: color-mix(in oklab, var(--wall) 82%, var(--on-brand)); }
.office[data-day] .o-ledge { fill: color-mix(in oklab, var(--wall) 74%, var(--primary)); }
.o-line, .o-mullion { fill: color-mix(in oklab, var(--wall) 86%, var(--chart-ink)); }
.o-lobby { fill: color-mix(in oklab, var(--wall) 80%, var(--chart-ink)); }
.o-glass { fill: var(--glass); }
.o-light, .o-lobby-light { fill: color-mix(in oklab, var(--lamp) 62%, var(--on-brand)); }
.o-shade { fill: color-mix(in oklab, var(--lamp) 55%, var(--chart-ink)); }
.o-inside, .o-lobby-light { opacity: 0; transition-delay: inherit; }
.o-pane[data-lit] .o-inside { opacity: 1; }
.office[data-day] .o-pane[data-lit] .o-light { fill: color-mix(in oklab, var(--lamp) 26%, var(--on-brand)); }
.office[data-day] .o-shade { fill: color-mix(in oklab, var(--primary) 62%, var(--on-brand)); }
.o-pane[data-hot] .o-light { fill: color-mix(in oklab, var(--lamp) 88%, var(--on-brand)); }
.o-lobby-light[data-on] { opacity: .5; }
.o-metal { fill: color-mix(in oklab, var(--wall) 64%, var(--on-brand)); }
.o-metal-2 { fill: color-mix(in oklab, var(--wall) 58%, var(--chart-ink)); }
.o-metal-3 { fill: color-mix(in oklab, var(--wall) 40%, var(--chart-ink)); }
.o-hot { fill: var(--lamp); }
.o-tree { fill: color-mix(in oklab, var(--primary) 46%, color-mix(in oklab, var(--sky) 60%, var(--chart-ink))); }
.office-heat path { fill: none; stroke: var(--lamp); stroke-width: 3; stroke-linecap: round; opacity: .7; }
.office-stars { position: absolute; inset: 0; opacity: 1; transition: opacity 700ms;
  background-image: ${STARS}; background-repeat: no-repeat; mask-image: linear-gradient(var(--chart-ink), transparent 60%); -webkit-mask-image: linear-gradient(var(--chart-ink), transparent 60%); }
@media (max-width: 40rem) { .office-stars { top: 7.5rem; } } /* The text fills the top of a narrow card: a star on it reads as an accent. */
.office[data-day] .office-stars { opacity: 0; }
.office-orb { --moon: color-mix(in oklab, var(--lamp) 14%, var(--on-brand)); --crater: color-mix(in oklab, var(--moon) 86%, var(--night)); position: absolute; top: 1.5rem; right: 1.5rem; width: clamp(2.5rem, 6vw, 3.75rem); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 34% 36%, var(--crater) 15%, transparent 16%), radial-gradient(circle at 64% 60%, var(--crater) 20%, transparent 21%), radial-gradient(circle at 62% 24%, var(--crater) 8%, transparent 9%), var(--moon); box-shadow: 0 0 0 .75rem color-mix(in oklab, var(--on-brand) 7%, transparent); transition: background-color 700ms, scale 700ms var(--ease-brand); }
.office[data-day] .office-orb { background: var(--lamp); scale: 1.15; }
.office-used { border-radius: 2px; background: color-mix(in oklab, var(--primary) 34%, var(--overlay)); }
.office-lost { border-radius: 2px 2px 0 0; margin-bottom: 1px; background: color-mix(in oklab, var(--warning-fill) 70%, var(--overlay)); transition: height 600ms var(--ease-brand); }
.office-bar[data-now] .office-used { background: var(--primary); }
.office-bar[data-now] .office-lost { background: var(--warning-fill); }
.office-bar[data-now]::after { content: ""; position: absolute; left: 50%; bottom: -.5rem; width: 1rem; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; border: 3px solid var(--overlay); background: var(--primary); box-shadow: var(--shadow-raised); }
.office-range::-webkit-slider-thumb { appearance: none; width: 1.75rem; height: 4rem; background: transparent; }
.office-range::-moz-range-thumb { width: 1.75rem; height: 4rem; border: 0; background: transparent; }
.office-pin { transition: translate 200ms var(--ease-brand); }
@media (prefers-reduced-motion: no-preference) {
  .office-fan { animation: office-spin 1.1s linear infinite; }
  .office-heat path { animation: office-rise 2.4s ease-in-out infinite; }
  .office-heat path:nth-child(2) { animation-delay: -.8s; }
  .office-heat path:nth-child(3) { animation-delay: -1.6s; }
  .office-dot { animation: office-pulse 1.8s ease-in-out infinite; }
}
@keyframes office-spin { to { rotate: 1turn; } }
@keyframes office-rise { 0% { opacity: 0; translate: 0 6px; } 45% { opacity: .75; } 100% { opacity: 0; translate: 0 -8px; } }
@keyframes office-pulse { 50% { opacity: .35; } }
`;
