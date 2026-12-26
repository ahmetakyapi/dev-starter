import { beforeEach, describe, expect, it, vi } from "vitest";
import { overlayHistory } from "./overlay-history";

/** A history list with a synchronous `back()`. */
function fakeWindow(phone = true) {
  const pages = ["/start"];
  let at = 0;
  const pops: (() => void)[] = [];
  const history = {
    state: null as unknown,
    pushState: (_s: unknown, _t: string, url: string) => {
      pages.splice(at + 1, Infinity, url);
      at++;
    },
    replaceState: (_s: unknown, _t: string, url: string) => {
      pages[at] = url;
    },
    back: () => {
      at--;
      pops.forEach((pop) => pop());
    },
  };
  const win = {
    history,
    location: { get href() { return pages[at]; } },
    matchMedia: () => ({ matches: phone }),
    addEventListener: (_: string, pop: () => void) => pops.push(pop),
  };
  return { win: win as unknown as Window, history, trail: () => pages.slice(0, at + 1) };
}

describe("back closes the open layer on a phone", () => {
  let page: ReturnType<typeof fakeWindow>;
  let layers: ReturnType<typeof overlayHistory>;
  const close = vi.fn();
  beforeEach(() => {
    close.mockReset();
    page = fakeWindow();
    layers = overlayHistory(page.win);
  });

  it("closes the layer and stays on the page", () => {
    layers.opened(close);
    expect(page.trail()).toEqual(["/start", "/start"]);
    page.history.back();
    expect(close).toHaveBeenCalledOnce();
    expect(page.trail()).toEqual(["/start"]);
  });

  it("leaves no entry behind when closed by hand", () => {
    layers.opened(close);
    layers.closed(close);
    expect(close).not.toHaveBeenCalled();
    expect(page.trail()).toEqual(["/start"]);
  });

  it("puts the picked page in the place of the entry", () => {
    layers.opened(close);
    layers.closed(close, true);
    page.history.pushState(null, "", "/picked");
    expect(page.trail()).toEqual(["/start", "/picked"]);
    page.history.pushState(null, "", "/next");
    expect(page.trail()).toEqual(["/start", "/picked", "/next"]);
  });

  it("hands the entry from the drawer to the search opened in it", () => {
    const drawer = vi.fn();
    layers.opened(drawer);
    layers.opened(close);
    layers.closed(drawer);
    expect(page.trail()).toEqual(["/start", "/start"]);
    page.history.back();
    expect(drawer).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledOnce();
  });

  it("does nothing on a computer", () => {
    page = fakeWindow(false);
    layers = overlayHistory(page.win);
    layers.opened(close);
    layers.closed(close);
    expect(page.trail()).toEqual(["/start"]);
  });
});
