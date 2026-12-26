import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Gallery and stage state lives in the PAGE address (`/heroes?example=hero-calm&device=phone`),
 * so a link or a reload opens exactly what was on screen. Stories run inside the
 * preview iframe: the address to read and write is the parent's. Opened on its
 * own (iframe.html, tests) the frame's own address is used.
 */
/** `tab`, `path`, `panel`, `full`, `nav`… belong to Storybook: a `tab` it does not know blanks the page. */
export const QUERY_KEYS = ["example", "state", "device", "view", "type", "sector", "tone", "motion", "find", "starred"] as const;
export type QueryKey = (typeof QUERY_KEYS)[number];
export type Query = Partial<Record<QueryKey, string>>;

/** Fired on the address window after the query changed, by the gallery or by the catalog shell (search, recents). */
export const QUERY_EVENT = "ds:query";

export function addressWindow(): Window {
  if (typeof window === "undefined") return globalThis as unknown as Window;
  try {
    const parent = window.parent;
    if (parent !== window && parent.document.getElementById("storybook-preview-iframe")) return parent;
  } catch {
    /* cross-origin parent: use our own address */
  }
  return window;
}

export function readQuery(): Query {
  const params = new URLSearchParams(addressWindow().location.search);
  const query: Query = {};
  for (const key of QUERY_KEYS) {
    const value = params.get(key);
    if (value) query[key] = value;
  }
  return query;
}

/** The story an address points at, in either of its two forms (`?path=…` or `/heroes`). */
const pageOf = (win: Window) => new URLSearchParams(win.location.search).get("path")?.split("/").pop()?.split("--")[0] ?? win.location.pathname.split("/")[1];

function write(query: Query, mode: "push" | "replace") {
  const win = addressWindow();
  const params = new URLSearchParams(win.location.search);
  for (const key of QUERY_KEYS) {
    const value = query[key];
    if (value) params.set(key, value);
    else params.delete(key);
  }
  // Storybook values such as `path=/story/x` and `globals=theme:dark` stay readable.
  const search = params.toString().replace(/%2F/g, "/").replace(/%3A/g, ":").replace(/%3B/g, ";");
  const url = `${win.location.pathname}${search ? `?${search}` : ""}${win.location.hash}`;
  win.history[mode === "push" ? "pushState" : "replaceState"](win.history.state, "", url);
  // The shell keeps "Son Bakılanlar" from the address: tell it.
  win.dispatchEvent(new Event(QUERY_EVENT));
}

/**
 * `rewrites` changes whenever Storybook is about to write the address itself (theme or
 * palette switch): it keeps only the keys it knows, so ours are put back afterwards.
 */
export function useQuery(rewrites = ""): [Query, (patch: Query, mode?: "push" | "replace") => void] {
  const [query, setQuery] = useState<Query>(readQuery);
  const latest = useRef(query);
  latest.current = query;

  useEffect(() => {
    const win = addressWindow();
    const page = pageOf(win);
    const timers = [0, 60, 200, 500].map((ms) =>
      window.setTimeout(() => {
        const now = readQuery();
        // Only what was lost: a value the shell has just added (search on a phone) is newer than ours.
        if (pageOf(win) === page && QUERY_KEYS.some((key) => latest.current[key] && !now[key])) write({ ...latest.current, ...now }, "replace");
      }, ms),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [rewrites]);

  useEffect(() => {
    const win = addressWindow();
    // Storybook rewrites the address first; read it afterwards.
    const sync = () => window.setTimeout(() => setQuery(readQuery()), 0);
    win.addEventListener("popstate", sync);
    win.addEventListener(QUERY_EVENT, sync);
    return () => {
      win.removeEventListener("popstate", sync);
      win.removeEventListener(QUERY_EVENT, sync);
    };
  }, []);

  const update = useCallback((patch: Query, mode: "push" | "replace" = "replace") => {
    const next = { ...readQuery(), ...patch };
    write(next, mode);
    setQuery(next);
  }, []);

  return [query, update];
}
