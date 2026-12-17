import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { useEffect, useState, type PropsWithChildren } from "react";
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
const TR: Record<string, string> = { "Show code": "Kodu Göster", "Hide code": "Kodu Gizle", "Copy code": "Kodu Kopyala", Copy: "Kopyala", "Copied": "Kopyalandı" };
function translateButtons(root: ParentNode) {
  root.querySelectorAll("button").forEach((b) => {
    b.childNodes.forEach((n) => {
      const t = n.nodeType === 3 ? n.textContent?.trim() : undefined;
      if (t && TR[t]) n.textContent = TR[t];
    });
  });
}
function useTurkishDocsButtons() {
  useEffect(() => {
    translateButtons(document);
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        translateButtons(document);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);
}

export function ThemedDocsContainer(props: PropsWithChildren<DocsContainerProps>) {
  const { context } = props;
  const [mode, setMode] = useState<Mode>(() => initialMode(context));
  const wide = WIDE.test(titleOf(context));
  useTurkishDocsButtons();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-docs-wide", wide);
  }, [wide]);
  useEffect(() => {
    const onGlobals = ({ globals }: { globals: Record<string, unknown> }) => setMode(modeOf(globals.theme));
    context.channel.on(GLOBALS_UPDATED, onGlobals);
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals);
  }, [context.channel]);
  return <DocsContainer {...props} theme={THEMES[mode]} />;
}
