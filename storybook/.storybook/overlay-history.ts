/**
 * On a phone the back button closes the open layer (search, catalog drawer) instead of leaving
 * the page. An opened layer adds one history entry for the same address:
 * - back removes the entry and closes the layer,
 * - closing it by hand goes back over the entry,
 * - picking a page inside it writes the new page over the entry, so no empty step stays behind.
 */
type Closer = () => void;

export function overlayHistory(win: Pick<Window, "history" | "location" | "matchMedia" | "addEventListener">) {
  const phone = win.matchMedia("(max-width: 599px), (pointer: coarse)");
  let current: Closer | undefined;
  /** Our entry is the newest one. */
  let entry = false;
  /** Our own `back()` is on its way. */
  let leaving = false;

  const push = win.history.pushState.bind(win.history);
  win.history.pushState = (...args) => {
    if (!entry) return push(...args);
    entry = false;
    win.history.replaceState(...args);
  };
  win.addEventListener("popstate", () => {
    if (leaving) {
      leaving = false;
      return;
    }
    entry = false;
    const close = current;
    current = undefined;
    close?.();
  });

  return {
    opened(close: Closer) {
      if (!phone.matches) return;
      // Search opened from the drawer: the second layer takes over the entry of the first.
      current = close;
      if (entry) return;
      push(win.history.state, "", win.location.href);
      entry = true;
    },
    /** `leads`: the layer closes because a page was picked; the page takes the entry. */
    closed(close: Closer, leads = false) {
      if (current !== close) return;
      current = undefined;
      if (!entry || leads) return;
      entry = false;
      leaving = true;
      win.history.back();
    },
  };
}

let shared: ReturnType<typeof overlayHistory> | undefined;
/** One for the whole shell: search and drawer share the entry. */
export const overlays = () => (shared ??= overlayHistory(window));
