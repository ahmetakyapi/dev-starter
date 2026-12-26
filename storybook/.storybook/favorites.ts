import type { Recent } from "./recents";

/**
 * Starred catalog places: gallery cards, the stage, component pages and the sidebar
 * read and write the same list. The catalog shell and its preview frame are two
 * windows of one origin: `storage` tells the other one, `ds:favorites` our own.
 */
export type Place = Recent;

export const FAVORITES_KEY = "ds-favorites";
const FAVORITES_EVENT = "ds:favorites";
/** A place is its page and, in a gallery, the example on it. */
export const placeKey = (place: Pick<Place, "path" | "example">) => `${place.path}?${place.example ?? ""}`;

const EMPTY: readonly Place[] = [];
let lastText: string | null = null;
let last: readonly Place[] = EMPTY;

/** Same array until the stored text changes (React compares snapshots by identity). */
export function readFavorites(): readonly Place[] {
  let text: string | null = null;
  try {
    text = localStorage.getItem(FAVORITES_KEY);
  } catch {
    /* storage is off */
  }
  if (text === lastText) return last;
  lastText = text;
  try {
    const list: unknown = JSON.parse(text ?? "[]");
    last = Array.isArray(list) ? (list as Place[]).filter((p) => typeof p?.path === "string" && typeof p?.name === "string") : EMPTY;
  } catch {
    last = EMPTY;
  }
  return last;
}

export const isFavorite = (place: Pick<Place, "path" | "example">, list = readFavorites()) => list.some((p) => placeKey(p) === placeKey(place));

/** Newest first. Returns whether the place is starred now. */
export function toggleFavorite(place: Place): boolean {
  const list = readFavorites();
  const on = !isFavorite(place, list);
  const item: Place = { path: place.path, name: place.name, ...(place.example ? { example: place.example } : {}) };
  const next = on ? [item, ...list] : list.filter((p) => placeKey(p) !== placeKey(place));
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    return !on;
  }
  window.dispatchEvent(new Event(FAVORITES_EVENT));
  return on;
}

export function onFavorites(listener: () => void): () => void {
  const fromOther = (event: StorageEvent) => (event.key === FAVORITES_KEY || event.key === null) && listener();
  window.addEventListener(FAVORITES_EVENT, listener);
  window.addEventListener("storage", fromOther);
  return () => {
    window.removeEventListener(FAVORITES_EVENT, listener);
    window.removeEventListener("storage", fromOther);
  };
}
