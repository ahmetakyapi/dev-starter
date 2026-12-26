import type { API } from "storybook/manager-api";
import { exampleById, KINDS } from "../stories/examples/catalog";
import { QUERY_EVENT, QUERY_KEYS } from "../stories/examples/query";

/**
 * The gallery view as query parameters; `null` removes one. Storybook rebuilds
 * the address from its own copy (on a globals change, on navigate), so it has to
 * know them or `example` is dropped. The device choice is left alone.
 */
export const viewParams = (view: { example?: string; state?: string } = {}): Record<string, string | null> =>
  Object.fromEntries(QUERY_KEYS.filter((key) => key !== "device").map((key) => [key, (view as Record<string, string | undefined>)[key] ?? null]));

/** Counts the calls: a newer one ends the watch of the one before. */
let latest = 0;

/**
 * Opens a gallery page and, for an example, its stage (`?example=`). Storybook
 * writes the address some time after `navigate`, and the published build then
 * shortens it to `/heroes`: wait for that page before adding to the query.
 */
export function openGallery(api: API, page: string, view: { example?: string; state?: string } = {}) {
  const slug = page.replace(/--overview$/, "");
  const params = viewParams(view);
  const isCurrent = () => {
    const at = new URLSearchParams(location.search).get("path") ?? location.pathname;
    return api.getCurrentStoryData()?.id === page && (at.endsWith(`/${page}`) || at === `/${slug}`);
  };
  const mine = ++latest;
  api.setQueryParams(params);
  if (api.getCurrentStoryData()?.id !== page) api.navigate(`/story/${page}`);

  const write = () => {
    api.setQueryParams(params);
    const search = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
      else search.delete(key);
    }
    const text = search.toString().replace(/%2F/g, "/").replace(/%3A/g, ":").replace(/%3B/g, ";");
    history.replaceState(history.state, "", `${location.pathname}${text ? `?${text}` : ""}${location.hash}`);
    window.dispatchEvent(new Event(QUERY_EVENT));
  };

  // Storybook may write the bare page address once more after ours (seen on a
  // phone, where closing the drawer redraws the shell). Until the page settles,
  // a lost query is put back; a change made in the gallery itself ends the watch.
  let written = 0;
  const stop = () => {
    window.clearInterval(timer);
    window.removeEventListener(QUERY_EVENT, onQuery);
  };
  const isMine = () => {
    const now = new URLSearchParams(location.search);
    return Object.entries(params).every(([key, value]) => now.get(key) === value);
  };
  const onQuery = () => {
    if (written && !isMine()) stop();
  };
  const started = performance.now();
  const tick = () => {
    const now = performance.now();
    if (mine !== latest || now - started > 8000 || (written && now - written > 3000)) return stop();
    if (!isCurrent()) {
      if (written && api.getCurrentStoryData()?.id !== page) stop();
      return;
    }
    if (written && isMine()) return;
    written ||= now;
    write();
  };
  const timer = window.setInterval(tick, 30);
  window.addEventListener(QUERY_EVENT, onQuery);
  tick();
}

export function openExample(api: API, id: string, state?: string) {
  const example = exampleById(id);
  if (example) openGallery(api, `${KINDS[example.kind].slug}--overview`, { example: id, state });
}
