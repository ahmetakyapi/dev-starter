import { ArrowUpRight, Monitor, MousePointerClick, Pause, Play, Smartphone, Tablet } from "lucide-react";
import { AnimatePresence, m, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { COVER_PICKS, EXAMPLES, KINDS, type Example } from "../examples/catalog";
import { OWN_PALETTE } from "../examples/palettes";
import { DEVICES, DeviceFrame, type Device } from "../examples/Frame";

/**
 * The live stage: real examples of the catalog, one after another, at device size.
 * What the visitor does here (example, device, theme, palette) happens in the example
 * itself, not in a picture of it. A large picture stands in while the live document
 * loads and during a step; on a phone the picture stays and opens the example.
 */
const PICKS = COVER_PICKS.map((id) => EXAMPLES.find((e) => e.id === id)!);
const DEVICE_ICONS = { phone: Smartphone, tablet: Tablet, desktop: Monitor };
const STEP_MS = 7000;
/** Screenshots and tests need a page that holds still. */
const AUTOMATED = typeof navigator !== "undefined" && navigator.webdriver === true;

export const STAGE_CSS = `
.cv-bar { transform-origin: 0 50%; animation: cv-bar ${STEP_MS}ms linear both; }
.cv-stage[data-paused] .cv-bar { animation-play-state: paused; }
@keyframes cv-bar { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .cv-bar { animation: none; } }`;

export const exampleHref = (example: Example) => href(`${KINDS[example.kind].slug}--overview`, `example=${example.id}`);
const picture = (example: Example, theme: string) => `/thumbs/l/${example.id}-${theme}.webp`;

/** A live document on this page costs about what the page costs: only where it can be used. */
function useLive(near: boolean) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (live || !near || !window.matchMedia("(min-width: 768px)").matches) return;
    const timer = window.setTimeout(() => setLive(true), 600);
    return () => window.clearTimeout(timer);
  }, [live, near]);
  return [live, setLive] as const;
}

