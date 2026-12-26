// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Çerçeveli kahraman: ilk ekran sayfa kenarından birkaç piksel içeride,
 * büyük yuvarlak köşeli bir PENCERE gibi durur; içinde atmosferik zemin
 * (ufuk degradesi, manzara, video), ortada menü, ortalanmış başlık, en
 * altta logo ya da kanıt şeridi. Tam taşan kahramandan farkı: sayfa
 * zemini kenarda bir çerçeve olarak görünür, ilk ekran "sergilenen bir
 * kare" olur ve aşağıdaki bölümler aynı zeminde sakin devam eder.
 *
 * Yuvalar:
 *   - `background`: zemin; `aria-hidden` ve `inert` sarılır. `bg-horizon-*`
 *     sınıflı bir div, `wallpaper`, `duotone-image` ya da `<video muted>`.
 *   - `nav`: üst orta; marka solda / eylem sağda olan hap menü.
 *   - `children`: başlık, açıklama, eylemler (ortalanır).
 *   - `strip`: alt şerit (logo satırı, "Güvenenler" etiketi + logolar,
 *     üç kısa olgu). Kıl çizgiyle ayrılır.
 *
 * `tone`: zemin üstündeki metin rengi. `light` koyu zeminde beyaz
 * (`text-horizon-light`), `dark` açık zeminde koyu (`text-horizon-dark`);
 * zemin temayla dönmediği için metin de dönmez (Tema → Ufuk Degradeleri).
 * Okunurluk için `scrim` üstten ve alttan hafif karartma ekler.
 *
 * NE ZAMAN DEĞİL: uygulama ekranı, yoğun bilgi sayfası, ikinci bölüm (bir
 * sayfada bir çerçeve). Başlık ilk ekranda en az `text-hero`; açıklama
 * `text-lead`; ilk ekranda `text-small` altı metin yok (künye bile `text-base`).
 *
 * Telefonda çerçeve payı 8 px, köşe küçülür, yükseklik içeriğe göre;
 * `min-h-[100svh]` adres çubuğu açıkken taşmaz. Sunucu bileşeni.
 *
 *   <FramedHero
 *     background={<div className="size-full bg-primary" />}
 *     nav={<a href="/" className="text-sm font-medium">Atölye</a>}
 *     strip={<p className="text-base">Kurulum yok, kart yok, ilk proje ücretsiz.</p>}
 *     height="content"
 *   >
 *     <h1 className="text-hero font-semibold">Fikrini Bugün Yayına Al</h1>
 *     <p className="text-lead">Taslaktan canlı siteye tek bir akışta geç.</p>
 *   </FramedHero>
 */

export function FramedHero({
  background,
  nav,
  strip,
  children,
  tone = "light",
  scrim = true,
  height = "screen",
  className,
  contentClassName,
}: {
  background: ReactNode;
  nav?: ReactNode;
  strip?: ReactNode;
  children: ReactNode;
  tone?: "light" | "dark";
  scrim?: boolean;
  /** `screen`: ilk ekranı doldurur; `content`: içerik kadar. */
  height?: "screen" | "content";
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section className={cn("bg-page p-2 sm:p-3", className)}>
      <div
        className={cn(
          "relative isolate flex flex-col overflow-hidden rounded-2xl ring-1 ring-line-soft sm:rounded-[1.75rem]",
          height === "screen" && "min-h-[calc(100svh-1rem)] sm:min-h-[calc(100svh-1.5rem)]",
          tone === "light" ? "text-horizon-light" : "text-horizon-dark",
          // Şablonun temel katmanı h1-h4'e `--text-strong` verir; zeminde başlık zeminin rengini alsın.
          "[&_:is(h1,h2,h3,h4)]:text-inherit",
        )}
      >
        <div aria-hidden inert className="absolute inset-0 -z-10 [&>*]:size-full">
          {background}
        </div>
        {scrim ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                tone === "light"
                  ? "linear-gradient(to bottom, color-mix(in oklab, var(--color-horizon-dark) 35%, transparent), transparent 30%, transparent 65%, color-mix(in oklab, var(--color-horizon-dark) 45%, transparent))"
                  : "linear-gradient(to bottom, color-mix(in oklab, var(--color-horizon-light) 40%, transparent), transparent 30%, transparent 70%, color-mix(in oklab, var(--color-horizon-light) 50%, transparent))",
            }}
          />
        ) : null}

        {nav ? <div className="flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">{nav}</div> : null}

        <div
          className={cn(
            "mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-8 sm:py-24",
            contentClassName,
          )}
        >
          {children}
        </div>

        {strip ? (
          <div
            className="border-t px-4 py-5 sm:px-8"
            style={{ borderColor: `color-mix(in oklab, currentColor 18%, transparent)` }}
          >
            {strip}
          </div>
        ) : null}
      </div>
    </section>
  );
}
