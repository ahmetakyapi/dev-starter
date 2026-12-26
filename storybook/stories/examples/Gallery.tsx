import { SlidersHorizontal, SearchX } from "lucide-react";
import { useState } from "react";
import { ActiveFilters } from "@/components/ui/active-filters";
import { FilterChip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterSheet, type FilterGroup } from "@/components/ui/filter-sheet";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { isFavorite, readFavorites } from "../../.storybook/favorites";
import { PALETTES } from "../../.storybook/palettes";
import { FavoriteButton, placeOf, useFavorites } from "../_lib/favorite-button";
import { EXAMPLES, KINDS, MOTIONS, SECTORS, TONES, type Example, type ExampleKind } from "./catalog";
import type { Query } from "./query";

/** Facets behind the type chips. Values come from the data: no option without an example. */
const FACETS = [
  { key: "sector", label: "Sektör", names: SECTORS },
  { key: "tone", label: "Ton", names: TONES },
  { key: "motion", label: "Hareket", names: MOTIONS },
] as const;
type FacetKey = (typeof FACETS)[number]["key"];
const nameOf = (key: FacetKey, value: string) => (FACETS.find((f) => f.key === key)!.names as Record<string, string>)[value];

const matches = (example: Example, query: Query, skip?: string) =>
  (["type", "sector", "tone", "motion"] as const).every((key) => key === skip || !query[key] || example[key] === query[key]) &&
  (!query.starred || isFavorite(placeOf(example)));

/** Examples of a kind after the filters in the address. The stage steps through the same list. */
export const filterExamples = (kind: ExampleKind, query: Query) => EXAMPLES.filter((e) => e.kind === kind && matches(e, query));

/**
 * What of the address this gallery cannot use: an example or type of another gallery
 * (the visitor came from there), a stage view without a stage, a misspelt filter.
 */
export function strayKeys(kind: ExampleKind, query: Query, open: boolean): Query {
  const stray: Query = {};
  if (!open) for (const key of ["example", "state", "view"] as const) if (query[key]) stray[key] = undefined;
  for (const key of ["type", "sector", "tone", "motion"] as const)
    if (query[key] && !EXAMPLES.some((e) => e.kind === kind && e[key] === query[key])) stray[key] = undefined;
  // Nothing starred (any more): the filter would leave an empty page with no way to see why.
  if (query.starred && !EXAMPLES.some((e) => e.kind === kind && isFavorite(placeOf(e), readFavorites()))) stray.starred = undefined;
  return stray;
}

export const thumb = (id: string, theme: string) => `/thumbs/${id}-${theme === "dark" ? "dark" : "light"}.webp`;

export function Thumb({ example, theme, className, eager }: { example: Example; theme: string; className?: string; eager?: boolean }) {
  return (
    <img
      src={thumb(example.id, theme)}
      alt=""
      width={640}
      height={400}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("block aspect-[16/10] w-full bg-surface-sunken object-cover object-top", className)}
    />
  );
}

/** The pictures are drawn once, `drawnIn` one look: say so where another colour is chosen. */
export function PaletteNote({ palette, drawnIn = "her örneğin kendi rengiyle" }: { palette: string; drawnIn?: string }) {
  const name = PALETTES.find((p) => p.value === palette)?.title;
  if (!name) return null;
  return <p className="text-small text-pretty text-muted">Önizleme görselleri {drawnIn} çizildi. Seçtiğin {name} palet, açılan örnekte gelir.</p>;
}

