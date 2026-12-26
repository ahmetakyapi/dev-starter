import type { API } from "storybook/manager-api";
import { DOCS_PREPARED, STORY_MISSING, STORY_PREPARED } from "storybook/internal/core-events";
import { exampleById, exampleByStory, KINDS } from "../stories/examples/catalog";
import { isFavorite, onFavorites, placeKey, readFavorites, toggleFavorite, type Place } from "./favorites";
import { openExample } from "./open-example";
import { overlays } from "./overlay-history";
import { pushRecent, readRecents, RECENTS_EVENT } from "./recents";

/**
 * Catalog shell pieces Storybook has no API for: Turkish names for the controls
 * we keep, the narrow sidebar on tablets, "Favoriler" and "Son Bakılanlar".
 * Plain DOM next to Storybook's own; each piece puts itself back after a redraw.
 */

/** Runs `apply` once per frame at most, whenever the shell redraws. */
function onRedraw(apply: () => void, options: MutationObserverInit = { childList: true, subtree: true }) {
  let queued = false;
  const run = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  };
  new MutationObserver(run).observe(document.body, options);
  run();
}

/* ---- Turkish names ------------------------------------------------------ */

const NAMES: Record<string, string> = {
  "Sidebar resize handle": "Kenar Çubuğunu Genişlet ya da Daralt",
  "Viewport size": "Önizleme Genişliği",
  "Open in isolation mode": "Yeni Sekmede Aç",
  "Open addon panel": "Ayar Panelini Aç",
  "Show addon panel": "Ayar Panelini Göster",
  "Hide addon panel": "Ayar Panelini Gizle",
  "Addon panel": "Ayar Paneli",
  "Panel resize handle": "Paneli Genişlet ya da Daralt",
  "Change addon panel position to bottom": "Paneli Alta Al",
  "Change addon panel position to right": "Paneli Sağa Al",
  "Open navigation menu": "Kataloğu Aç",
  "Close menu": "Kataloğu Kapat",
  "Show sidebar": "Menüyü Göster",
  "Hide sidebar": "Menüyü Gizle",
  "Show toolbar": "Araç Çubuğunu Göster",
  "Exit full screen": "Tam Ekrandan Çık",
  "Enter full screen": "Tam Ekran",
  "Dismiss notification": "Bildirimi Kapat",
  Stories: "Katalog",
  "Skip to content": "İçeriğe Geç",
  "Skip to sidebar": "Kenar Çubuğuna Geç",
};

/** Phone drawer buttons, before or after `mountNames` has renamed them. */
export const DRAWER_OPEN = ':is(button[aria-label="Open navigation menu"], button[aria-label^="Kataloğu Aç"])';
export const DRAWER_CLOSE = ':is(button[aria-label="Close menu"], button[aria-label="Kataloğu Kapat"])';

export function mountNames() {
  // Storybook ships <html lang="en">; the catalog is Turkish.
  document.documentElement.lang = "tr";
  onRedraw(
    () => {
      const frame = document.getElementById("storybook-preview-iframe");
      if (frame && frame.title !== "Önizleme") frame.title = "Önizleme";
      document.querySelectorAll<HTMLElement>("[aria-label], a[href^='#'], #storybook-explorer-tree-heading, [role='tooltip'] > div").forEach((el) => {
        const label = el.getAttribute("aria-label");
        if (label && NAMES[label]) el.setAttribute("aria-label", NAMES[label]);
        const text = el.childElementCount === 0 ? el.textContent?.trim() : undefined;
        if (text && NAMES[text]) el.textContent = NAMES[text];
      });
    },
    { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] },
  );
}

/* ---- Tablet: 64 px sidebar that opens over the page ---------------------- */

const RAIL = window.matchMedia("(min-width: 600px) and (max-width: 1023px)");

