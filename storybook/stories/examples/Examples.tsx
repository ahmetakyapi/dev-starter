import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { href } from "../_lib/href";
import { exampleById, exampleByStory, EXAMPLES, KINDS, type ExampleKind } from "./catalog";
import { filterExamples, Gallery, strayKeys } from "./Gallery";
import { readQuery, useQuery, type Query } from "./query";
import { Stage } from "./Stage";

/**
 * One catalog page per kind: the gallery, or the stage when the address names an
 * example. The list scroll position survives a visit to the stage.
 */
/** The bar scrolls sideways on a phone: start with the current gallery in view. */
function showCurrent(nav: HTMLElement | null) {
  const link = nav?.querySelector<HTMLElement>('[aria-current="page"]');
  if (nav && link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
}

export function Examples({ kind, theme, palette, onTheme }: { kind: ExampleKind; theme: string; palette: string; onTheme?: (theme: string) => void }) {
  const [query, update] = useQuery(`${theme}/${palette}`);
  const example = exampleById(query.example) ?? (query.example ? exampleByStory(query.example) : undefined);
  const open = example?.kind === kind ? example : undefined;
  const scroll = useRef(0);
  const opened = useRef(false);

  const change = useCallback((patch: Query) => update(patch), [update]);

  useEffect(() => {
    if (!open) window.scrollTo(0, scroll.current);
  }, [open]);

  // After Storybook's own rewrites and the shell's (search opens an example in two steps).
  useEffect(() => {
    if (!Object.keys(strayKeys(kind, query, Boolean(open))).length) return;
    const timer = window.setTimeout(() => {
      const now = readQuery();
      const stray = strayKeys(kind, now, exampleById(now.example)?.kind === kind);
      if (Object.keys(stray).length) update(stray);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [kind, open, query, update]);
  const clean = { ...query, ...strayKeys(kind, query, Boolean(open)) };

  if (open) {
    const filtered = filterExamples(kind, clean);
    const list = filtered.some((e) => e.id === open.id) ? filtered : EXAMPLES.filter((e) => e.kind === kind);
    return (
      <Stage
        example={open}
        list={list}
        query={query}
        onTheme={onTheme}
        theme={theme}
        palette={palette}
        onChange={change}
        onClose={() => {
          const clear: Query = { example: undefined, state: undefined, view: undefined, device: undefined };
          update(clear, opened.current ? "replace" : "push");
          opened.current = false;
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-page text-body">
      {/* The sidebar holds the same five links; on a narrow window it is a drawer, so they are repeated here. */}
      <nav ref={showCurrent} aria-label="Örnek Türleri" className="flex gap-1 overflow-x-auto border-b border-line-soft px-4 pt-2 [scrollbar-width:none] sm:px-6 lg:hidden">
        {(Object.keys(KINDS) as ExampleKind[]).map((key) => (
          <a
            key={key}
            href={href(`${KINDS[key].slug}--overview`)}
            target="_top"
            aria-current={key === kind ? "page" : undefined}
            className={cn("inline-flex min-h-11 shrink-0 items-center border-b-2 px-2 text-base font-medium", key === kind ? "border-primary text-strong" : "border-transparent text-muted hover:text-strong")}
          >
            {KINDS[key].title}
          </a>
        ))}
      </nav>
      <main>
        <Gallery
          kind={kind}
          query={clean}
          theme={theme}
          palette={palette}
          onFilter={change}
          onOpen={(id) => {
            scroll.current = window.scrollY;
            opened.current = true;
            update({ example: id }, "push");
          }}
        />
      </main>
    </div>
  );
}
