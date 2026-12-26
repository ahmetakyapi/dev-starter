import { createElement } from "react";
import { addons, type API } from "storybook/manager-api";
import { GLOBALS_UPDATED, SET_GLOBALS, STORY_PREPARED } from "storybook/internal/core-events";
import { firstLook, rememberLook } from "./look";
import { THEMES, paletteCss } from "./manager-theme";
import { mountSearch } from "./search-ui";
import { storyIndex } from "./story-index";
import { DRAWER_CLOSE, DRAWER_OPEN, mountDrawerTop, mountLost, mountNames, mountRail, mountReady, mountPlaces, mountSkipLink, mountTreeFocus } from "./shell";
import { paletteFor } from "../stories/examples/palettes";
import { PALETTES } from "./palettes";
import { palettes } from "../../packages/@ahmet/theme/tokens";

/* Storybook'un kendi arayüzü de board dilinde ve ARAÇ ÇUBUĞUNU İZLER:
   Tema (Açık/Koyu) ve Palet seçilince yalnız tuval değil, sidebar, araç
   çubuğu ve belge de döner. Eklenti yok: kanal olayları (`SET_GLOBALS`,
   `GLOBALS_UPDATED`) + `api.setOptions({ theme })`. Seçili satırın rengi
   paletten (manager-head.html, değişkenler `paletteCss()`ten). */

type Item = { name: string; tags?: string[]; type?: string; depth?: number; children?: string[] };

/**
 * Etiket: belge sayfaları "Docs" yerine "Belge" (yalnız görünen ad; adres
 * `…--docs` kalır, README bağlantıları ve İngilizce adres denetimi bozulmaz).
 * "yeni" etiketli bileşenin adının yanında küçük "Yeni" hapı; üst grupta yok:
 * beş grup birden "Yeni" deyince hiçbiri ayırt edilmiyordu.
 */
function renderLabel(item: Item) {
  if (item.type === "docs" && item.name === "Docs") return "Belge";
  // Alt grup (Bileşenler/Temel, Tema/Paletler…): yanında kaç sayfa olduğu,
  // soluk ve sağa yaslı. Grubu açmadan "burada ne kadar şey var" okunur.
  const count = item.type === "group" && (item.depth ?? 0) > 0 && item.children?.length ? item.children.length : 0;
  const isNew = item.tags?.includes("yeni") && item.type === "component";
  if (!count && !isNew) return undefined;
  return createElement(
    "span",
    { className: "ds-label" },
    item.name,
    isNew ? createElement("span", { className: "ds-new", "aria-label": "yeni bileşen" }, "Yeni") : null,
    count ? createElement("span", { className: "ds-count", "aria-label": `${count} sayfa` }, String(count)) : null,
  );
}

/** `?globals=theme:dark;palette:violet` wins over the visitor's own choice. */
const startLook = () => {
  const inAddress = new URLSearchParams(location.search).get("globals")?.split(";").map((pair) => pair.split(":")) ?? [];
  return { ...firstLook(), ...Object.fromEntries(inAddress) } as Record<string, string>;
};

addons.setConfig({
  theme: THEMES[startLook().theme === "dark" ? "dark" : "light"],
  // showRoots kapalı: açıkken tek düzeyli başlıklar (Vitrin, Başlangıç) her
  // zaman bölüm başlıklarının ÜSTÜNE çıkıyor ve storySort sırası bozuluyordu.
  sidebar: { showRoots: false, renderLabel },
  // Tek harf düzen kısayolları KAPALI (27 Kasım 2026, sahibinin geri bildirimi: "değişik bir
  // edit moduna giriyoruz, çıkmak zor"): odak kenar çubuğundayken F/S/A/T/D'ye yanlışlıkla
  // basmak tam ekranı, kenar çubuğunu, paneli ve araç çubuğunu değiştiriyordu.
  enableShortcuts: false,
  // The addon panel (props, events, accessibility) is opt-in: it took a third of every preview.
  showPanel: false,
});

/* Düzen koruması: Storybook düzeni (tam ekran, gizli kenar çubuğu, gizli araç çubuğu)
   tarayıcıda saklar; "garip mod" yenileyince de sürüyordu. Her açılışta varsayılan düzene
   dönülür. Düzen yine de değişirse (ayarlar menüsü, "Kapat" butonu) sol altta tek buton
   "Düzeni Sıfırla" çıkar; Esc de aynı işi görür (yazı alanında ve açık diyalogda değil).
   Telefonda kenar çubuğu zaten çekmece: orada yalnız tam ekran ve araç çubuğu denetlenir. */
