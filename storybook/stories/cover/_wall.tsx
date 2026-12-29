import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, m, useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FilterChip } from "@/components/ui/chip";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { COVER_PICKS, EXAMPLES, KINDS, type Example, type ExampleKind } from "../examples/catalog";
import { WindowBar } from "../examples/Chrome";
import { PaletteNote, Thumb } from "../examples/Gallery";
import { exampleHref } from "./_stage";

/**
 * All examples as two rows of small browser windows in one carousel. It is moved by hand
 * (finger, trackpad, arrows) and never by itself; a kind chip refills it in place.
 */
const ROWS = 2;
const MIXED_COUNT = 30;
const KIND_KEYS = Object.keys(KINDS) as ExampleKind[];

/** Already on the stage above, or a twin of another picture here. */
const SHOWN = [...COVER_PICKS, "landing-saas"];

/** One of each kind in turn, so the full carousel never shows five sign-in forms side by side. */
const MIXED: Example[] = (() => {
  const queues = KIND_KEYS.map((kind) => EXAMPLES.filter((e) => e.kind === kind && !SHOWN.includes(e.id)));
  const out: Example[] = [];
  for (let i = 0; out.length < MIXED_COUNT; i++) for (const queue of queues) if (queue[i]) out.push(queue[i]);
  return out.slice(0, MIXED_COUNT);
})();

export function ExampleWall({ theme, palette }: { theme: string; palette: string }) {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<ExampleKind | null>(null);
  const { scrollXProgress } = useScroll({ container: scroller });
  const [edge, setEdge] = useState({ start: true, end: false });

  const list = kind ? EXAMPLES.filter((e) => e.kind === kind) : MIXED;
  const count = list.length > 5 ? ROWS : 1;
  const size = Math.ceil(list.length / count);
  const rows = Array.from({ length: count }, (_, r) => list.slice(r * size, (r + 1) * size));

  const measure = () => {
    const node = scroller.current;
    if (!node) return;
    const next = { start: node.scrollLeft < 8, end: node.scrollLeft + node.clientWidth > node.scrollWidth - 8 };
    setEdge((now) => (now.start === next.start && now.end === next.end ? now : next));
  };
  // Another kind starts at its first example, and its length decides whether there is anything to turn.
  useEffect(() => {
    scroller.current?.scrollTo({ left: 0 });
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of [scroller.current, scroller.current?.firstElementChild]) if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [kind]);
  /** Whole cards only: a page is as many as fit, so nothing is skipped. */
  const turn = (by: 1 | -1) => {
    const node = scroller.current;
    const card = node?.querySelector("li");
    if (!node || !card) return;
    const step = card.offsetWidth + 20;
    node.scrollBy({ left: by * step * Math.max(1, Math.floor((node.clientWidth * 0.85) / step)), behavior: reduce ? "auto" : "smooth" });
  };
  const total = kind ? EXAMPLES.filter((e) => e.kind === kind).length : EXAMPLES.length;

  return (
    <section aria-labelledby="kapak-ornekler" className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-x-8 gap-y-5 px-5 sm:px-8">
        <h2 id="kapak-ornekler" className="font-display text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-strong">
          {EXAMPLES.length} Hazır Örnek <span className="text-soft">Birini Al ve Başla</span>
        </h2>
        <div role="group" aria-label="Örnek Türü" className="-mx-5 flex max-w-[100vw] gap-1.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <FilterChip selected={!kind} count={EXAMPLES.length} onClick={() => setKind(null)}>
            Tümü
          </FilterChip>
          {KIND_KEYS.map((key) => (
            <FilterChip key={key} selected={kind === key} count={EXAMPLES.filter((e) => e.kind === key).length} onClick={() => setKind(kind === key ? null : key)}>
              {KINDS[key].title}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="mx-auto -mt-4 w-full max-w-6xl px-5 empty:hidden sm:px-8"><PaletteNote palette={palette} /></div>
      <div className="grid gap-6">
        <div
          ref={scroller}
          onScroll={measure}
          role="region"
          aria-label="Örnekler, kaydırılabilir"
          tabIndex={0}
          className="snap-x snap-proximity scroll-px-[var(--gutter)] overflow-x-auto overscroll-x-contain py-2 [--gutter:1.25rem] [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus sm:[--gutter:max(2rem,calc((100vw-72rem)/2+2rem))]"
        >
          <div className="grid w-max gap-6 px-[var(--gutter)]">
            {rows.map((row, r) => (
              <ul key={r} className="flex gap-5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {row.map((example, i) => (
                    <m.li
                      key={example.id}
                      layout={!reduce}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.42, ease: EASE, delay: reduce ? 0 : Math.min(i, 6) * 0.03 }}
                      className="w-[72vw] max-w-80 shrink-0 snap-start sm:w-88 sm:max-w-none"
                    >
                      <a href={exampleHref(example)} target="_top" className="group grid gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-focus">
                        <span className="block overflow-hidden rounded-xl shadow-raised ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-brand group-hover:-translate-y-1 group-hover:shadow-floating motion-reduce:group-hover:translate-y-0">
                          <WindowBar size="sm" />
                          <Thumb example={example} theme={theme} />
                        </span>
                        <span className="flex items-baseline justify-between gap-3 px-1">
                          <span className="truncate text-base font-semibold text-strong">{example.name}</span>
                          <span className="shrink-0 text-small text-muted">{kind ? example.type : KINDS[example.kind].one}</span>
                        </span>
                      </a>
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            ))}
          </div>
        </div>
        <div className={cn("mx-auto flex w-full max-w-6xl items-center gap-4 px-5 sm:px-8", edge.start && edge.end && "invisible")}>
          <span aria-hidden className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-raised">
            <m.span className="block h-full origin-left rounded-full bg-primary" style={{ scaleX: scrollXProgress }} />
          </span>
          {([-1, 1] as const).map((by) => {
            const off = by < 0 ? edge.start : edge.end;
            const Icon = by < 0 ? ArrowLeft : ArrowRight;
            return (
              // `aria-disabled`, not `disabled`: the keyboard keeps its place at the end of the row.
              <button
                key={by}
                type="button"
                aria-label={by < 0 ? "Önceki Örnekler" : "Sonraki Örnekler"}
                aria-disabled={off}
                onClick={() => !off && turn(by)}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-overlay text-strong shadow-raised ring-1 ring-line transition-[opacity,scale] not-aria-disabled:active:scale-[0.95] aria-disabled:cursor-default aria-disabled:opacity-40"
              >
                <Icon aria-hidden className="size-4.5" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto px-5">
        <a
          href={href(`${kind ? KINDS[kind].slug : "heroes"}--overview`)}
          target="_top"
          className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-5 text-base font-medium text-strong transition-colors hover:bg-surface-raised"
        >
          {kind ? `${total} ${KINDS[kind].one} Örneğini Gör` : "Hero Galerisinden Başla"} <ArrowRight aria-hidden className="size-4 text-muted transition-[translate] group-hover:translate-x-0.5" />
        </a>
      </div>
    </section>
  );
}