export function mountRail(api: API) {
  const root = document.documentElement;
  const scrim = document.createElement("div");
  scrim.className = "ds-rail-scrim";
  scrim.addEventListener("click", () => set(false));

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "ds-rail-toggle";
  toggle.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path class="ds-rail-arrow" d="m14 9 3 3-3 3"/></svg>';

  const isOpen = () => root.dataset.dsRail === "open";
  const set = (open: boolean) => {
    if (RAIL.matches) root.dataset.dsRail = open ? "open" : "closed";
    else delete root.dataset.dsRail;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menüyü Daralt" : "Menüyü Aç");
    toggle.title = open ? "Menüyü Daralt" : "Menüyü Aç";
    // The page under the dimmed layer is out of reach for the keyboard too: Tab stays in the menu and Escape is heard.
    const sidebar = document.getElementById("storybook-sidebar-region");
    for (const part of sidebar?.closest("#root > div")?.children ?? []) {
      if (part !== scrim && !part.contains(sidebar)) part.toggleAttribute("inert", open && RAIL.matches);
    }
  };

  const place = () => {
    const sidebar = document.getElementById("storybook-sidebar-region");
    if (!sidebar) return;
    if (toggle.parentElement !== sidebar) sidebar.append(toggle);
    // Inside Storybook's grid: from <body> it would cover the sidebar as well.
    const grid = sidebar.closest("#root > div");
    if (grid && scrim.parentElement !== grid) grid.append(scrim);
    // Icon-only rows need a name on hover; the row text is clipped, not removed.
    if (!RAIL.matches) return;
    sidebar.querySelectorAll<HTMLElement>("#storybook-explorer-tree .sidebar-item:not([data-parent-id]) :is(a, button)").forEach((row) => {
      if (!row.title && row.textContent) row.title = row.textContent.trim();
    });
  };
  onRedraw(place);

  toggle.addEventListener("click", () => set(!isOpen()));
  // A page row opens its page from the narrow bar; a group row needs its list, so the bar opens.
  document.addEventListener(
    "click",
    (event) => {
      if (!RAIL.matches || isOpen()) return;
      const row = (event.target as HTMLElement).closest?.("#storybook-explorer-tree .sidebar-item > button[aria-expanded]:first-child");
      if (row) {
        set(true);
        // Already expanded: only show it, do not fold it back.
        if (row.getAttribute("aria-expanded") === "true") event.stopPropagation();
      }
    },
    true,
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && RAIL.matches && isOpen() && !root.classList.contains("ds-search-open")) {
      set(false);
      toggle.focus();
    }
  });
  RAIL.addEventListener("change", () => set(false));
  // Documentation pages announce themselves with an event of their own.
  for (const opened of [STORY_PREPARED, DOCS_PREPARED]) api.on(opened, () => set(false));
  set(false);
}

/* ---- "İçeriğe Geç" --------------------------------------------------------- */

/** Storybook's skip link only changes the address: the focus stayed in the sidebar. It now lands on the page itself. */
export function mountSkipLink() {
  document.addEventListener("click", (event) => {
    if (!(event.target as HTMLElement).closest?.("a[href='#storybook-preview-wrapper']")) return;
    const frame = document.querySelector<HTMLIFrameElement>("#storybook-preview-iframe");
    const page = frame?.contentDocument;
    const main = page?.querySelector<HTMLElement>("main, [role='main']") ?? page?.body;
    if (!frame || !main) return;
    event.preventDefault();
    frame.focus();
    main.tabIndex = -1;
    main.style.outline = "none";
    main.focus({ preventScroll: true });
  });
}

/* ---- Phone drawer ----------------------------------------------------------- */

/** Storybook centres the current row when the drawer opens. For a row that is in the first screen anyway, that only cuts the logo. */
const closeDrawer = () => document.querySelector<HTMLElement>(DRAWER_CLOSE)?.click();

export function mountDrawerTop() {
  let shown: Element | null = null;
  onRedraw(() => {
    const menu = document.getElementById("storybook-mobile-menu");
    // Storybook's own version page, in English and hidden under the close button: not a stop for the keyboard.
    menu?.querySelector('a[href*="/settings/about"]')?.setAttribute("tabindex", "-1");
    if (menu === shown) return;
    shown = menu;
    if (!menu) return overlays().closed(closeDrawer);
    overlays().opened(closeDrawer);
    const until = performance.now() + 500;
    const settle = () => {
      const row = menu.querySelector<HTMLElement>(".sidebar-item[data-selected='true']");
      let box = row?.parentElement;
      while (box && box !== menu.parentElement && box.scrollTop === 0) box = box.parentElement;
      if (row && box && box.scrollTop > 0 && row.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop < box.clientHeight - 24) box.scrollTop = 0;
      if (performance.now() < until) requestAnimationFrame(settle);
    };
    settle();
  });
}

/* ---- Keyboard in the sidebar ---------------------------------------------- */

/**
 * Storybook keeps the focus on the box around the tree and paints a "highlighted" row:
 * no focus ring, nothing for a screen reader. Here the focus sits on that row itself.
 */