addons.register("dev-starter/layout-guard", (api: API) => {
  const desktop = () => window.matchMedia("(min-width: 600px)").matches;
  // SB 10 araç çubuğu durumunu okuyan bir API vermiyor (getState yok): çubuk DOM'da `section.sb-bar`.
  const toolbarShown = () => !!document.querySelector("section.sb-bar");
  const odd = () => api.getIsFullscreen() || !toolbarShown() || (desktop() && !api.getIsNavShown());
  const reset = () => {
    // Panel düzene dahil değil: sayfa hikayelerinde page-stories eklentisi onu kapalı tutar.
    const panel = api.getIsPanelShown();
    if (api.getIsFullscreen()) api.toggleFullscreen(false);
    if (!toolbarShown()) api.toggleToolbar(true);
    if (desktop() && !api.getIsNavShown()) api.toggleNav(true);
    // Storybook kenar çubuğunu açarken paneli de gecikmeli geri getiriyor: bir süre sonra eski haline.
    if (!panel) for (const ms of [60, 250]) setTimeout(() => api.getIsPanelShown() && api.togglePanel(false), ms);
  };

  const button = document.createElement("button");
  button.type = "button";
  button.className = "ds-layout-reset";
  button.hidden = true;
  button.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Düzeni Sıfırla</span><kbd>Esc</kbd>';
  button.addEventListener("click", () => {
    reset();
    sync();
  });
  const sync = () => {
    if (!button.isConnected) document.body.append(button);
    button.hidden = !odd();
    // While the toolbar stands the button sits in it; over the page it would cover the text.
    button.toggleAttribute("data-in-bar", toolbarShown());
  };

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !odd()) return;
    const t = event.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector("dialog[open], [role='dialog']")) return;
    reset();
    sync();
  });

  // Açılışta saklanmış "garip" düzeni temizle (Storybook durumu kurduktan sonra).
  setTimeout(() => {
    reset();
    sync();
  }, 300);
  window.setInterval(sync, 700);
});

addons.register("dev-starter/theme-sync", (api: API) => {
  const style = document.createElement("style");
  style.dataset.devStarter = "palettes";
  style.textContent = paletteCss();
  document.head.appendChild(style);

  let current = "";
  let chosen: string | undefined;
  const apply = (globals: Record<string, unknown> | undefined) => {
    const mode = globals?.theme === "dark" || globals?.theme === "Koyu" ? "dark" : "light";
    const palette = paletteFor(globals?.palette);
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.palette = palette;
    if (current !== mode) {
      current = mode;
      api.setOptions({ theme: THEMES[mode] });
    }
  };
  apply(startLook());
  const pick = (globals: Record<string, unknown>) => `${globals.theme}/${globals.palette}`;
  api.on(SET_GLOBALS, ({ globals }: { globals: Record<string, unknown> }) => {
    chosen = pick(globals);
    apply(globals);
  });
  api.on(GLOBALS_UPDATED, ({ globals, userGlobals = globals }: { globals: Record<string, unknown>; userGlobals?: Record<string, unknown> }) => {
    apply(globals);
    // Only a switch by the visitor is remembered: a story's own theme and a shared link are not a choice.
    const now = pick(userGlobals);
    if (chosen !== undefined && chosen !== now) rememberLook(userGlobals);
    chosen = now;
  });
});

/* Sayfa niteliğindeki hikayelerde (tanıtım, vitrin, örnek uygulama) eklenti
   paneli kapanır: kapak ilk ekranın üçte birini "This story has no controls"
   kutusuna veriyordu. Panel yalnız BİZ kapattıysak geri açılır; kullanıcı
   kendi kapattıysa bileşen sayfasına geçince kapalı kalır. */
const PAGE_STORIES = /^(cover|showcase|demo-app|portal|start|pattern-library|references|landing|gallery|heroes|landings|sections|screens|projects|coverage|components|colors|palettes|horizon-gradients|gradient-palettes|typography|surfaces|chart-colors|motion|calm-rhythm|sheen-gradients)--/;

addons.register("dev-starter/page-stories", (api: API) => {
  let hiddenByUs = false;
  api.on(STORY_PREPARED, ({ id }: { id: string }) => {
    const page = PAGE_STORIES.test(id);
    // These pages have no props: the button opened an empty panel (hidden in manager-head.html).
    document.documentElement.toggleAttribute("data-ds-page", page);
    if (page && api.getIsPanelShown()) {
      api.togglePanel(false);
      hiddenByUs = true;
    } else if (!page && hiddenByUs) {
      api.togglePanel(true);
      hiddenByUs = false;
    }
  });
});

