import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { watchExampleLinks } from "./example-links";
import { firstLook } from "./look";
import { OWN_PALETTE, paletteFor } from "../stories/examples/palettes";
import { PALETTES } from "./palettes";
import { lazy, Suspense, type ComponentProps } from "react";
import { HoldLoader } from "../stories/_lib/near";
import { IN_TEST_RUNNER } from "../stories/_lib/testOnly";
import "./preview.css";


/* Tema ve palet `<html>` üzerinde, ÇİZİMLE EŞZAMANLI yazılır (effect'te değil).
   addon-themes'in dekoratörü özniteliği play bittikten sonra yazıyordu: koyu
   temada katman önce açık renklerle çizilip `transition-colors` ile dönüyor,
   a11y denetimi geçişin ortasında sahte kontrast ihlali buluyordu (ölçüldü).
   Paletler `:root[data-palette]` seçicili, alt öğede çalışmaz. */
/* Değer adrese girer (`globals=theme:dark`): ASCII. "Açık" yazılsaydı adres
   `theme:A%C3%A7%C4%B1k` olurdu. Eski bağlantılar için Türkçe değerler de tanınır. */
const THEMES: Record<string, string> = { light: "light", dark: "dark", Açık: "light", Koyu: "dark" };

const withRootAttributes: Decorator = (Story, context) => {
  const root = document.documentElement;
  // Hikaye çerçevesi `lang="en"` ile gelir: `uppercase` "BİLGİ" yerine "BILGI" yazar, okuyucu İngilizce seslendirir.
  if (root.lang !== "tr") root.lang = "tr";
  const theme = THEMES[String(context.globals.theme)] ?? "light";
  const palette = paletteFor(context.globals.palette, context.id);
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  if (root.dataset.palette !== palette) root.dataset.palette = palette;
  return <Story />;
};

/* Belge sayfasına gömülü iframe'deki (`docs.story.inline: false`) hikaye
   play'inde odaklanınca tarayıcı ÜST belgeyi o iframe'e kaydırıyordu: sohbet,
   ayarlar ve gelen kutusu belgeleri açılır açılmaz 1300-2100 px aşağıda
   başlıyordu (ölçüldü). Gömülüyken odak üst sayfayı kaydırmaz. */
if (typeof window !== "undefined" && window.frameElement?.id.startsWith("iframe--")) {
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (options?: FocusOptions) {
    focus.call(this, { ...options, preventScroll: true });
  };
  // A view transition inside a frame that is off screen crashes the tab in some Chromium versions
  // (settings-page docs, measured 2026-12-25). Callers already fall back to a plain switch.
  Object.defineProperty(document, "startViewTransition", { value: undefined, configurable: true });
  /* `scrollIntoView` bütün ataları, üst belgeyi de kaydırır: iframe içini
     kaydırsın, üst belge yerinde kalsın. */
  const intoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (arg?: boolean | ScrollIntoViewOptions) {
    const host = window.parent;
    const x = host.scrollX;
    const y = host.scrollY;
    intoView.call(this, arg);
    host.scrollTo(x, y);
  };
}

/* A native dialog lets Tab leave for the browser's own bar. In the catalog's frame the next stop is
   the shell around it instead, and Escape no longer reaches the dialog: here Tab goes round. */