export function mountTreeFocus() {
  const menuOf = (node: EventTarget | null) => (node as HTMLElement | null)?.closest?.<HTMLElement>("#storybook-explorer-menu");
  const focusRow = (menu: HTMLElement) => {
    const tree = menu.querySelector<HTMLElement>("#storybook-explorer-tree");
    const id = tree?.dataset.highlightedItemId;
    const row = [...menu.querySelectorAll<HTMLElement>(".sidebar-item")].find((item) => item.dataset.itemId === id) ?? menu.querySelector(".sidebar-item");
    const target = row?.querySelector<HTMLElement>(":scope > :is(a, button)");
    if (target && target !== document.activeElement) target.focus({ preventScroll: true });
  };
  document.addEventListener("focusin", (event) => {
    const menu = menuOf(event.target);
    if (!menu) return;
    // Out of the tab order while a row holds the focus, or Shift+Tab would land here and bounce back.
    if (event.target === menu) focusRow(menu);
    menu.tabIndex = -1;
  });
  document.addEventListener("focusout", (event) => {
    const menu = menuOf(event.target);
    if (menu && !menu.contains(event.relatedTarget as Node | null)) menu.tabIndex = 0;
  });
  // The arrow keys of a tree: right opens a closed group, left closes an open one.
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const wanted = event.key === "ArrowRight" ? "false" : event.key === "ArrowLeft" ? "true" : null;
      const row = (event.target as HTMLElement).closest?.<HTMLElement>("#storybook-explorer-tree .sidebar-item > button[aria-expanded]");
      if (!wanted || row?.getAttribute("aria-expanded") !== wanted) return;
      event.preventDefault();
      event.stopPropagation();
      row.click();
    },
    true,
  );
  new MutationObserver(([change]) => {
    const menu = menuOf(change.target);
    if (menu && menu !== document.activeElement && menu.contains(document.activeElement)) focusRow(menu);
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-highlighted-item-id"] });
}

/* ---- Recently viewed ------------------------------------------------------ */

type StoryData = { id: string; title?: string; name?: string; type?: string };

export function mountPlaces(api: API) {
  const box = document.createElement("div");
  box.className = "ds-places";
  let showAll = false;

  const go = (path: string, example?: string) => (example ? openExample(api, example) : api.navigate(path));

  // The lists grow above the tree. While someone is using the sidebar that would push the row
  // under the pointer or the focus away, so a visit made elsewhere waits until they leave.
  let waiting = false;
  const inUse = () => {
    const bar = box.closest("#storybook-sidebar-region, #storybook-mobile-menu");
    return !!bar && (bar.matches(":hover") || !!bar.querySelector(":focus-visible"));
  };
  const flush = () => setTimeout(() => waiting && !inUse() && render(), 0);
  document.addEventListener("pointerout", flush);
  document.addEventListener("focusout", flush);

  const row = (item: Place, starred: boolean) => {
    const li = document.createElement("li");
    li.className = "ds-place";
    // The icon rules of the tree match on this id (scripts/sidebar-icons.mjs).
    li.dataset.itemId = item.path.split("/").pop();
    const open = document.createElement("button");
    open.type = "button";
    open.className = "ds-place__open";
    open.title = item.name;
    const name = document.createElement("span");
    name.textContent = item.name;
    open.append(name);
    if (placeKey(item) === currentKey(api)) open.setAttribute("aria-current", "page");
    open.addEventListener("click", () => go(item.path, item.example));
    const star = document.createElement("button");
    star.type = "button";
    star.className = "ds-place__star";
    star.title = starred ? "Favorilerden Çıkar" : "Favorilere Ekle";
    star.setAttribute("aria-label", `Favorilere Ekle: ${item.name}`);
    star.setAttribute("aria-pressed", String(starred));
    star.innerHTML = STAR;
    star.addEventListener("click", () => {
      toggleFavorite(item);
      // The row has moved to the other list: the focus goes with it.
      const moved = [...box.querySelectorAll<HTMLElement>(".ds-place__star")].find((el) => el.getAttribute("aria-label") === star.getAttribute("aria-label"));
      (moved ?? box.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });
    });
    li.append(open, star);
    return li;
  };

  const section = (id: string, title: string, rows: HTMLElement[], after?: HTMLElement) => {
    const el = document.createElement("section");
    el.setAttribute("aria-labelledby", id);
    const h = document.createElement("h2");
    h.id = id;
    h.textContent = title;
    const ul = document.createElement("ul");
    ul.append(...rows);
    el.append(h, ul);
    if (after) el.append(after);
    return el;
  };

  const render = (now = false) => {
    waiting = !now && inUse();
    if (waiting) return;
    const here = currentKey(api);
    const favorites = readFavorites();
    const recent = readRecents()
      .filter((item) => placeKey(item) !== here && !isFavorite(item, favorites))
      .slice(0, 3);
    box.hidden = !favorites.length && !recent.length;
    box.replaceChildren();
    if (favorites.length) {
      const long = favorites.length > FAVORITES_SHOWN + 1;
      const shown = long && !showAll ? favorites.slice(0, FAVORITES_SHOWN) : favorites;
      let more: HTMLButtonElement | undefined;
      if (long) {
        more = document.createElement("button");
        more.type = "button";
        more.className = "ds-places__more";
        more.textContent = showAll ? "Daha Az Göster" : `${favorites.length - FAVORITES_SHOWN} Tane Daha`;
        more.setAttribute("aria-expanded", String(showAll));
        more.addEventListener("click", () => {
          showAll = !showAll;
          render(true);
          box.querySelector<HTMLElement>(".ds-places__more")?.focus({ preventScroll: true });
        });
      }
      box.append(section("ds-favorites-title", "Favoriler", shown.map((item) => row(item, true)), more));
    }
    if (recent.length) box.append(section("ds-recents-title", "Son Bakılanlar", recent.map((item) => row(item, false))));
  };

  const place = () => {
    const tree = document.getElementById("storybook-explorer-tree");
    if (tree && tree.previousElementSibling !== box) tree.before(box);
  };

  /** Pages with their own row in the menu just below: listed again they would only push it down. */
  const isFixed = (id: string) => /^(cover|start|components)--/.test(id) || Object.values(KINDS).some((kind) => id === `${kind.slug}--overview`);

  /** Every page the visitor stops at, not only the ones opened from search. */
  const remember = () => {
    const story = api.getCurrentStoryData() as unknown as StoryData | undefined;
    if (!story?.title) return;
    const example = exampleById(new URLSearchParams(location.search).get("example"));
    if (example) pushRecent({ path: `/story/${KINDS[example.kind].slug}--overview`, name: example.name, example: example.id });
    else if (!isFixed(story.id)) {
      const page = story.title.split("/").pop()!;
      const own = story.type === "docs" || !story.name || story.name === page || story.name === "Varsayılan";
      pushRecent({ path: `/${story.type === "docs" ? "docs" : "story"}/${story.id}`, name: own ? page : `${page}, ${story.name}` });
    }
    render();
  };

  onRedraw(place);
  for (const opened of [STORY_PREPARED, DOCS_PREPARED]) api.on(opened, () => setTimeout(remember, 400));
  window.addEventListener("ds:query", () => setTimeout(remember, 50));
  window.addEventListener(RECENTS_EVENT, () => render());
  // A star is a direct request, from here or from the page: shown at once.
  onFavorites(() => render(true));
  render();
}