/* Arama (2026-12-17): Storybook'un kutusu yalnız görünen ada bakıyordu ("combo"
   yazınca Aramalı Liste çıkmıyordu). Yerine search-ui.ts: Türkçe/İngilizce ad, kod adı,
   eş anlam, örnek adı ve açıklamada arar, harf hatası affeder; ⌘K, Ctrl+K ya da "/". */
addons.register("dev-starter/search", (api: API) => mountSearch(api));

/* Shell pieces Storybook has no API for (shell.ts): Turkish control names, the narrow
   tablet sidebar, "Favoriler", "Son Bakılanlar" and the ready flag that pretty-url.js waits for. */
addons.register("dev-starter/shell", (api: API) => {
  mountReady(api);
  mountLost(api);
  mountNames();
  mountRail(api);
  mountTreeFocus();
  mountSkipLink();
  mountDrawerTop();
  mountPlaces(api);
});

/* Telefondaki alt çubuk etiketi: Storybook bütün ata yolunu "/" ile birleştiriyor
   ("Tanıtım/Tanıtım", "Bileşenler/Başlık ve Metin/Bölüm Başlığı/Varsayılan"). Kural:
   tek hikayeli sayfada (bileşenin tek ekranı) yalnız sayfa adı; birden çok
   hikayeli sayfada "Sayfa/Hikaye", tek eğik çizgi. Adres ve ekran okuyucu metni
   aynı kalır; yalnız görünen ad ve `aria-current` metni yazılır. */
type IndexEntry = { name: string; type?: string; parent?: string; children?: string[] };
addons.register("dev-starter/mobile-crumb", (api: API) => {
  const label = () => {
    const story = api.getCurrentStoryData() as unknown as IndexEntry | undefined;
    if (!story) return null;
    // `getData` yalnız hikaye/belge döndürür; bileşen kaydı `resolveStory` ile gelir.
    const parent = story.parent ? (api.resolveStory(story.parent) as unknown as IndexEntry | undefined) : undefined;
    if (!parent || parent.type !== "component") return story.name;
    const docs = (parent.children ?? []).filter((id) => id.endsWith("--docs")).length;
    const pages = (parent.children?.length ?? 0) - docs;
    return pages <= 1 || story.type === "docs" || story.name === parent.name ? parent.name : `${parent.name}/${story.name}`;
  };
  const apply = () => {
    const bar = document.querySelector(".sb-bar");
    if (!bar) return;
    const text = label();
    if (!text) return;
    const btn = bar.querySelector<HTMLElement>(DRAWER_OPEN);
    const shown = btn?.querySelector("p, span:last-child");
    if (shown && shown.textContent !== text) shown.textContent = text;
    // The name starts with what the button does and ends with the text on it.
    const name = `Kataloğu Aç: ${text}`;
    if (btn && btn.getAttribute("aria-label") !== name) btn.setAttribute("aria-label", name);
    const current = bar.querySelector('[aria-current="page"]');
    if (current && current.textContent !== text) current.textContent = text;
  };
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true, characterData: true });
  api.on(STORY_PREPARED, () => requestAnimationFrame(apply));
});

/* Kenar çubuğu araç şeridi (26 Kasım 2026, sahibinin isteği: "daralt ve direkt kapat gibi
   seçenekler ekleyelim, basınca kapansın"). Listenin üstünde yapışık iki buton:
   "Tümünü Daralt" açık grupları kapatır (uzun Portal/Bileşenler listesinden tek dokunuşla
   çıkış); "Kapat" telefonda alt çekmeceyi kapatır (Storybook'un kendi "Close menu" butonu
   liste aşağı kaydırılınca görünmüyor), masaüstünde kenar çubuğunu gizler (araç çubuğundaki
   gezinme butonu geri açar). Storybook kenar çubuğuna buton ekleme API'si vermiyor: şerit
   `#storybook-explorer-menu`nün başına yerleştirilir, yeniden çizimde MutationObserver geri koyar. */
