import { ArrowUpRight, ChevronLeft, ChevronRight, Monitor, MousePointerClick, Pause, Play, Smartphone, Tablet } from "lucide-react";
import { AnimatePresence, m, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DeviceFrame as Phone } from "@/components/ui/device-frame";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { COVER_PICKS, EXAMPLES, KINDS, type Example } from "../examples/catalog";
import { OWN_PALETTE } from "../examples/palettes";
import { WindowBar } from "../examples/Chrome";
import { DEVICES, DeviceFrame, type Device } from "../examples/Frame";
import { Thumb } from "../examples/Gallery";

/**
 * The live stage: real examples of the catalog, one after another, at device size.
 * What the visitor does here (example, device, theme, palette) happens in the example
 * itself, not in a picture of it. A large picture stands in while the live document
 * loads and during a step. A phone gets phones: the same examples at phone width, swiped
 * from one to the next; pressing one opens it. The strip below shows where each step leads.
 */
const PICKS = COVER_PICKS.map((id) => EXAMPLES.find((e) => e.id === id)!);
const DEVICE_ICONS = { phone: Smartphone, tablet: Tablet, desktop: Monitor };
/** The address each product would live at, for the browser bar. */
const SITES: Record<string, string> = {
  "hero-vista": "yamacfilm.example",
  "screen-traffic": "olcek.example/trafik",
  "landing-product": "lumenev.example/ada-2",
  "hero-devices": "velim.example",
  "screen-ai-chat": "yorunge.example/sohbet",
  "project-portal": "kuzeyova.example/ariza",
};
const STEP_MS = 7000;
/** Screenshots and tests need a page that holds still. */
const AUTOMATED = typeof navigator !== "undefined" && navigator.webdriver === true;

export const STAGE_CSS = `
.cv-bar { transform-origin: 0 50%; animation: cv-bar ${STEP_MS}ms linear both; }
.cv-stage[data-paused] .cv-bar { animation-play-state: paused; }
@keyframes cv-bar { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .cv-bar { animation: none; } }`;

const ICON_BUTTON = "grid size-11 shrink-0 place-items-center rounded-full text-muted transition-[background-color,color,scale] hover:bg-overlay hover:text-strong active:scale-[0.95] [&_svg]:size-4.5";

export const exampleHref = (example: Example) => href(`${KINDS[example.kind].slug}--overview`, `example=${example.id}`);
const picture = (example: Example, theme: string) => `/thumbs/l/${example.id}-${theme}.webp`;

const NARROW = "(max-width: 767px)";
function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}