export function CoverStage({ theme, palette }: { theme: string; palette: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const near = useInView(root, { margin: "200px" });
  const visible = useInView(root, { amount: 0.4 });
  const [index, setIndex] = useState(0);
  const [device, setDevice] = useState<Device>("desktop");
  const [shown, setShown] = useState("");
  /** The picture that has finished its entrance: a quick live document does not cut it short. */
  const [arrived, setArrived] = useState(PICKS[0].id);
  const [trying, setTrying] = useState(false);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [live, setLive] = useLive(near);

  const example = PICKS[index];
  const canPlay = !reduce && !AUTOMATED;
  const playing = canPlay && !stopped;
  const drawn = live && shown === example.storyId && arrived === example.id;
  // The pictures are taken in each example's own colour, at desktop size.
  const covered = !drawn && device === "desktop";
  // Until the first live document is drawn the picture stays, whatever colour is chosen meanwhile.
  const pictured = !live || !shown || palette === OWN_PALETTE;
  // The live document changes behind the picture, once the picture covers it: switching at once
  // showed the document's loading skeleton while the picture was still rising.
  const behind = (covered && PICKS.find((pick) => pick.id === arrived)) || example;

  useEffect(() => {
    for (const next of [PICKS[(index + 1) % PICKS.length]]) new Image().src = picture(next, theme);
  }, [index, theme]);

  useEffect(() => {
    if (!trying) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTrying(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [trying]);

  const go = (next: number, byVisitor = true) => {
    const to = (next + PICKS.length) % PICKS.length;
    if (byVisitor) setStopped(true);
    setTrying(false);
    setIndex(to);
    if (device !== "desktop") setArrived(PICKS[to].id);
    const tab = tabs.current?.children[to] as HTMLElement | undefined;
    if (tab && tabs.current) tabs.current.scrollTo({ left: tab.offsetLeft - (tabs.current.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div
      ref={root}
      className="cv-stage grid grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface p-2.5 sm:gap-4 sm:rounded-2xl sm:p-4"
      data-paused={held || trying || !visible || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => {
        setHeld(false);
        setTrying(false);
      }}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <style href="cv-stage" precedence="default">
        {STAGE_CSS}
      </style>
      <div className="flex min-w-0 items-center gap-3 px-1.5 sm:px-0">
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.div
              key={example.id}
              data-stage-title
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18 }}
              transition={{ duration: 0.36, ease: EASE }}
              className="flex min-w-0 items-baseline gap-2.5 py-1 sm:px-2"
            >
              <span className="truncate text-read font-semibold text-strong sm:text-title">{example.name}</span>
              <span className="shrink-0 text-base text-muted">{KINDS[example.kind].one}</span>
            </m.div>
          </AnimatePresence>
        </div>
        <SegmentedControl
          aria-label="Cihaz"
          value={device}
          onValueChange={(next) => {
            setDevice(next);
            setStopped(true);
            setLive(true);
          }}
          className="max-md:hidden"
          options={(["desktop", "tablet", "phone"] as const).map((key) => {
            const Icon = DEVICE_ICONS[key];
            return {
              value: key,
              label: (
                <span className="flex items-center gap-1.5">
                  <Icon aria-hidden className="size-4" />
                  <span className="max-lg:sr-only">{DEVICES[key].name}</span>
                </span>
              ),
            };
          })}
        />
        <a
          href={exampleHref(example)}
          target="_top"
          aria-label={`Örneği Aç: ${example.name}`}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-overlay px-4 text-base font-medium text-strong shadow-raised transition-[scale] active:scale-[0.97]"
        >
          Örneği Aç <ArrowUpRight aria-hidden className="size-4 text-muted" />
        </a>
      </div>

      <div className="group/view relative isolate aspect-[16/10] overflow-hidden rounded-md sm:rounded-lg">
        {live ? (
          <div className="absolute inset-0" inert={!trying}>
            <DeviceFrame storyId={behind.storyId} title={example.name} device={device} theme={theme} palette={palette} onSwipe={(by) => go(index + by)} onShown={setShown} />
          </div>
        ) : null}
        <AnimatePresence initial={false}>
          {covered ? (
            <m.div
              key={example.id}
              aria-hidden
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0% round 28px)", scale: 1.04 }}
              animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
              exit={{ opacity: 0 }}
              onAnimationComplete={() => setArrived(example.id)}
              transition={{ duration: reduce ? 0.2 : 0.72, ease: EASE, opacity: { duration: 0.28 } }}
              className="absolute inset-0 grid place-items-center overflow-hidden bg-page"
            >
              {pictured ? (
                <img src={picture(example, theme)} alt="" width={1440} height={900} decoding="async" fetchPriority={index === 0 ? "high" : "auto"} className="block size-full object-cover object-top" />
              ) : (
                <span className="grid size-full place-content-center bg-primary-wash text-center font-display text-[clamp(2rem,6vw,5rem)] leading-none font-semibold tracking-[-0.04em] text-primary-ink">{example.name}</span>
              )}
            </m.div>
          ) : null}
        </AnimatePresence>
        {live ? (
          trying ? null : (
            <button
              type="button"
              onClick={() => {
                setTrying(true);
                setStopped(true);
              }}
              className="absolute inset-0 z-10 grid cursor-pointer place-items-end justify-items-center rounded-[inherit] pb-5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-line-focus"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-strong px-4 py-2.5 text-base font-medium text-page shadow-floating transition-[opacity,translate] duration-300 ease-brand pointer-fine:translate-y-3 pointer-fine:opacity-0 group-hover/view:translate-y-0 group-hover/view:opacity-100 group-has-[button:focus-visible]/view:translate-y-0 group-has-[button:focus-visible]/view:opacity-100">
                <MousePointerClick aria-hidden className="size-4" /> Tıkla ve Dene
              </span>
            </button>
          )
        ) : (
          <a href={exampleHref(example)} target="_top" tabIndex={-1} aria-hidden className="absolute inset-0 z-10" />
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <div ref={tabs} role="group" aria-label="Sahnedeki Örnek" className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {PICKS.map((pick, i) => {
            const on = i === index;
            return (
              <button
                key={pick.id}
                type="button"
                aria-pressed={on}
                onClick={() => go(i)}
                className={cn("relative min-h-11 shrink-0 grow overflow-hidden rounded-lg px-3.5 text-start text-base whitespace-nowrap transition-colors", on ? "bg-overlay font-medium text-strong shadow-raised" : "text-muted hover:text-strong")}
              >
                {pick.name}
                {on && playing ? <span key={index} aria-hidden onAnimationEnd={() => go(index + 1, false)} className="cv-bar absolute inset-x-0 bottom-0 h-0.5 bg-primary" /> : null}
              </button>
            );
          })}
        </div>
        {canPlay ? (
          <button
            type="button"
            onClick={() => setStopped((now) => !now)}
            aria-label={stopped ? "Sahneyi Oynat" : "Sahneyi Durdur"}
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-overlay hover:text-strong [&_svg]:size-4"
          >
            {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
          </button>
        ) : null}
      </div>
    </div>
  );
}

