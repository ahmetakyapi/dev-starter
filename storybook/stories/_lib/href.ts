/* Katalog içi bağlantının TEK kaynağı (2026-12-17, sahibinin isteği: "url daha iyi ve kısa
   olmalı"). Yayındaki sitede kısa adres: `/` kapak, `/<grup>` bileşenin sayfası, `/<grup>/<hikaye>`.
   Kısa adresi `.storybook/pretty-url.js` çözer; o betik yalnız derlemede (`scripts/seo-head.mjs`)
   gömülür. Geliştirme sunucusunda betik yok: orada Storybook'un kendi `?path=` biçimi kalır.
   Bağlantı hikaye çerçevesinden (iframe) üst pencereye açılır: `target="_top"` ile kullan. */

type Landing = Record<string, string>;

function landing(): Landing | null {
  if (typeof window === "undefined") return null;
  try {
    const top = window.top as (Window & { __SB_LANDING__?: Landing }) | null;
    return top?.__SB_LANDING__ ?? (window as Window & { __SB_LANDING__?: Landing }).__SB_LANDING__ ?? null;
  } catch {
    return null;
  }
}

/** Hikaye ya da belge kimliğinden (`area-chart--stacked`, `area-chart--docs`) kısa adres. */
export function href(id: string, query = "") {
  const map = landing();
  const q = query ? (map ? "?" : "&") + query.replace(/^[?&]/, "") : "";
  if (!map) return `/?path=/${id.endsWith("--docs") ? "docs" : "story"}/${id}${q}`;
  if (id === "cover--overview") return `/${q}`;
  const cut = id.indexOf("--");
  const group = id.slice(0, cut);
  return (map[group] === id ? `/${group}` : `/${group}/${id.slice(cut + 2)}`) + q;
}