export function Gallery({ kind, query, theme, palette, onOpen, onFilter }: { kind: ExampleKind; query: Query; theme: string; palette: string; onOpen: (id: string) => void; onFilter: (patch: Query) => void }) {
  const [sheet, setSheet] = useState(false);
  const favorites = useFavorites();
  const all = EXAMPLES.filter((e) => e.kind === kind);
  const list = filterExamples(kind, query);
  const info = KINDS[kind];
  const types = [...new Set(all.map((e) => e.type))];
  const filterable = all.length > 6;
  const starred = all.filter((e) => isFavorite(placeOf(e), favorites));
  // "Favoriler" and the types are one row of alternatives: picking one lets go of the other, and each count is what it will show.
  const row = { ...query, type: undefined, starred: undefined };
  const clear = () => onFilter({ starred: undefined, type: undefined, sector: undefined, tone: undefined, motion: undefined });

  const options = (key: FacetKey) =>
    Object.keys(FACETS.find((f) => f.key === key)!.names)
      .map((value) => ({ value, count: all.filter((e) => e[key] === value && matches(e, query, key)).length }))
      .filter((o) => all.some((e) => e[key] === o.value));
  const facets = FACETS.map((f) => ({ ...f, options: options(f.key) })).filter((f) => f.options.length > 1);
  const active = facets.filter((f) => query[f.key]);
  const groups: FilterGroup[] = facets.map((f) => ({
    id: f.key,
    label: f.label,
    options: [{ value: "", label: "Tümü" }, ...f.options.filter((o) => o.count > 0 || query[f.key] === o.value).map((o) => ({ value: o.value, label: nameOf(f.key, o.value), count: o.count }))],
  }));

  return (
    <div className="mx-auto grid w-full max-w-[90rem] grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-6 pb-16 sm:px-6 sm:pt-10 lg:px-8">
      <header className="flex items-end justify-between gap-6">
        <div className="grid gap-2">
          <h1 className="text-heading font-semibold text-strong sm:text-display">{info.title}</h1>
          <p className="max-w-2xl text-base text-pretty text-muted">{info.lead}</p>
          <PaletteNote palette={palette} />
        </div>
        {filterable ? (
          <div className="hidden shrink-0 gap-2 lg:flex">
            {facets.map((f) => (
              <Select
                key={f.key}
                hideLabel
                label={f.label}
                value={query[f.key] ?? "all"}
                onValueChange={(value) => onFilter({ [f.key]: value === "all" || !value ? undefined : value })}
                items={[{ value: "all", label: `${f.label}: Tümü` }, ...f.options.filter((o) => o.count > 0 || query[f.key] === o.value).map((o) => ({ value: o.value, label: `${query[f.key] === o.value ? `${f.label}: ` : ""}${nameOf(f.key, o.value)} (${o.count})` }))]}
              />
            ))}
          </div>
        ) : null}
      </header>

      {filterable ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="flex items-center gap-2 sm:items-start">
            <div role="group" aria-label="Tür" className="-ml-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1 pr-6 pl-4 [mask-image:linear-gradient(to_left,transparent,black_1.5rem)] [scrollbar-width:none] sm:ml-0 sm:flex-wrap sm:px-0 sm:[mask-image:none]">
              <FilterChip selected={!query.type && !query.starred} onClick={() => onFilter({ type: undefined, starred: undefined })} count={all.filter((e) => matches(e, row)).length}>
                Tümü
              </FilterChip>
              {starred.length ? (
                <FilterChip selected={Boolean(query.starred)} onClick={() => onFilter({ starred: query.starred ? undefined : "1", type: undefined })} count={starred.filter((e) => matches(e, row)).length}>
                  Favoriler
                </FilterChip>
              ) : null}
              {types.map((type) => (
                <FilterChip key={type} selected={query.type === type} onClick={() => onFilter({ type: query.type === type ? undefined : type, starred: undefined })} count={all.filter((e) => e.type === type && matches(e, row)).length}>
                  {type}
                </FilterChip>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSheet(true)}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-line bg-overlay px-3 text-base font-medium text-strong shadow-raised lg:hidden"
            >
              <SlidersHorizontal aria-hidden className="size-4 text-muted" />
              Süz{active.length ? ` (${active.length})` : ""}
            </button>
          </div>
          <ActiveFilters
            filters={active.map((f) => ({ id: f.key, label: f.label, value: nameOf(f.key, query[f.key]!) }))}
            onRemove={(id) => onFilter({ [id]: undefined })}
            onClear={clear}
            summary={`${list.length} örnek`}
            className="lg:hidden"
          />
          <FilterSheet
            open={sheet}
            onOpenChange={setSheet}
            title="Süz"
            groups={groups}
            value={Object.fromEntries(facets.map((f) => [f.key, [query[f.key] ?? ""]]))}
            onValueChange={(value) => onFilter(Object.fromEntries(facets.map((f) => [f.key, value[f.key]?.[0] || undefined])))}
            resultCount={list.length}
            resultLabel={(n) => `${n} Örneği Göster`}
            onClear={clear}
            canClear={active.length > 0}
          />
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {list.length} örnek
      </p>

      {list.length ? (
        <ul className={cn("grid gap-x-6 gap-y-8 sm:grid-cols-2", all.length > 2 && "xl:grid-cols-3")}>
          {list.map((example, i) => (
            // The heading holds the button and the button's ::after covers the card: a heading inside a button is not one for screen readers.
            <li key={example.id} className="group relative grid content-start gap-3">
              <div className="relative">
                <span className="block overflow-hidden rounded-xl ring-1 ring-line transition-shadow duration-200 group-hover:shadow-floating">
                <Thumb example={example} theme={theme} eager={i < 6} />
              </span>
              <FavoriteButton
                place={placeOf(example)}
                className="absolute right-2 bottom-2 z-1 bg-overlay shadow-raised hover:bg-overlay pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-on:opacity-100"
              />
              </div>
              <div className="grid gap-0.5 px-0.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="min-w-0 text-read font-semibold text-strong">
                    <button
                      type="button"
                      onClick={() => onOpen(example.id)}
                      className="text-start after:absolute after:inset-0 after:rounded-xl [&:focus-visible]:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-primary"
                    >
                      {example.name}
                    </button>
                  </h2>
                  <span className="shrink-0 text-small text-muted">{example.type}</span>
                </div>
                <p className="line-clamp-2 text-base text-pretty text-muted">{example.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<SearchX aria-hidden />}
          titleAs="h2"
          title="Bu Süzgece Uyan Örnek Yok"
          hint="Bir süzgeci kaldır ya da hepsini temizle."
          action={
            <button type="button" onClick={clear} className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-base font-semibold text-on-primary">
              Süzgeçleri Temizle
            </button>
          }
        />
      )}
    </div>
  );
}
