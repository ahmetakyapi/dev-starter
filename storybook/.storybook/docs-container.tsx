import { Canvas, DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { MDXProvider } from "@mdx-js/react";
import { useEffect, useRef, useState, type ComponentProps, type PropsWithChildren } from "react";
import { flushSync } from "react-dom";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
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
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        translateButtons(document);
        markMain();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);
}

/* A docs page used to mount every example at once (landing-hero: seconds of blocking on a
   slow phone). Examples now mount when they come within a screen of the viewport. Headings
   and anchors stay outside this wrapper, so "Bu Sayfada" and deep links keep working.
   Printing mounts everything (scripts/check-docs-previews.mjs relies on the same event). */
let mountEverything = false;
/* Nothing mounts while the page is moving: an example growing above an anchor target during
   a smooth scroll ("Bu Sayfada") would leave the reader thousands of pixels short of it. */
const QUIET_MS = 150;
let lastScroll = 0;
if (typeof window !== "undefined") addEventListener("scroll", () => (lastScroll = performance.now()), { capture: true, passive: true });

function LazyCanvas(props: ComponentProps<typeof Canvas>) {
  const [mounted, setMounted] = useState(() => mountEverything);
  const placeholder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = placeholder.current;
    if (mounted || !element) return;
    let timer: number | undefined;
    const mountWhenStill = () => {
      const wait = lastScroll + QUIET_MS - performance.now();
      if (wait > 0) timer = window.setTimeout(mountWhenStill, wait);
      else setMounted(true);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(timer);
        if (entries.at(-1)?.isIntersecting) mountWhenStill();
      },
      { rootMargin: "100% 0px" },
    );
    const onPrint = () => {
      mountEverything = true;
      flushSync(() => setMounted(true));
    };
    observer.observe(element);
    addEventListener("beforeprint", onPrint);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      removeEventListener("beforeprint", onPrint);
    };
  }, [mounted]);
  // Inside the override `Canvas` renders the original block, not this wrapper again.
  return mounted ? <Canvas {...props} /> : <div ref={placeholder} className="ds-lazy-canvas sb-unstyled" />;
}
const BLOCKS = { Canvas: LazyCanvas };

/* Examples that mount around a jump target grow the page and push the target away, so a
   jump is re-applied while the page settles, until the reader takes over. */
const HOLD_MS = 4000;
function holdOn(target: Element) {
  let timer: number | undefined;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => target.scrollIntoView({ block: "start" }), QUIET_MS * 2);
  });
  const takeover = ["wheel", "touchstart", "keydown", "mousedown"];
  const release = () => {
    window.clearTimeout(timer);
    window.clearTimeout(limit);
    observer.disconnect();
    takeover.forEach((type) => removeEventListener(type, release, true));
  };
  const limit = window.setTimeout(release, HOLD_MS);
  // Added after the current event, or the click that asked for the jump would release it.
  window.setTimeout(() => takeover.forEach((type) => addEventListener(type, release, true)));
  observer.observe(document.body);
}

function useStableJumps() {
  useEffect(() => {
    const hold = (hash: string) => {
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (target) holdOn(target);
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (link) hold(link.getAttribute("href") ?? "");
    };
    const onJump = (event: Event) => hold(`#${(event as CustomEvent<string>).detail}`);
    // A shared link: the hash lives on the manager page, Storybook scrolls after a moment.
    const initial = window.setTimeout(() => {
      try {
        hold(window.parent.location.hash);
      } catch {
        /* embedded on a foreign page */
      }
    }, 300);
    addEventListener("click", onClick, true);
    addEventListener("ds-jump", onJump);
    return () => {
      window.clearTimeout(initial);
      removeEventListener("click", onClick, true);
      removeEventListener("ds-jump", onJump);
    };
  }, []);
}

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
