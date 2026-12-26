import type { API } from "storybook/manager-api";
import { openGallery, viewParams } from "./open-example";
import { readFavorites } from "./favorites";
import { pushRecent, readRecents, type Recent } from "./recents";
import { storyIndex } from "./story-index";
import { SEARCH_ALIASES } from "./search-aliases";
import {
  SECTION_TITLES,
  buildCatalog,
  closest,
  fold,
  groupResults,
  search,
  sectionOf,
  type Doc,
  type IndexEntry,
  type RegistryItem,
  type SectionKey,
} from "./search-core";
import { overlays } from "./overlay-history";
import { DRAWER_CLOSE, DRAWER_OPEN } from "./shell";

/**
 * Katalog araması (⌘K, "/" ya da kenar çubuğundaki "Ara" kutusu). Storybook'un
 * kendi arama kutusu gizlenir (manager-head.html → .ds-search*), yerine bu
 * pencere açılır. Puanlama search-core.ts'te; burada yalnız pencere, klavye
 * ve gezinme. Eklenti API'si olmadan düz DOM: kabuk Storybook sürümüne bağlı
 * kalmasın (yalnız `api.navigate`).
 */

/** Starting points of an empty search: the most asked components and a few examples. */
const POPULAR = ["combobox", "app-shell", "dialog", "data-table", "toast", "date-picker"];
const FEATURED = ["hero-showcase", "section-pricing", "screen-login", "screen-support-dashboard"];
const ICONS = {
  search:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  component:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  page:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M9 20V9"/></svg>',
  example:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
  favorite:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" fill="currentColor"/></svg>',
  recent:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

/** Eşleşen parçaları <mark> ile sarar; Türkçe harf katlamasına duyarsız (ı=i). */
function highlight(text: string, query: string): string {
  const tokens = fold(query).split(" ").filter((t) => t.length >= 2);
  if (!tokens.length) return esc(text);
  const folded = [...text].map((c) => fold(c).slice(0, 1) || " ").join("");
  const hit = new Array<boolean>(text.length).fill(false);
  for (const t of tokens) {
    for (let i = folded.indexOf(t); i !== -1; i = folded.indexOf(t, i + 1)) {
      // Yalnız sözcük başında: "ara" yazınca "Kaydırıcı"nın içi boyanmaz.
      if (i === 0 || folded[i - 1] === " ") for (let k = i; k < i + t.length; k++) hit[k] = true;
    }
  }
  let out = "";
  let open = false;
  [...text].forEach((c, i) => {
    if (hit[i] && !open) (out += "<mark>"), (open = true);
    if (!hit[i] && open) (out += "</mark>"), (open = false);
    out += esc(c);
  });
  return open ? out + "</mark>" : out;
}

/** "Bölümler · Fiyat": phones have room for the last part only (manager-head.html). */
const whereHtml = (where: string) => {
  const cut = where.lastIndexOf(" · ");
  return cut < 0 ? esc(where) : `<span class="ds-search__parent">${esc(where.slice(0, cut))} · </span>${esc(where.slice(cut + 3))}`;
};

const sameAddress = (a: { path: string; example?: string }, b: { path: string; example?: string }) =>
  a.path === b.path && a.example === b.example;

/** Thumbnails follow the catalog theme; the files sit in `public/thumbs/`. */
const theme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const thumb = (id: string) =>
  `<span class="ds-search__thumb"><img alt="" loading="lazy" decoding="async" data-thumb="${esc(id)}" src="./thumbs/${esc(id)}-${theme()}.webp" /></span>`;

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function mountSearch(api: API) {
  let docs: Doc[] = [];
  let loaded = false;
  const build = (entries: IndexEntry[], registry: RegistryItem[]) => {
    docs = buildCatalog(entries, registry, SEARCH_ALIASES);
    loaded = true;
  };
  const ready = Promise.all([
    storyIndex<IndexEntry>(),
    fetch("./components.json")
      .then((r) => r.json() as Promise<{ items: RegistryItem[] }>)
      .catch(() => ({ items: [] as RegistryItem[] })),
  ])
    .then(([index, reg]) => build(Object.values(index.entries), reg.items))
    // Without the index the examples and galleries are still searchable.
    .catch(() => build([], []));

  /* ---- Kenar çubuğundaki tetik: Storybook'un arama kutusunun yerinde ---- */
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ds-search-trigger";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = `${ICONS.search}<span>Ara: Bileşen, Sayfa, Örnek</span><kbd>${isMac() ? "⌘" : "Ctrl"} K</kbd>`;
  trigger.addEventListener("click", () => open());
  const barTrigger = document.createElement("button");
  barTrigger.type = "button";
  barTrigger.className = "ds-bar-search";
  barTrigger.setAttribute("aria-haspopup", "dialog");
  barTrigger.innerHTML = `${ICONS.search}<span>Ara</span>`;
  barTrigger.addEventListener("click", () => open());
  const place = () => {
    const box = document.querySelector('div[role="search"][data-sb-landmark]');
    if (box && trigger.nextElementSibling !== box) box.before(trigger);
    // Only the phone layout has this bar; there the trigger above hides inside the drawer.
    const bar = document.querySelector("header.sb-bar");
    if (bar && barTrigger.parentElement !== bar) bar.append(barTrigger);
  };
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });

  /* ---- Pencere ---- */
  const root = document.createElement("div");
  root.className = "ds-search";
  root.hidden = true;
  root.innerHTML = `
    <div class="ds-search__scrim" data-close></div>
    <div class="ds-search__panel" role="dialog" aria-modal="true" aria-label="Katalogda Ara">
      <div class="ds-search__field">
        ${ICONS.search}
        <input type="text" role="combobox" aria-label="Katalogda Ara" aria-expanded="true" aria-controls="ds-search-list" aria-autocomplete="list"
          autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Bileşen ya da örnek ara" />
        <button type="button" class="ds-search__esc" data-close aria-label="Kapat (Esc)"><span class="ds-touch">Kapat</span><span class="ds-keys">Esc</span></button>
      </div>
      <div class="ds-search__body">
        <div class="ds-search__empty" hidden></div>
        <div class="ds-search__list" id="ds-search-list" role="listbox" aria-label="Sonuçlar"></div>
        <p class="ds-search__tip" hidden>İpucu: İngilizce ad da olur (<em>modal</em>, <em>sidebar</em>, <em>pricing</em>); harf hatası affedilir.</p>
      </div>
      <div class="ds-search__foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> Gez</span><span><kbd>↵</kbd> Aç</span><span><kbd>Esc</kbd> Kapat</span>
        <span class="ds-search__count"></span>
      </div>
      <p class="ds-search__live" role="status" aria-live="polite"></p>
    </div>`;
  document.body.append(root);
  const input = root.querySelector("input") as HTMLInputElement;
  const escButton = root.querySelector(".ds-search__esc") as HTMLButtonElement;
  const body = root.querySelector(".ds-search__body") as HTMLElement;
  const list = root.querySelector(".ds-search__list") as HTMLElement;
  const empty = root.querySelector(".ds-search__empty") as HTMLElement;
  const tip = root.querySelector(".ds-search__tip") as HTMLElement;
  const count = root.querySelector(".ds-search__count") as HTMLElement;
  const live = root.querySelector(".ds-search__live") as HTMLElement;

  /** One row of the listbox: a place to open, or "show all" of a group. */
  type Row = { doc: Doc } | { more: SectionKey };
  let rows: Row[] = [];
  let active = 0;
  let lastFocus: HTMLElement | null = null;
  const expanded = new Set<SectionKey>();

  const option = (row: Row, inner: string, extra = "") => {
    const i = rows.push(row) - 1;
    return `<div class="ds-search__opt${extra}" role="option" id="ds-opt-${i}" data-i="${i}" aria-selected="${i === active}">${inner}</div>`;
  };

  /** `labelKind` says what a row is when its group heading does not. */
  const docRow = (doc: Doc, q: string, labelKind: boolean, icon?: string) => {
    const media = doc.example
      ? thumb(doc.example)
      : doc.kind === "component" && doc.code
      ? thumb(`c/${doc.code}`)
      : `<span class="ds-search__icon">${icon ?? (doc.variantOf ? ICONS.example : doc.kind === "component" ? ICONS.component : ICONS.page)}</span>`;
    let where = doc.group.join(" · ");
    if (doc.variantOf) where = `${doc.variantOf} sayfasında örnek`;
    else if (doc.kind === "gallery") where = "Galeri";
    else if (doc.example) where = labelKind ? doc.group.join(" · ") : doc.group[doc.group.length - 1];
    else if (labelKind) where = doc.group.join(" · ") || SECTION_TITLES[sectionOf(doc)];
    const code = doc.code && !doc.variantOf ? `<code>${esc(doc.code)}</code>` : "";
    const desc = doc.desc && (q || doc.example) ? `<span class="ds-search__desc">${esc(doc.desc.replace(/`|\*\*/g, ""))}</span>` : "";
    return option(
      { doc },
      `${media}<span class="ds-search__text"><span class="ds-search__name">${highlight(doc.name, q)}</span>${desc}</span>
      <span class="ds-search__meta"><span class="ds-search__where">${whereHtml(where)}</span>${code}</span>`,
    );
  };

  const group = (key: string, title: string, inner: string) =>
    inner
      ? `<div role="group" aria-labelledby="ds-group-${key}"><div class="ds-search__head" role="presentation" id="ds-group-${key}">${title}</div>${inner}</div>`
      : "";

  const galleries = () => docs.filter((d) => d.kind === "gallery");

  const render = () => {
    const q = input.value.trim();
    rows = [];
    let html = "";
    let message = "";
    let announce = "";
    if (!loaded) {
      message = "<span>Katalog yükleniyor…</span>";
    } else if (!q) {
      const known = (places: readonly Recent[]) => places.map((r) => docs.find((d) => sameAddress(r, d))).filter((d): d is Doc => !!d);
      const favorites = known(readFavorites()).slice(0, 5);
      html += group("favorites", "Favoriler", favorites.map((d) => docRow(d, "", true, ICONS.favorite)).join(""));
      const recent = known(readRecents())
        .filter((d) => !favorites.includes(d))
        .slice(0, 4);
      html += group("recent", "Son Açılanlar", recent.map((d) => docRow(d, "", true, ICONS.recent)).join(""));
      const fresh = (d: Doc | undefined): d is Doc => !!d && !recent.includes(d) && !favorites.includes(d);
      const featured = FEATURED.map((id) => docs.find((d) => d.example === id)).filter(fresh);
      html += group("start", "Örneklerden Başla", featured.map((d) => docRow(d, "", true)).join(""));
      html += group("galleries", "Galeriler", galleries().filter(fresh).map((d) => docRow(d, "", false)).join(""));
      const popular = POPULAR.map((c) => docs.find((d) => d.code === c && !d.variantOf)).filter(fresh);
      html += group("popular", "Sık Aranan Bileşenler", popular.map((d) => docRow(d, "", false)).join(""));
    } else {
      const results = search(docs, q);
      if (results.length) {
        for (const section of groupResults(results, expanded)) {
          let inner = section.docs.map((d) => docRow(d, q, section.key === "best")).join("");
          if (section.hidden) {
            inner += option(
              { more: section.key },
              `<span class="ds-search__name">Tümünü Göster</span><span class="ds-search__where">${section.hidden} sonuç daha</span>`,
              " ds-search__more",
            );
          }
          html += group(section.key, section.title, inner);
        }
        announce = `${results.length} sonuç`;
      } else {
        const near = closest(docs, q);
        message = `<strong>“${esc(q)}” için sonuç yok</strong><span>${
          near.length ? "Yazımı en yakın olanlar aşağıda." : "Türkçe ya da İngilizce başka bir adla dene ya da bir galeriye bak."
        }</span>`;
        html += group("near", "Bunu mu Demek İstedin?", near.map((d) => docRow(d, "", true)).join(""));
        html += group("galleries", "Galeriler", galleries().map((d) => docRow(d, "", false)).join(""));
        announce = near.length ? `Sonuç yok, ${near.length} öneri var` : "Sonuç yok";
      }
    }
    list.innerHTML = html;
    empty.innerHTML = message;
    empty.hidden = !message;
    tip.hidden = !loaded || !!q;
    count.textContent = q && loaded ? announce : "";
    live.textContent = announce;
    if (active >= rows.length) active = 0;
    mark();
  };

  const mark = (scroll = true) => {
    list.querySelectorAll<HTMLElement>(".ds-search__opt").forEach((el) => {
      const on = Number(el.dataset.i) === active;
      el.setAttribute("aria-selected", String(on));
      // The first row brings its group heading (and any message) with it.
      if (on && scroll) active === 0 ? (body.scrollTop = 0) : el.scrollIntoView({ block: "nearest" });
    });
    if (rows.length) input.setAttribute("aria-activedescendant", `ds-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const choose = (row: Row | undefined) => {
    if (!row) return;
    if ("more" in row) {
      // The first newly shown row takes the place of "show all".
      expanded.add(row.more);
      render();
      input.focus();
      return;
    }
    const { doc } = row;
    pushRecent(doc);
    close(true);
    if (doc.example || doc.kind === "gallery") openGallery(api, doc.path.replace("/story/", ""), { example: doc.example });
    else {
      api.setQueryParams(viewParams());
      api.navigate(doc.path);
    }
  };

  const reset = () => {
    active = 0;
    expanded.clear();
    body.scrollTop = 0;
    render();
  };

  /**
   * On a phone the trigger sits in the navigation drawer, a modal that makes
   * everything outside it inert, this dialog included. The drawer goes first.
   */
  function leaveDrawer() {
    if (!document.getElementById("storybook-mobile-menu")) return;
    document.querySelector<HTMLElement>(DRAWER_CLOSE)?.click();
    lastFocus = document.querySelector<HTMLElement>(DRAWER_OPEN);
    const free = () => {
      root.inert = false;
      root.removeAttribute("aria-hidden");
    };
    free();
    // The modal marks its surroundings again while it animates out.
    const watch = new MutationObserver(() => (root.inert || root.hasAttribute("aria-hidden")) && !root.hidden && (free(), input.focus()));
    watch.observe(root, { attributes: true, attributeFilter: ["inert", "aria-hidden"] });
    window.setTimeout(() => watch.disconnect(), 1500);
  }

  function open() {
    if (!root.hidden) return;
    lastFocus = document.activeElement as HTMLElement | null;
    // ⌘K inside the preview: the frame is what has focus here, the button that had it is one document down.
    if (lastFocus instanceof HTMLIFrameElement) lastFocus = (lastFocus.contentDocument?.activeElement as HTMLElement | null) ?? lastFocus;
    leaveDrawer();
    root.hidden = false;
    overlays().opened(close);
    document.documentElement.classList.add("ds-search-open");
    input.value = "";
    reset();
    ready.then(render);
    // At once: whatever is typed right after ⌘K belongs to the field.
    input.focus();
  }
  /** `leads`: a page was picked and opens next. */
  function close(leads?: boolean) {
    if (root.hidden) return;
    root.hidden = true;
    overlays().closed(close, leads);
    document.documentElement.classList.remove("ds-search-open");
    lastFocus?.focus?.();
  }

  // A theme switch while the dialog is open swaps the thumbnails.
  new MutationObserver(() => {
    list.querySelectorAll<HTMLImageElement>("img[data-thumb]").forEach((img) => {
      img.hidden = false;
      img.src = `./thumbs/${img.dataset.thumb}-${theme()}.webp`;
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // A missing file leaves the fixed box empty. `error` does not bubble: capture it.
  list.addEventListener("error", (e) => ((e.target as HTMLElement).hidden = true), true);

  // A page still loading behind the dialog may call `focus()` in the preview frame: take it back.
  root.addEventListener("focusout", () =>
    window.setTimeout(() => {
      if (!root.hidden && !root.contains(document.activeElement) && document.hasFocus()) input.focus();
    }, 0),
  );

  input.addEventListener("input", reset);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!rows.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      mark();
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows[active]);
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      // İlk Esc yazıyı siler, ikincisi kapatır (yazdığını kaybetmeden vazgeçebilirsin).
      if (input.value) {
        input.value = "";
        input.focus();
        reset();
      } else close();
    } else if (e.key === "Tab") {
      // Focus stays inside: the field and the close button are the two stops.
      e.preventDefault();
      (document.activeElement === input ? escButton : input).focus();
    }
  });
  list.addEventListener("mousemove", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".ds-search__opt");
    if (el && Number(el.dataset.i) !== active) {
      active = Number(el.dataset.i);
      mark(false);
    }
  });
  // Clicking a row keeps the focus in the field.
  list.addEventListener("mousedown", (e) => e.preventDefault());
  list.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".ds-search__opt");
    if (el) choose(rows[Number(el.dataset.i)]);
  });
  root.addEventListener("click", (e) => {
    // The second press of the double click that opened the search does not close it.
    if (e.detail < 2 && (e.target as HTMLElement).closest("[data-close]")) close();
  });

  // Kısayollar: ⌘K / Ctrl+K her yerde, "/" yazı alanı dışında.
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      // On the palette's own page, and inside an example that has one, the example answers.
      const page = t?.ownerDocument;
      if (page && page !== document && (page.querySelector('.sbdocs .sb-anchor[id*="--command-palette--"]') || t.closest(".docs-story"))) return;
      e.preventDefault();
      if (root.hidden) open();
      else close();
    } else if (e.key === "/" && !typing && root.hidden) {
      // A page with a search field in its header that says "/": that field is meant.
      const doc = document.querySelector<HTMLIFrameElement>("#storybook-preview-iframe")?.contentDocument;
      const own = doc?.querySelector<HTMLElement>('main header [aria-keyshortcuts="/"]');
      if (own && t?.ownerDocument === doc) return;
      if (own && t === document.body) {
        e.preventDefault();
        return own.focus();
      }
      e.preventDefault();
      open();
    }
  };
  document.addEventListener("keydown", onKey);
  // Önizleme çerçevesinin içindeyken de çalışsın (odak çoğu zaman bileşen sayfasında).
  const hookFrame = () => {
    const frame = document.querySelector<HTMLIFrameElement>("#storybook-preview-iframe");
    try {
      const doc = frame?.contentDocument;
      if (doc && !(doc as Document & { __dsSearch?: boolean }).__dsSearch) {
        (doc as Document & { __dsSearch?: boolean }).__dsSearch = true;
        doc.addEventListener("keydown", onKey);
      }
    } catch {
      /* başka kökenli çerçeve */
    }
  };
  setInterval(hookFrame, 1500);
}