const FAVORITES_SHOWN = 5;
const STAR =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>';

function currentKey(api: API) {
  const story = api.getCurrentStoryData() as unknown as StoryData | undefined;
  if (!story) return "";
  const example = new URLSearchParams(location.search).get("example") ?? undefined;
  return placeKey({ path: `/${story.type === "docs" ? "docs" : "story"}/${story.id}`, example });
}

/* ---- Readiness, for .storybook/pretty-url.js ------------------------------ */

/**
 * `window.__DS_READY__` turns true once Storybook has chosen its first story.
 * The address may be cleaned up only after that. The sidebar row is no proof:
 * on a phone the tree does not exist until the drawer opens.
 */
export function mountReady(api: API) {
  const timer = window.setInterval(() => {
    if (!api.getCurrentStoryData()) return;
    window.clearInterval(timer);
    (window as Window & { __DS_READY__?: boolean }).__DS_READY__ = true;
  }, 50);
}

/* ---- Addresses that lead nowhere ----------------------------------------- */

/**
 * An address no page answers to: say it and offer the search, instead of opening the
 * cover in silence (pretty-url.js) or Storybook's English "Couldn't find story".
 */
export function mountLost(api: API) {
  const tell = (address: string) =>
    api.addNotification({
      id: "ds-lost",
      content: { headline: "Sayfa Bulunamadı", subHeadline: `${address} adresinde bir sayfa yok. Aradığını ⌘K ile bulabilirsin.` },
      duration: 10_000,
    });
  const shell = window as Window & { __DS_LOST__?: string; __SB_LANDING__?: Record<string, string> };
  if (shell.__DS_LOST__ && shell.__DS_LOST__ !== "/") tell(shell.__DS_LOST__);
  // `/heroes?example=…` with a name no example has: the gallery opens, but not without a word.
  const example = new URLSearchParams(location.search).get("example");
  if (example && !exampleById(example) && !exampleByStory(example)) tell(`${location.pathname}?example=${example}`);
  api.on(STORY_MISSING, (id?: string) => {
    if (!id) return;
    const group = id.split("--")[0];
    tell(`/${group}/${id.slice(group.length + 2)}`);
    const landing = shell.__SB_LANDING__?.[group] ?? "cover--overview";
    api.navigate(`/${landing.endsWith("--docs") ? "docs" : "story"}/${landing}`);
  });
}