if (typeof window !== "undefined" && window.parent !== window)
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || event.defaultPrevented) return;
    const dialog = [...document.querySelectorAll<HTMLDialogElement>("dialog:modal")].pop();
    const stops = [...(dialog?.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, summary, [tabindex]") ?? [])].filter((el) => el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility({ visibilityProperty: true }));
    const last = event.shiftKey ? stops[0] : stops.at(-1);
    if (!last || (document.activeElement !== last && !(event.shiftKey && document.activeElement === dialog))) return;
    event.preventDefault();
    (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
  });

// Not in the story tests: they press links on purpose and count what is on the page.
if (typeof window !== "undefined" && !IN_TEST_RUNNER) watchExampleLinks();

/* Bileşenler `m.*` kullanır: kökte LazyMotion şart (şablonun sağlayıcısı). */
const withMotion: Decorator = (Story) => (
  <MotionProvider>
    <Story />
  </MotionProvider>
);

/* The docs blocks and the component registry (about 350 KB compressed) load only on docs
   pages: the cover, the galleries and every example frame did without them. */
const DocsContainer = lazy(() => import("./docs-container").then((m) => ({ default: m.ThemedDocsContainer })));
const DocsPage = lazy(() => import("./install-block").then((m) => ({ default: m.DocsPageWithInstall })));
const LazyContainer = (props: ComponentProps<typeof DocsContainer>) => (
  <Suspense fallback={<HoldLoader />}>
    <DocsContainer {...props} />
  </Suspense>
);
const LazyPage = () => (
  <Suspense fallback={<HoldLoader />}>
    <DocsPage />
  </Suspense>
);

const preview: Preview = {

  parameters: {
    layout: "centered",
    controls: { expanded: true, matchers: { color: /(background|color)$/i } },
    backgrounds: { disable: true },
    // Tek hikaye görünümünde araç çubuğundaki genişlik seçici: Türkçe, üç gerçek boy.
    // `mobile2` anahtarı korunur (grafik ve pano hikayeleri onu globals ile seçiyor).
    viewport: {
      options: {
        mobile2: { name: "Mobil (390)", styles: { width: "390px", height: "844px" }, type: "mobile" },
        tablet: { name: "Tablet (834)", styles: { width: "834px", height: "1112px" }, type: "tablet" },
        desktop: { name: "Masaüstü (1440)", styles: { width: "1440px", height: "900px" }, type: "desktop" },
      },
    },
    a11y: { test: "error" },
    nextjs: { appDirectory: true },
    // Her bileşen belgesinin başında "Projeye Ekle" (registry.json'dan). Kendi
    // docs.page'ini veren hikaye bunu ezer; kayıtta olmayan sayfada blok yok.
    // Belge kabı temayı izler; `lang: "tr"` Türkçe tireleme ve İ/ı dönüşümü için.
    docs: {
      page: LazyPage,
      container: LazyContainer,
      lang: "tr",
      // What "Kodu Kopyala" copies must run in a project (docs-source.ts).
      source: { type: "dynamic", transform: async (code: string, context: { id?: string; componentId?: string; name?: string }) => (await import("./docs-source")).exampleSource(code, context) },
      // Uzun bileşen belgesinde sağda "Bu Sayfada" (geniş ekranda): Projeye Ekle,
      // Kurulum ve Kullanım, hikayeler. Hikayenin içindeki başlıklar sayılmaz.
      toc: { title: "Bu Sayfada", headingSelector: "h2, h3", ignoreSelector: ".docs-story h2, .docs-story h3, .sbdocs-preview h2, .sbdocs-preview h3, .ds-tab-panel h2, .ds-tab-panel h3, .ds-mobile h3" },
    },
    options: {
      // Sidebar order; scripts/sidebar-icons.mjs → TOP holds the same list with icons and section labels:
      //   Başla      · Tanıtım, Başlangıç
      //   Örnekler   · Hero, Landing, Bölümler, Uygulama Ekranları, Örnek Projeler, Pusula, Portal
      //   Kütüphane  · Bütün Bileşenler, Bileşenler, Grafikler, Bloklar, Tema, Her Şey Bir Arada, Arşiv
      // "Ekranlar/…" stories feed the example galleries and are filtered out of the tree (manager.ts).
      // Fonksiyon kendi içinde kapalı olmalı (Storybook onu dizeye çevirip derler).
      // Üst düzey ve alt grup sırası elle; bileşen ve grafik sayfaları grubun içinde
      // ALFABETİK (Türkçe): uzun listede göz adı tarar, ekleme sırası anlamsızdı.
      // Pusula, Portal ve ekranlarda hikaye sırası dosyadaki gibi kalır.
      // Storybook bu fonksiyonu metin olarak alıp DÜZ JS gibi derler: tip yazılmaz, tipler varsayılan değerlerden çıkar.
      storySort: (a = { title: "", name: "" }, b = { title: "", name: "" }) => {
        const TOP = ["Tanıtım", "Başlangıç", "Hero", "Landing", "Bölümler", "Uygulama Ekranları", "Örnek Projeler", "Pusula", "Portal", "Bütün Bileşenler", "Bileşenler", "Grafikler", "Bloklar", "Tema", "Her Şey Bir Arada", "Arşiv", "Ekranlar"];
        const SUB = {
          "Her Şey Bir Arada": ["Tüm Kütüphane", "Bütün Vitrinler", "Temel Vitrini", "Form Vitrini", "Pencere ve Durum Vitrini", "Grafik Vitrini", "Blok Vitrini"],
          Tema: ["Renkler", "Paletler", "Ufuk Degradeleri", "Degrade Paletleri", "Tipografi", "Yüzeyler", "Grafik Renkleri", "Hareket", "Sakin Akış Ritmi"],
          Bileşenler: ["Temel", "Butonlar", "Form", "Gezinme", "Menü ve Pencereler", "Durum ve Geri Bildirim", "Veri ve Listeler", "Yapay Zeka", "Başlık ve Metin", "Kahraman ve Zemin", "Kart ve Vitrin", "Hareket ve Efekt"],
          Arşiv: ["Bileşen Kapsamı", "Referanslar"],
        };
        const rank = (list = [""], v = "") => {
          const i = list.indexOf(v);
          return i === -1 ? list.length : i;
        };
        const pa = a.title.split("/");
        const pb = b.title.split("/");
        const top = rank(TOP, pa[0]) - rank(TOP, pb[0]);
        if (top) return top;
        const sub = (Object.entries(SUB).find(([k]) => k === pa[0]) ?? ["", [""]])[1];
        if (pa[0] === "Her Şey Bir Arada" && pa.length === 1 && pb.length === 1) return rank(sub, a.name) - rank(sub, b.name);
        if (pa[0] === "Tema") return rank(sub, pa[1]) - rank(sub, pb[1]);
        const s1 = rank(sub, pa[1]) - rank(sub, pb[1]);
        if (s1) return s1;
        if (a.title === b.title) return 0;
        // Ekran ve uygulama grupları dosya sırasında; kütüphane grupları alfabetik.
        if (pa[0] === "Pusula" || pa[0] === "Portal") return 0;
        return a.title.localeCompare(b.title, "tr");
      },
    },
  },
  globalTypes: {
    theme: {
      description: "Tema",
      toolbar: { title: "Tema", icon: "mirror", items: [{ value: "light", title: "Açık", icon: "sun" }, { value: "dark", title: "Koyu", icon: "moon" }], dynamicTitle: true },
    },
    palette: {
      description: "Renk",
      toolbar: { title: "Palet", icon: "paintbrush", items: [{ value: OWN_PALETTE, title: "Örneğin Kendi Rengi" }, ...PALETTES], dynamicTitle: true },
    },
  },
  initialGlobals: firstLook(),
  decorators: [withMotion, withRootAttributes],
};

export default preview;
