/**
 * Recently opened catalog places, shared by the search dialog and the sidebar.
 * Stored in localStorage; every change also fires `ds:recents` on `window`.
 */
export type Recent = { path: string; name: string; example?: string };

export const RECENTS_KEY = "ds-recent";
export const RECENTS_EVENT = "ds:recents";
export const RECENTS_MAX = 6;

export function readRecents(): Recent[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(RECENTS_KEY) ?? "[]");
    if (!Array.isArray(list)) return [];
    return (list as Recent[]).filter((r) => typeof r?.path === "string" && typeof r?.name === "string").slice(0, RECENTS_MAX);
  } catch {
    return [];
  }
}

/** One row per name: a page and its default example read the same in the list. */
export function pushRecent(entry: Recent): void {
  const item: Recent = { path: entry.path, name: entry.name, ...(entry.example ? { example: entry.example } : {}) };
  const list = [item, ...readRecents().filter((r) => r.name !== item.name && (r.path !== item.path || r.example !== item.example))].slice(0, RECENTS_MAX);
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(RECENTS_EVENT));
  } catch {
    /* storage is off */
  }
}
