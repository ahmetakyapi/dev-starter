import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ThemedDocsContainer } from "./docs-container";
import { DocsPageWithInstall } from "./install-block";
import { PALETTES } from "./palettes";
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
  const palette = String(context.globals.palette ?? "signature");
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

/* Bileşenler `m.*` kullanır: kökte LazyMotion şart (şablonun sağlayıcısı). */
const withMotion: Decorator = (Story) => (
  <MotionProvider>
    <Story />
  </MotionProvider>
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
      page: DocsPageWithInstall,
      container: ThemedDocsContainer,
      lang: "tr",
      // Uzun bileşen belgesinde sağda "Bu Sayfada" (geniş ekranda): Projeye Ekle,
      // Kurulum ve Kullanım, hikayeler. Hikayenin içindeki başlıklar sayılmaz.
      toc: { title: "Bu Sayfada", headingSelector: "h2, h3", ignoreSelector: ".docs-story h2, .docs-story h3, .sbdocs-preview h2, .sbdocs-preview h3, .ds-tab-panel h2, .ds-tab-panel h3, .ds-mobile h3" },
    },
    options: {
      // Üç bölüm (manager-head.html'deki etiketlerle aynı; 2026-12-17 sadeleştirme):
      //   Başla      · Kapak, Başlangıç, Her Şey Bir Arada (Vitrin sayfaları içinde)
      //   Kütüphane  · Tema, Bileşenler, Grafikler, Bloklar (Desenler içinde)
      //   Uygulamada · Pusula, Portal, Ekranlar (tek düz liste), Arşiv
      // 2026-12-17 ikinci tur: içi bir-iki sayfalık ara gruplar (Ekranlar/Uygulama,
      // Grafikler/Pano…) kaldırıldı; ağaç en çok iki seviye.
      // Fonksiyon kendi içinde kapalı olmalı (Storybook onu dizeye çevirip derler).
      // Üst düzey ve alt grup sırası elle; bileşen ve grafik sayfaları grubun içinde
      // ALFABETİK (Türkçe): uzun listede göz adı tarar, ekleme sırası anlamsızdı.
      // Pusula, Portal ve ekranlarda hikaye sırası dosyadaki gibi kalır.
      // Storybook bu fonksiyonu metin olarak alıp DÜZ JS gibi derler: tip yazılmaz, tipler varsayılan değerlerden çıkar.
      storySort: (a = { title: "", name: "" }, b = { title: "", name: "" }) => {
        const TOP = ["Kapak", "Başlangıç", "Her Şey Bir Arada", "Tema", "Bileşenler", "Grafikler", "Bloklar", "Pusula", "Portal", "Ekranlar", "Arşiv"];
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
      description: "Renk Paleti",
      toolbar: { title: "Palet", icon: "paintbrush", items: [...PALETTES], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light", palette: "signature" },
  decorators: [withMotion, withRootAttributes],
};

export default preview;
