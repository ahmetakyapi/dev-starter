import { SearchX } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FilterChip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";
import { SEARCH_ALIASES } from "../../.storybook/search-aliases";
import { search, words, type Doc } from "../../.storybook/search-core";
import { FavoriteButton } from "../_lib/favorite-button";
import { href } from "../_lib/href";
import { under } from "../cover/_map";
import { PaletteNote } from "./Gallery";
import { KEYS_HINT, LivePeek, useLivePeek } from "./LivePeek";
import { addressWindow, useQuery } from "./query";

/** Shelves in sidebar order (preview.tsx → storySort). */
const SHELVES = ["Temel", "Butonlar", "Form", "Gezinme", "Menü ve Pencereler", "Durum ve Geri Bildirim", "Veri ve Listeler", "Yapay Zeka", "Başlık ve Metin", "Kahraman ve Zemin", "Kart ve Vitrin", "Hareket ve Efekt", "Grafikler", "Bloklar"];

const COMPONENTS = ["Bileşenler", "Grafikler", "Bloklar"]
  .flatMap((top) => under(top))
  .map((c) => ({ id: c.first.replace(/--.*$/, ""), page: c.first, name: c.path[c.path.length - 1], shelf: c.path[0] === "Bileşenler" ? c.path[1] : c.path[0], stories: c.stories }));
export const COMPONENT_COUNT = COMPONENTS.length;

/** One line per component, from the file the shell already loads for its search. */
function useNotes() {
  const [notes, setNotes] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    fetch("/components.json")
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((registry: { items: { description?: string; meta?: { storyId?: string | null } }[] }) => {
        if (live) setNotes(Object.fromEntries(registry.items.flatMap((i) => (i.meta?.storyId && i.description ? [[i.meta.storyId, i.description]] : []))));
      })
      .catch(() => undefined); // The names and pictures stand without them.
    return () => {
      live = false;
    };
  }, []);
  return notes;
}

const favorite = (c: { page: string; name: string }) => ({ path: `/${c.page.endsWith("--docs") ? "docs" : "story"}/${c.page}`, name: c.name });

/** A page of its own rather than a library part, so the registry has no line for it. */
const OWN_NOTES: Record<string, string> = { "pattern-library": "Arkaya konacak zemin desenleri: önizle, ayarla, kodunu kopyala" };