addons.register("dev-starter/nav-tools", (api: API) => {
  const make = (label: string, hint: string, icon: string, onClick: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ds-navtool";
    b.innerHTML = `<span class="ds-navtool-icon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></span><span class="ds-navtool-text"></span>`;
    b.querySelector(".ds-navtool-text")!.textContent = label;
    b.title = hint;
    b.setAttribute("aria-label", label);
    b.addEventListener("click", onClick);
    return b;
  };
  const close = () => {
    const mobile = document.getElementById("storybook-mobile-menu");
    const closeBtn = mobile?.querySelector<HTMLButtonElement>(DRAWER_CLOSE);
    if (closeBtn) closeBtn.click();
    else {
      api.toggleNav(false);
      // The button that was pressed is gone with the menu: the way back takes the focus.
      setTimeout(() => document.querySelector<HTMLElement>(".ds-layout-reset")?.focus(), 800);
    }
  };
  // `collapseAll` seçili hikayenin grubunu açık bırakıyor; "Tümünü Daralt" onu da kapatsın.
  const collapse = () => {
    // Sürüme göre yok olabilir (SB 10.6'da atıyor): asıl iş açık grupların butonuna basmak.
    try {
      (api as unknown as { collapseAll?: () => void }).collapseAll?.();
    } catch {
      /* yok say */
    }
    requestAnimationFrame(() => {
      document
        .querySelectorAll<HTMLElement>('#storybook-explorer-tree [aria-expanded="true"]')
        .forEach((toggle) => toggle.click());
    });
  };
  // The published build has no testing addon, so no bottom slot either: bring our own.
  const ownSlot = () => {
    const region = document.getElementById("storybook-sidebar-region");
    if (!region) return null;
    const slot = document.createElement("div");
    slot.id = "sidebar-bottom-wrapper";
    slot.className = "ds-own-slot";
    region.append(slot);
    return slot;
  };
  const place = () => {
    // Alt yuva: addon-vitest'in "Run tests" kutusunun yeri (içeriği CSS ile gizli). Telefon
    // çekmecesinde o yuva yok: araçlar çekmecenin dibine sabitlenir (`ds-navtools--drawer`).
    const drawer = document.getElementById("storybook-mobile-menu");
    const menu = document.getElementById("sidebar-bottom-wrapper") ?? drawer ?? ownSlot();
    if (!menu || menu.querySelector(".ds-navtools")) return;
    const bar = document.createElement("div");
    bar.className = menu === drawer ? "ds-navtools ds-navtools--drawer" : "ds-navtools";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Kenar Çubuğu");
    bar.append(
      make("Tümünü Daralt", "Açık bütün grupları kapatır", '<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>', collapse),
      menu === drawer ? make("Menüyü Kapat", "Kataloğu kapatır, sayfaya döner", '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', close) : make("Menüyü Gizle", "Kenar çubuğunu gizler, tuval genişler (⌥S)", '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>', close),
    );
    menu.append(bar);
  };
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  place();
});

/* Sekme başlığı (27 Kasım 2026, sahibinin isteği: "Tanıtım - Tanıtım · Storybook" yerine
   "Dev Starter - Tanıtım"). Storybook başlığı her gezinmede kendisi yazar ("<hikaye> - <bileşen>
   ⋅ Storybook"); <title> değişince bizimki yeniden basılır. Biçim: bileşenin son adı; hikaye adı
   ondan farklı ve "Varsayılan"/"Belge" değilse "· <hikaye>" eklenir. */
addons.register("dev-starter/tab-title", (api: API) => {
  const compose = () => {
    const data = api.getCurrentStoryData() as { title?: string; name?: string; type?: string } | undefined;
    if (!data?.title) return "Dev Starter - Görsel Katalog";
    const page = data.title.split("/").pop() ?? data.title;
    const name = data.type === "docs" || data.name === "Docs" ? "" : (data.name ?? "");
    const extra = name && name !== page && name !== "Varsayılan" ? ` · ${name}` : "";
    return `Dev Starter - ${page}${extra}`;
  };
  const apply = () => {
    const next = compose();
    if (document.title !== next) document.title = next;
  };
  const head = document.querySelector("head");
  if (head) new MutationObserver(apply).observe(head, { childList: true, subtree: true, characterData: true });
  api.on(STORY_PREPARED, () => requestAnimationFrame(apply));
  window.setTimeout(apply, 500);
});

/* Bileşen başına TEK satır (2026-12-17, sahibinin geri bildirimi: "tıklayınca tek bir
   detay açılıyor, hangi bileşen nerede anlaşılmıyor"). Belge sayfası olan bileşenin
   hikayeleri kenar çubuğundan süzülür: satıra tıklayınca bütün örnekler tek sayfada,
   "Bu Sayfada" listesiyle. Süzgeç yalnız AĞACI etkiler; hikaye adresleri
   (`?path=/story/<id>`, testler, README bağlantıları) aynen açılır. Pusula ayrı:
   orada her hikaye ayrı bir ekran. */