/** The phones, side by side. A finger scrolls them natively; the step the visitor lands on is reported. */
function PhoneReel({ index, theme, onSwipe }: { index: number; theme: string; onSwipe: (to: number) => void }) {
  const reduce = useReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  const byHand = useRef(false);
  const first = useRef(true);
  const centre = (node: HTMLElement) => node.offsetLeft + node.offsetWidth / 2;

  useEffect(() => {
    const list = row.current;
    const item = list?.children[index] as HTMLElement | undefined;
    if (!list || !item || byHand.current) return;
    list.scrollTo({ left: centre(item) - list.clientWidth / 2, behavior: reduce || first.current ? "auto" : "smooth" });
    first.current = false;
  }, [index, reduce]);

  return (
    <div
      ref={row}
      onTouchStart={() => (byHand.current = true)}
      onScroll={(e) => {
        if (!byHand.current) return;
        const list = e.currentTarget;
        const middle = list.scrollLeft + list.clientWidth / 2;
        const distance = [...list.children].map((node) => Math.abs(centre(node as HTMLElement) - middle));
        const nearest = distance.indexOf(Math.min(...distance));
        if (nearest !== index) onSwipe(nearest);
      }}
      // The strip and the timer move the row again once the finger's own scroll has settled.
      onScrollEnd={() => (byHand.current = false)}
      className="relative -mx-2.5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[calc(50%-7.5rem)] pt-1 pb-6 [scrollbar-width:none]"
    >
      {PICKS.map((pick, i) => (
        <a
          key={pick.id}
          href={exampleHref(pick)}
          target="_top"
          tabIndex={-1}
          aria-hidden
          className={cn("shrink-0 snap-center transition-[scale,opacity] duration-300 ease-brand motion-reduce:transition-none", i === index ? "" : "scale-[0.93] opacity-60")}
        >
          <Phone size={240}>
            <img src={`/thumbs/p/${pick.id}-${theme}.webp`} alt="" width={600} height={1274} loading={i < 2 ? "eager" : "lazy"} decoding="async" className="block size-full object-cover object-top" />
          </Phone>
        </a>
      ))}
    </div>
  );
}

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
  const narrow = useNarrow();
  const framed = device === "desktop";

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
      // Never taller than the window: the screen and the strip that changes it are seen together.
      className="cv-stage mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface p-2.5 sm:gap-4 sm:rounded-2xl sm:p-4 md:max-w-[max(44rem,calc((100svh-17.5rem)*1.6))]"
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
        <div className="flex shrink-0 items-center">
          <button type="button" onClick={() => go(index - 1)} aria-label="Önceki Örnek" className={cn(ICON_BUTTON, "max-md:hidden")}>
            <ChevronLeft aria-hidden />
          </button>
          {canPlay ? (
            <button type="button" onClick={() => setStopped((now) => !now)} aria-label={stopped ? "Sahneyi Oynat" : "Sahneyi Durdur"} className={ICON_BUTTON}>
              {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
            </button>
          ) : null}
          <button type="button" onClick={() => go(index + 1)} aria-label="Sonraki Örnek" className={cn(ICON_BUTTON, "max-md:hidden")}>
            <ChevronRight aria-hidden />
          </button>
        </div>
        <a
          href={exampleHref(example)}
          target="_top"
          aria-label={`Örneği Aç: ${example.name}`}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-overlay px-4 text-base font-medium text-strong shadow-raised transition-[scale] active:scale-[0.97]"
        >
          Örneği Aç <ArrowUpRight aria-hidden className="size-4 text-muted" />
        </a>
      </div>

      {narrow ? (
        <PhoneReel
          index={index}
          theme={theme}
          onSwipe={(to) => go(to)}
        />
      ) : (
      <div className={cn("relative rounded-lg transition-shadow duration-300", framed && "overflow-hidden shadow-floating ring-1 ring-line")}>
        {/* The bar gives its place to the taller devices, so the stage keeps its height. */}
        <WindowBar address={SITES[example.id]} className={cn("transition-opacity duration-300", !framed && "opacity-0")} />
        <div className={cn("group/view isolate overflow-hidden", framed ? "relative aspect-[16/10]" : "absolute inset-0")}>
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
        {/* Out of the picture while a phone or tablet stands here: keeps the height of the window. */}
        {framed ? null : <div aria-hidden className="aspect-[16/10]" />}
      </div>
      )}

      <div ref={tabs} role="group" aria-label="Sahnedeki Örnek" className="relative -mx-2.5 flex min-w-0 snap-x scroll-px-2.5 gap-1 overflow-x-auto px-2.5 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:grid-cols-6 md:gap-2">
        {PICKS.map((pick, i) => {
          const on = i === index;
          return (
            <button
              key={pick.id}
              type="button"
              aria-pressed={on}
              onClick={() => go(i)}
              className={cn(
                "group/step grid w-32 shrink-0 content-start gap-1.5 rounded-xl p-1.5 text-start transition-[background-color,box-shadow,scale] active:scale-[0.98] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus md:w-auto",
                on ? "bg-overlay shadow-raised" : "hover:bg-surface-raised",
              )}
            >
              <span className={cn("relative block overflow-hidden rounded-lg ring-1 ring-line transition-opacity", on ? "" : "opacity-75 group-hover/step:opacity-100")}>
                <Thumb example={pick} theme={theme} eager className="aspect-[2/1]" />
              </span>
              <span className={cn("truncate px-1 text-small", on ? "font-semibold text-strong" : "text-muted group-hover/step:text-strong")}>{pick.name}</span>
              <span aria-hidden className={cn("mx-1 mb-0.5 block h-0.5 overflow-hidden rounded-full", on && "bg-line")}>
                {on ? <span key={index} onAnimationEnd={playing ? () => go(index + 1, false) : undefined} className={cn("block h-full bg-primary", playing && "cv-bar")} /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
