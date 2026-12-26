import { ArrowRight } from "lucide-react";
import { AnimatePresence, m, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { FilterChip } from "@/components/ui/chip";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { COVER_PICKS, EXAMPLES, KINDS, type Example, type ExampleKind } from "../examples/catalog";
import { PaletteNote, Thumb } from "../examples/Gallery";
import { exampleHref } from "./_stage";

/**
 * All examples as a wall of three rows that slide against each other while the page
 * scrolls. A kind chip rearranges the wall in place; a picture opens its example.
 */
const ROWS = 3;
const PER_ROW = 9;
const KIND_KEYS = Object.keys(KINDS) as ExampleKind[];

/** Already on the stage above, or a twin of another picture in the wall. */
const SHOWN = [...COVER_PICKS, "landing-saas"];

/** One of each kind in turn, so the full wall never shows five sign-in forms side by side. */
const MIXED: Example[] = (() => {
  const queues = KIND_KEYS.map((kind) => EXAMPLES.filter((e) => e.kind === kind && !SHOWN.includes(e.id)));
  const out: Example[] = [];
  for (let i = 0; out.length < ROWS * PER_ROW; i++) for (const queue of queues) if (queue[i]) out.push(queue[i]);
  return out.slice(0, ROWS * PER_ROW);
})();

export function ExampleWall({ theme, palette }: { theme: string; palette: string }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<ExampleKind | null>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const left = useTransform(smooth, [0, 1], ["-1%", "-18%"]);
  const right = useTransform(smooth, [0, 1], ["-18%", "-1%"]);

  const list = kind ? EXAMPLES.filter((e) => e.kind === kind) : MIXED;
  const count = Math.min(ROWS, Math.ceil(list.length / 5));
  const size = Math.ceil(Math.min(list.length, ROWS * PER_ROW) / count);
  const rows = Array.from({ length: count }, (_, r) => list.slice(r * size, (r + 1) * size));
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
      <div ref={box} className="grid gap-3 overflow-x-clip sm:gap-4">
        {rows.map((row, r) => (
          // Its own scroller, so a focused or swiped-to picture comes into view; the drift is on the row inside.
          <div key={r} className="overflow-x-auto [scrollbar-width:none]">
            <m.ul
              style={reduce || row.length < 6 ? undefined : { x: r % 2 ? right : left }}
              className={cn("flex w-max gap-3 px-5 py-1 sm:gap-4 sm:px-8", row.length < 6 && "min-w-full justify-center")}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {row.map((example, i) => (
                  <m.li
                    key={example.id}
                    layout={!reduce}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.46, ease: EASE, delay: reduce ? 0 : Math.min(i, 6) * 0.035 }}
                    className="w-52 shrink-0 sm:w-72"
                  >
                    <a
                      href={exampleHref(example)}
                      target="_top"
                      className="group relative block overflow-hidden rounded-xl ring-1 ring-line transition-[translate,box-shadow] duration-300 ease-brand hover:-translate-y-1 hover:shadow-floating focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus motion-reduce:hover:translate-y-0"
                    >
                      <Thumb example={example} theme={theme} />
                      <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-lg bg-overlay px-3 py-2 text-base font-medium text-strong shadow-raised transition-[opacity,translate] duration-300 ease-brand pointer-fine:translate-y-2 pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-visible:translate-y-0 pointer-fine:group-focus-visible:opacity-100">
                        <span className="truncate">{example.name}</span>
                        <ArrowRight aria-hidden className="size-4 shrink-0 text-muted" />
                      </span>
                    </a>
                  </m.li>
                ))}
              </AnimatePresence>
            </m.ul>
          </div>
        ))}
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
