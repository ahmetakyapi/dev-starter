import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const target = new EventTarget();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
vi.stubGlobal("window", target);

const { FAVORITES_KEY, isFavorite, onFavorites, readFavorites, toggleFavorite } = await import("./favorites");
const button = { path: "/docs/button--docs", name: "Buton" };
const calm = { path: "/story/heroes--overview", name: "Sakin Hero", example: "hero-calm" };

describe("favorites", () => {
  beforeEach(() => store.clear());

  it("adds the newest first and removes on the second press", () => {
    expect(toggleFavorite(button)).toBe(true);
    expect(toggleFavorite(calm)).toBe(true);
    expect(readFavorites()).toEqual([calm, button]);
    expect(toggleFavorite(button)).toBe(false);
    expect(readFavorites()).toEqual([calm]);
  });

  it("tells two examples of one gallery apart", () => {
    toggleFavorite(calm);
    expect(isFavorite(calm)).toBe(true);
    expect(isFavorite({ ...calm, example: "hero-flow" })).toBe(false);
  });

  it("returns the same list until it changes, and tells listeners", () => {
    let calls = 0;
    const stop = onFavorites(() => calls++);
    toggleFavorite(button);
    expect(readFavorites()).toBe(readFavorites());
    stop();
    toggleFavorite(button);
    expect(calls).toBe(1);
  });

  it("survives broken storage content", () => {
    store.set(FAVORITES_KEY, "{oops");
    expect(readFavorites()).toEqual([]);
    store.set(FAVORITES_KEY, '[{"path":1},{"path":"/x","name":"X"}]');
    expect(readFavorites()).toEqual([{ path: "/x", name: "X" }]);
  });
});
