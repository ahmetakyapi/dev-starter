import { Canvas, DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { MDXProvider } from "@mdx-js/react";
import { useEffect, useRef, useState, type ComponentProps, type PropsWithChildren } from "react";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import { useNear, useRest, useStableJumps } from "../stories/_lib/near";
import { THEMES } from "./manager-theme";

/* Belge sayfası da araç çubuğundaki temayı izler. Storybook'un varsayılanı
   belgeyi her zaman açık çizer ("The default theme for Docs is always the
   light theme"); koyu temada tuval koyu, belge beyaz kalıyordu.
   İlk değer `store.userGlobals` iç API'sinden (SB 10.6.3'te var, tipsiz);
   kırılırsa belge açık başlar ve ilk değişimde düzelir (zararsız düşüş). */

type Mode = "light" | "dark";
const modeOf = (theme: unknown): Mode => (theme === "dark" || theme === "Koyu" ? "dark" : "light");

function initialMode(context: unknown): Mode {
  const store = (context as { store?: { userGlobals?: { get?: () => Record<string, unknown> } } }).store;
  return modeOf(store?.userGlobals?.get?.().theme);
}

/* Ekran belgeleri GENİŞ (2026-12-17, sahibinin geri bildirimi: "örnek ekranlarda içerik
   ekrana tam otursun, sıkışık görünmesin"). Bütün bir uygulama ekranı 1000 px'lik belge
   sütununa sığdırılınca masaüstünde bile telefon düzenine düşüyordu (hamburger menü).
   Ekranlar/ altındaki belgelerde sütun pencereyi doldurur, sağdaki "Bu Sayfada" gizlenir.
   Başlık iç API'den (`attachedCSFFiles`, SB 10.6.3); okunamazsa düz belge (zararsız). */
const WIDE = /^Ekranlar\//;
function titleOf(context: unknown): string {
  const files = (context as { attachedCSFFiles?: Set<{ meta?: { title?: string } }> }).attachedCSFFiles;
  const first = files ? [...files][0] : undefined;
  return first?.meta?.title ?? "";
}

/* Storybook'un belge butonları İngilizce ("Show code", "Copy code"); katalog Türkçe.
   Metin düğümü yerinde çevrilir (buton ve davranış Storybook'un); yeni çizimde gözlemci yineler. */
const TR: Record<string, string> = { "Show code": "Kodu Göster", "Hide code": "Kodu Gizle", "Copy code": "Kodu Kopyala", Copy: "Kopyala", "Copied": "Kopyalandı", "Copied!": "Kopyalandı", "Copy error!": "Kopyalanamadı" };
function translateButtons(root: ParentNode) {
  root.querySelectorAll("button").forEach((b) => {
    b.childNodes.forEach((n) => {
      const t = n.nodeType === 3 ? n.textContent?.trim() : undefined;
      if (t && TR[t]) {
        n.textContent = TR[t];
        // Storybook marks these lang="en": a screen reader would read Turkish with English rules.
        b.removeAttribute("lang");
      }
    });
  });
}
/* A docs page has one main region: its own column, unless an example on it brings a <main>. */
function markMain() {
  const content = document.querySelector(".sbdocs-content");
  if (!content) return;
  if (content.querySelector("main, [role='main']")) content.removeAttribute("role");
  else if (content.getAttribute("role") !== "main") content.setAttribute("role", "main");
}
function useDocsDomFixes() {
  useEffect(() => {
    translateButtons(document);
    markMain();
    let queued = false;
    let timer: number | undefined;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      // An example with a running counter changes the page on every frame; this work need not.
      timer = window.setTimeout(() => {
        queued = false;
        translateButtons(document);
        markMain();
      }, 200);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      window.clearTimeout(timer);
      mo.disconnect();
    };
  }, []);
}

/* A docs page used to mount every example at once (landing-hero: seconds of blocking on a
   slow phone). Examples now mount when they come within a screen of the viewport, one at a
   time, and rest again when they are far away. Headings and anchors stay outside this
   wrapper, so "Bu Sayfada" and deep links keep working. Printing mounts everything
   (scripts/check-docs-previews.mjs relies on the same event). */
function LazyCanvas(props: ComponentProps<typeof Canvas>) {
  const place = useRef<HTMLDivElement>(null);
  const near = useNear(place);
  const [early] = useState(near);
  useRest(() => place.current?.querySelector<HTMLElement>(".sbdocs-preview") ?? null, near);
  // Inside the override `Canvas` renders the original block, not this wrapper again.
  return (
    <div ref={place} className={near ? (early ? "ds-live" : "ds-live ds-arrive") : "ds-lazy-canvas sb-unstyled"}>
      {near ? <Canvas {...props} /> : null}
    </div>
  );
}
const BLOCKS = { Canvas: LazyCanvas };

export function ThemedDocsContainer(props: PropsWithChildren<DocsContainerProps>) {
  const { context } = props;
  const [mode, setMode] = useState<Mode>(() => initialMode(context));
  const wide = WIDE.test(titleOf(context));
  useDocsDomFixes();
  useStableJumps();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-docs-wide", wide);
  }, [wide]);
  useEffect(() => {
    const onGlobals = ({ globals }: { globals: Record<string, unknown> }) => setMode(modeOf(globals.theme));
    context.channel.on(GLOBALS_UPDATED, onGlobals);
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals);
  }, [context.channel]);
  // The sticky tab bar paints itself with the page's own ground (preview.css → .ds-docs-bar).
  useEffect(() => document.documentElement.style.setProperty("--ds-docs-ground", THEMES[mode].appContentBg ?? null), [mode]);
  return (
    <MDXProvider components={BLOCKS}>
      <DocsContainer {...props} theme={THEMES[mode]} />
    </MDXProvider>
  );
}
