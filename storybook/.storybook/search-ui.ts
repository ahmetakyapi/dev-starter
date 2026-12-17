import type { API } from "storybook/manager-api";
import { SEARCH_ALIASES } from "./search-aliases";
import { buildDocs, fold, search, suggest, type Doc, type IndexEntry, type RegistryItem } from "./search-core";

/**
 * Katalog araması (⌘K, "/" ya da kenar çubuğundaki "Ara" kutusu). Storybook'un
 * kendi arama kutusu gizlenir (manager-head.html → .ds-search*), yerine bu
 * pencere açılır. Puanlama search-core.ts'te; burada yalnız pencere, klavye
 * ve gezinme. Eklenti API'si olmadan düz DOM: kabuk Storybook sürümüne bağlı
 * kalmasın (yalnız `api.navigate`).
 */

const RECENT_KEY = "ds-search-recent";
/** Boş aramada "sık aranan" kısayollar: en çok sorulan bileşenler ve sayfalar. */
const POPULAR = ["combobox", "app-shell", "dialog", "data-table", "toast", "date-picker", "command-palette", "chat-composer"];

const ICONS = {
  search:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  component:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  page:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M9 20V9"/></svg>',
  example:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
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

type Recent = { path: string; name: string };
const readRecent = (): Recent[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as Recent[];
  } catch {
    return [];
  }
};
const pushRecent = (doc: Doc) => {
  const list = [{ path: doc.path, name: doc.name }, ...readRecent().filter((r) => r.path !== doc.path)].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* depolama kapalı */
  }
};

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function mountSearch(api: API) {
  let docs: Doc[] = [];
  const ready = Promise.all([
    fetch("./index.json").then((r) => r.json() as Promise<{ entries: Record<string, IndexEntry> }>),
    fetch("./r/registry.json")
      .then((r) => r.json() as Promise<{ items: RegistryItem[] }>)
      .catch(() => ({ items: [] as RegistryItem[] })),
  ]).then(([index, reg]) => {
    docs = buildDocs(Object.values(index.entries), reg.items, SEARCH_ALIASES);
  });

  /* ---- Kenar çubuğundaki tetik: Storybook'un arama kutusunun yerinde ---- */
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ds-search-trigger";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = `${ICONS.search}<span>Ara: Bileşen, Sayfa, Örnek</span><kbd>${isMac() ? "⌘" : "Ctrl"} K</kbd>`;
  trigger.addEventListener("click", () => open());
  const place = () => {
    const box = document.querySelector('div[role="search"][data-sb-landmark]');
    if (box && trigger.nextElementSibling !== box) box.before(trigger);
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
        <input type="text" role="combobox" aria-expanded="true" aria-controls="ds-search-list" aria-autocomplete="list"
          autocomplete="off" spellcheck="false" placeholder="Bileşen, sayfa ya da örnek ara (Türkçe ya da İngilizce)" />
        <button type="button" class="ds-search__esc" data-close aria-label="Aramayı Kapat">Esc</button>
      </div>
      <div class="ds-search__body" id="ds-search-list" role="listbox" aria-label="Sonuçlar"></div>
      <div class="ds-search__foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> Gez</span><span><kbd>↵</kbd> Aç</span><span><kbd>Esc</kbd> Kapat</span>
        <span class="ds-search__count"></span>
      </div>
      <p class="ds-search__live" role="status" aria-live="polite"></p>
    </div>`;
  document.body.append(root);
  const input = root.querySelector("input") as HTMLInputElement;
  const body = root.querySelector(".ds-search__body") as HTMLElement;
  const count = root.querySelector(".ds-search__count") as HTMLElement;
  const live = root.querySelector(".ds-search__live") as HTMLElement;

  let shown: Doc[] = [];
  let active = 0;
  let lastFocus: HTMLElement | null = null;

  const row = (doc: Doc, i: number, q: string, icon?: string) => {
    const kind = icon ?? (doc.variantOf ? ICONS.example : doc.kind === "component" ? ICONS.component : ICONS.page);
    const where = doc.variantOf ? `${doc.variantOf} sayfasında örnek` : doc.group.join(" · ");
    const code = doc.code && !doc.variantOf ? `<code>${esc(doc.code)}</code>` : "";
    const desc = doc.desc && q ? `<span class="ds-search__desc">${esc(doc.desc.replace(/`/g, ""))}</span>` : "";
    return `<div class="ds-search__opt" role="option" id="ds-opt-${i}" data-i="${i}" aria-selected="${i === active}">
      <span class="ds-search__icon">${kind}</span>
      <span class="ds-search__text"><span class="ds-search__name">${highlight(doc.name, q)}</span>${desc}</span>
      <span class="ds-search__meta"><span class="ds-search__where">${esc(where)}</span>${code}</span>
    </div>`;
  };

  const render = () => {
    const q = input.value.trim();
    let html = "";
    shown = [];
    if (!q) {
      const recent = readRecent()
        .map((r) => docs.find((d) => d.path === r.path))
        .filter((d): d is Doc => !!d);
      if (recent.length) {
        html += `<div class="ds-search__head" role="presentation">Son Açılanlar</div>`;
        for (const d of recent) html += row(d, shown.push(d) - 1, "", ICONS.recent);
      }
      const popular = POPULAR.map((c) => docs.find((d) => d.code === c && !d.variantOf)).filter((d): d is Doc => !!d && !recent.includes(d));
      if (popular.length) {
        html += `<div class="ds-search__head" role="presentation">Sık Arananlar</div>`;
        for (const d of popular) html += row(d, shown.push(d) - 1, "");
      }
      html += `<p class="ds-search__tip">İpucu: İngilizce ad da olur (<em>modal</em>, <em>sidebar</em>, <em>combo</em>); harf hatası affedilir.</p>`;
      count.textContent = "";
    } else {
      const results = search(docs, q);
      const groups: [string, Doc[]][] = [
        ["Bileşenler", results.filter((r) => r.doc.kind === "component").map((r) => r.doc)],
        ["Sayfalar ve Ekranlar", results.filter((r) => r.doc.kind === "page" && !r.doc.variantOf).map((r) => r.doc)],
        ["Örnekler", results.filter((r) => r.doc.variantOf).map((r) => r.doc).slice(0, 8)],
      ];
      // Grup sırası en iyi sonuca göre: aranan şey bir sayfaysa sayfalar üstte.
      const best = results[0]?.doc;
      if (best && best.kind === "page" && !best.variantOf) groups.unshift(groups.splice(1, 1)[0]);
      for (const [title, list] of groups) {
        if (!list.length) continue;
        html += `<div class="ds-search__head" role="presentation">${title}</div>`;
        for (const d of list) html += row(d, shown.push(d) - 1, q);
      }
      if (!shown.length) {
        const s = suggest(docs, q);
        html = `<div class="ds-search__empty"><strong>“${esc(q)}” için sonuç yok</strong>
          ${s ? `<span>Şunu mu demek istedin:</span>` : ""}
          <span>Türkçe ya da İngilizce adla, kısaltmayla dene: <em>tarih</em>, <em>date</em>, <em>table</em>.</span></div>`;
        if (s) html = html.replace("<span>Şunu mu demek istedin:</span>", `<span>Şunu mu demek istedin:</span>${row(s, shown.push(s) - 1, "")}`);
      }
      count.textContent = shown.length ? `${shown.length} sonuç` : "";
      live.textContent = shown.length ? `${shown.length} sonuç` : "Sonuç yok";
    }
    body.innerHTML = html;
    if (active >= shown.length) active = 0;
    mark();
  };

  const mark = () => {
    body.querySelectorAll<HTMLElement>(".ds-search__opt").forEach((el) => {
      const on = Number(el.dataset.i) === active;
      el.setAttribute("aria-selected", String(on));
      if (on) el.scrollIntoView({ block: "nearest" });
    });
    if (shown.length) input.setAttribute("aria-activedescendant", `ds-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const go = (doc: Doc | undefined) => {
    if (!doc) return;
    pushRecent(doc);
    close();
    api.navigate(doc.path);
  };

  function open() {
    if (!root.hidden) return;
    lastFocus = document.activeElement as HTMLElement | null;
    root.hidden = false;
    document.documentElement.classList.add("ds-search-open");
    input.value = "";
    active = 0;
    render();
    ready.then(render);
    requestAnimationFrame(() => input.focus());
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true;
    document.documentElement.classList.remove("ds-search-open");
    lastFocus?.focus?.();
  }

  input.addEventListener("input", () => {
    active = 0;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
      mark();
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(shown[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      // İlk Esc yazıyı siler, ikincisi kapatır (yazdığını kaybetmeden vazgeçebilirsin).
      if (input.value) {
        input.value = "";
        render();
      } else close();
    } else if (e.key === "Tab") {
      // Pencere tek alanlı: odak dışarı kaçmaz.
      e.preventDefault();
    }
  });
  body.addEventListener("mousemove", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".ds-search__opt");
    if (el && Number(el.dataset.i) !== active) {
      active = Number(el.dataset.i);
      mark();
    }
  });
  body.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".ds-search__opt");
    if (el) go(shown[Number(el.dataset.i)]);
  });
  root.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("[data-close]")) close();
  });

  // Kısayollar: ⌘K / Ctrl+K her yerde, "/" yazı alanı dışında.
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (root.hidden) open();
      else close();
    } else if (e.key === "/" && !typing && root.hidden) {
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