type FilterItem = { id?: string; type?: string; title?: string; tags?: string[] };
addons.register("dev-starter/one-page-per-component", (api: API) => {
  // İlk çizimde etiketle (autodocs) süz; index.json gelince "belgesi olan her başlık"la
  // (bazı hikayeler autodocs etiketini kendi `tags`iyle eziyor, belge sayfası yine var).
  // Tanıtım'ın eski uzun sürümü (Sergi) ağaçta yok: kapakla aynı içerik, iki kopya kafa karıştırıyordu; adresi ve testi duruyor.
  // "Ekranlar/…" stories are shown by the example galleries (Hero, Landing, Bölümler, Uygulama
  // Ekranları): their addresses and tests stay, the tree does not list them twice.
  const keep = (docs?: Set<string>) => (item: FilterItem) =>
    item.id !== "cover--exhibit" && !item.title?.startsWith("Ekranlar/") && (item.type !== "story" || item.title === "Pusula" || !(docs ? docs.has(item.title ?? "") : item.tags?.includes("autodocs")));
  api.experimental_setFilter("one-page", keep());
  storyIndex<FilterItem>()
    .then((index) => {
      const docs = new Set(Object.values(index.entries).filter((e) => e.type === "docs").map((e) => e.title ?? ""));
      api.experimental_setFilter("one-page", keep(docs));
    })
    .catch(() => undefined);
});

/* Araç çubuğu etiketleri (2026-12-17, sahibinin geri bildirimi: "Signature renkleri
   değiştirdiğini anlatmıyor"). Palet butonu fırça yerine paletin kendi degradesiyle bir örnek
   daire ve "Renk" anahtarı gösterir; açılır listede her palet adının yanında rengi. Tema butonu
   da aynı biçimde "Tema" anahtarıyla. Storybook düğmeyi her global değişiminde yeniden çizer:
   gözlemci işareti (`data-ds-tb`) arar, yoksa yeniden ekler. */
const SWATCH = Object.fromEntries(PALETTES.map((p) => [p.title, palettes[p.value].light.brandGradient])) as Record<string, string>;
addons.register("dev-starter/toolbar-labels", () => {
  const key = (text: string) => {
    const s = document.createElement("span");
    s.className = "ds-tb-key";
    // The space keeps the visible text ("Tema Açık") equal to the accessible name.
    s.textContent = `${text} `;
    return s;
  };
  const dot = (bg: string) => {
    const s = document.createElement("span");
    s.className = "ds-tb-swatch";
    s.setAttribute("aria-hidden", "true");
    s.style.background = bg;
    return s;
  };
  const decorate = () => {
    const pal = document.querySelector<HTMLButtonElement>('button[aria-label^="Renk "]');
    if (pal) {
      const name = (pal.getAttribute("aria-label") ?? "").replace(/^Renk /, "").trim();
      const sig = `p:${name}`;
      if (pal.dataset.dsTb !== sig) {
        pal.querySelectorAll(".ds-tb-key, .ds-tb-swatch").forEach((n) => n.remove());
        pal.prepend(key("Renk"));
        pal.prepend(dot(SWATCH[name] ?? "currentColor"));
        pal.dataset.dsTb = sig;
        pal.title = "Vurgu rengini değiştirir: butonlar, bağlantılar, seçili durumlar ve grafikler bu paletle boyanır";
      }
    }
    const theme = document.querySelector<HTMLButtonElement>('button[aria-label^="Tema "]');
    if (theme && theme.dataset.dsTb !== theme.getAttribute("aria-label")) {
      theme.querySelectorAll(".ds-tb-key").forEach((n) => n.remove());
      theme.querySelector("svg")?.after(key("Tema"));
      theme.dataset.dsTb = theme.getAttribute("aria-label") ?? "";
      theme.title = "Açık ya da koyu zemin: bütün katalog ve önizleme birlikte döner";
    }
    // Açık liste: palet adlarının yanına renk.
    document.querySelectorAll<HTMLElement>('[role="option"]').forEach((opt) => {
      if (opt.querySelector(".ds-tb-swatch")) return;
      const label = opt.textContent?.trim() ?? "";
      if (SWATCH[label]) opt.prepend(dot(SWATCH[label]));
    });
  };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      decorate();
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] });
  decorate();
});