/** The first clause of the note, without the names of props: the card says what the part is for. */
const plain = (note: string) =>
  // "; " and " · " end the clause, but not inside quotes or brackets.
  (note.match(/^(?:"[^"]*"|“[^”]*”|\([^)]*\)|(?!; | · ).)*/)?.[0] ?? note)
    .replace(/ \(`[^)]*\)/g, "")
    .replace(/[`*]/g, "");

const CARD_KEY = "ds-components-card";
/** "Back" returns to the card that was opened; a fresh visit starts at the top. */
function rememberCard(id: string) {
  try {
    sessionStorage.setItem(CARD_KEY, id);
  } catch {
    /* Without storage the page opens at the top. */
  }
}
function lastCard() {
  try {
    const [entry] = addressWindow().performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    return entry?.type === "back_forward" ? sessionStorage.getItem(CARD_KEY) : null;
  } catch {
    return null;
  }
}
function useReturnToCard() {
  useEffect(() => {
    const id = lastCard();
    const link = id ? document.getElementById(`card-${id}`) : null;
    if (!link) return;
    // Shelves off the screen have an estimated height: the second pass corrects the first.
    const show = () => link.closest("li")?.scrollIntoView({ block: "center" });
    show();
    link.focus({ preventScroll: true });
    const timers = [60, 250].map((ms) => window.setTimeout(show, ms));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);
}

/** Every component of the library on one page: a picture, a name, what it is for. */
export function Components({ theme, palette = "signature" }: { theme: string; palette?: string }) {
  const [query, update] = useQuery(theme);
  const text = query.find ?? "";
  const notes = useNotes();
  const page = useRef<HTMLElement>(null);
  const { place, wake, sleep, stay } = useLivePeek(page);
  const live = place && COMPONENTS.find((c) => c.id === place.id);
  useReturnToCard();
  // The same matching as the big search: a slip of the finger, other names, the name of a shelf.
  const docs = useMemo(
    () => new Map(COMPONENTS.map((c): [string, Doc] => [c.id, { path: c.id, kind: "component", name: c.name, group: [c.shelf], code: c.id, desc: notes[c.id], aliases: words(SEARCH_ALIASES[c.id] ?? ""), variants: [] }])),
    [notes],
  );
  const found = useMemo(() => {
    if (!text.trim()) return COMPONENTS;
    // Best match first, so a name that was typed out stands before a note that only mentions it.
    const rank = new Map(search([...docs.values()], text, COMPONENTS.length).map((r, i) => [r.doc.path, i]));
    return COMPONENTS.filter((c) => rank.has(c.id)).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  }, [text, docs]);
  const shelf = SHELVES.includes(query.type ?? "") ? query.type : undefined;
  const shown = SHELVES.filter((s) => !shelf || s === shelf)
    .map((name) => ({ name, items: found.filter((c) => c.shelf === name) }))
    .filter((s) => s.items.length)
    // While searching, the shelf that holds the best match comes first.
    .sort((a, b) => (text.trim() ? found.indexOf(a.items[0]) - found.indexOf(b.items[0]) : 0));
  const total = shown.reduce((n, s) => n + s.items.length, 0);

  return (
    <main ref={page} className="relative min-h-dvh bg-page text-body">
      <div className="mx-auto grid w-full max-w-[90rem] grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-6 pb-16 sm:px-6 sm:pt-10 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="grid gap-2">
            <h1 className="text-heading font-semibold text-strong sm:text-display">Bütün Bileşenler</h1>
            <p className="max-w-2xl text-base text-pretty text-muted">Kütüphane bileşenleri, grafikler ve hazır bloklar: {COMPONENT_COUNT} parça tek sayfada. <span className="pointer-coarse:hidden">Üzerine gelince çalışır; seçince örnekleri, kodu ve kurulumu açılır.</span>
              <span className="pointer-fine:hidden">Dokununca örnekleri, kodu ve kurulumu açılır.</span>
            </p>
            <p id={KEYS_HINT} hidden>
              Boşluk tuşuyla kartın içinde denersin, Escape ile karta dönersin.
            </p>
            {palette === "signature" ? null : <PaletteNote palette={palette} drawnIn="Mavi paletle" />}
          </div>
          <SearchField label="Bileşen Ara" placeholder="Ad ya da iş yaz" defaultValue={text} debounce={120} onSearch={(find) => update({ find: find || undefined })} resultCount={total} className="w-full sm:w-72" />
        </header>
        <div role="group" aria-label="Raf" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <FilterChip selected={!shelf} count={found.length} onClick={() => update({ type: undefined })}>
            Tümü
          </FilterChip>
          {SHELVES.map((name) => (
            <FilterChip key={name} selected={shelf === name} count={found.filter((c) => c.shelf === name).length} onClick={() => update({ type: shelf === name ? undefined : name })}>
              {name}
            </FilterChip>
          ))}
        </div>

        {shown.map((group, g) => (
          <section key={group.name} aria-labelledby={`shelf-${g}`} style={{ "--n": group.items.length } as CSSProperties} className="-mx-4 grid gap-4 px-4 pt-2 pb-2 [contain-intrinsic-size:auto_calc(var(--n)*6.5rem+3rem)] [content-visibility:auto] xl:[contain-intrinsic-size:auto_calc(var(--n)*4rem+3rem)]">
            <h2 id={`shelf-${g}`} className="text-title font-semibold text-strong">
              {group.name}
            </h2>
            <ul className="grid gap-x-5 gap-y-7 [grid-template-columns:repeat(auto-fill,minmax(min(100%,16rem),1fr))] max-sm:grid-cols-2 max-sm:gap-x-3">
              {group.items.map((c) => (
                <li key={c.id} {...wake(c.id, c.name)} className="group relative grid content-start gap-2.5">
                  <div className="relative">
                  <span className="block overflow-hidden rounded-xl ring-1 ring-line transition-shadow duration-200 group-hover:shadow-floating">
                    <img src={`/thumbs/c/${c.id}-${theme === "dark" ? "dark" : "light"}.webp`} alt="" width={480} height={300} loading={g ? "lazy" : "eager"} decoding="async" className="block aspect-[16/10] w-full bg-surface object-cover" />
                  </span>
                  <FavoriteButton
                    place={favorite(c)}
                    className="absolute right-2 bottom-2 z-1 bg-overlay shadow-raised hover:bg-overlay pointer-coarse:top-full pointer-coarse:-right-1 pointer-coarse:bottom-auto pointer-coarse:bg-transparent pointer-coarse:shadow-none pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-on:opacity-100"
                  />
                  </div>
                  <div className="grid gap-0.5 px-0.5">
                    <h3 className="text-base pointer-coarse:pr-10 font-semibold text-strong">
                      <a id={`card-${c.id}`} aria-describedby={KEYS_HINT} onClick={() => rememberCard(c.id)} href={href(c.page)} target="_top" className="after:absolute after:inset-0 after:rounded-xl [&:focus-visible]:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-primary">
                        {c.name}
                      </a>
                    </h3>
                    <p className="line-clamp-2 text-small text-pretty text-muted">{plain(notes[c.id] ?? OWN_NOTES[c.id] ?? "")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {shown.length ? null : (
          <EmptyState
            icon={<SearchX aria-hidden />}
            titleAs="h2"
            title="Uyan Bileşen Yok"
            hint="Daha kısa bir söz dene ya da bütün rafları aç."
            action={
              <button type="button" onClick={() => update({ type: undefined })} className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-base font-semibold text-on-primary">
                Bütün Rafları Aç
              </button>
            }
          />
        )}
      </div>
      <LivePeek place={place} theme={theme} palette={palette} onOpen={(id) => document.getElementById(`card-${id}`)?.click()} onLeave={sleep} onStay={stay}>
        {live ? <FavoriteButton key={live.id} place={favorite(live)} className="absolute right-2 bottom-2 bg-overlay shadow-raised hover:bg-overlay" /> : null}
      </LivePeek>
    </main>
  );
}
