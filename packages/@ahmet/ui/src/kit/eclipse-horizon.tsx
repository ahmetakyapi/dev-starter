// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils";

/**
 * Tutulma ufku: koyu tanıtım kahramanının zemini. Neredeyse siyah gökte
 * seyrek, soluk yıldız noktaları; alt bölümde ekrandan çok daha geniş bir
 * gezegenin kenarı. Kenarın üstü ince, parlak, kavisli bir ışık çizgisi
 * (ortada beyaz çekirdek, yanlara doğru ton rengine döner), altında siyah
 * gezegen gövdesi, üstünde yükselen yumuşak bir atmosfer ışıması. İçerik
 * (künye, başlık, açıklama, eylem) kenarın üstünde ortalanır. Işıltı turu
 * (10 Aralık 2026), yalnız dil ve davranış.
 *
 * NE ZAMAN: uygulama stüdyosu, mobil ürün ya da lansman sayfasının ilk
 * ekranı; "gece, derinlik, bir şey doğuyor" duygusu isteyen tek kahraman.
 *
 * NE ZAMAN DEĞİL: açık temalı, sakin ürün sayfası (zemin temayla dönmez,
 * hep koyudur); içerik biçimleri (blog, belge: kahramansız açılır); bir
 * sayfada ikinci kez. Atmosfer başka bir yerde de lazımsa `bg-horizon-*`.
 *
 * NASIL ÇALIŞIR: kök `bg-horizon-dark text-horizon-light`; iki temada da
 * koyu kalır, metin de dönmez. İçerik normal akışta durur; altında
 * yüksekliği `rim`e bağlı bir "ufuk payı" ayrılır ve gezegen o payın üst
 * kenarına oturur: kenar çizgisi metnin altında kalır, telefonda da metin
 * kenarın üstüne binmez. Gezegen bir elips (`border-radius: 50%`), parlak
 * çizgi gövdenin iç gölgesi (kavisi kendiliğinden izler, yanlara doğru
 * incelir); beyaz çekirdek ayrı katmanda, yatay maskeyle yanlarda söner.
 * Hale gövdenin dış gölgesi, atmosfer payın üstüne taşan radyal katman.
 * `tone`: `primary` ışıma `--primary`dan (palet döndükçe döner), `neutral`
 * beyaz. `rim`: `low` kenar alta yakın (daha çok gök), `mid` daha yukarıda
 * (daha çok gezegen). Yıldızlar sabit konumlu (indeksten türetilir, her
 * çizimde aynı yer, sunucu ile istemci farkı yok); yavaş parıldama yalnız
 * hareketi azaltmayan kullanıcıda. Saf CSS, sunucu bileşeni.
 *
 * ERİŞİLEBİLİRLİK: gök, yıldız, ışıma ve gezegen katmanları `aria-hidden`;
 * yalnız `children` okunur. Başlıklar zeminin rengini alır (şablonun h1-h4
 * rengi ezilir). Açıklamada `opacity` 80 altına inme: ışımanın önünde
 * kontrast düşer.
 *
 *   <EclipseHorizon tone="primary" rim="low">
 *     <p className="rounded-full px-4 py-1.5 text-base ring-1 ring-current/25">Mobil Uygulama Stüdyosu</p>
 *     <h1 className="mt-6 text-hero font-semibold tracking-tight">Fikrin Cebe Sığsın</h1>
 *     <p className="mt-5 max-w-xl text-lead opacity-85">Tasarımdan mağazaya tek ekip.</p>
 *   </EclipseHorizon>
 */

const CSS = `
.ui-eclipse { --eclipse-core: var(--color-horizon-light); }
.ui-eclipse[data-tone="primary"] { --eclipse-tone: color-mix(in oklab, var(--primary) 82%, var(--color-horizon-light)); }
.ui-eclipse[data-tone="neutral"] { --eclipse-tone: var(--color-horizon-light); }
.ui-eclipse-star { position: absolute; width: 2px; height: 2px; border-radius: 999px; background: var(--color-horizon-light); opacity: var(--star-o, 0.4); }
.ui-eclipse-star[data-big] { width: 3px; height: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .ui-eclipse-star[data-twinkle] { animation: ui-eclipse-twinkle 7s ease-in-out infinite alternate; }
}
@keyframes ui-eclipse-twinkle { from { opacity: var(--star-o, 0.4); } to { opacity: calc(var(--star-o, 0.4) * 0.25); } }
.ui-eclipse-zone { position: relative; flex: none; height: var(--rim-zone); }
.ui-eclipse[data-rim="low"] { --rim-zone: 9rem; }
.ui-eclipse[data-rim="mid"] { --rim-zone: 14rem; }
@media (min-width: 640px) {
  .ui-eclipse[data-rim="low"] { --rim-zone: 11rem; }
  .ui-eclipse[data-rim="mid"] { --rim-zone: 19rem; }
}
.ui-eclipse-air { position: absolute; left: 50%; bottom: calc(100% - 3rem); width: 160%; height: 26rem; translate: -50% 0; pointer-events: none;
  background:
    radial-gradient(ellipse 34% 46% at 50% 100%, color-mix(in oklab, var(--eclipse-tone) 34%, transparent), transparent 72%),
    radial-gradient(ellipse 58% 80% at 50% 100%, color-mix(in oklab, var(--eclipse-tone) 12%, transparent), transparent 78%); }
.ui-eclipse-planet { position: absolute; left: 50%; top: 0; width: 170%; aspect-ratio: 2.2 / 1; translate: -50% 0; border-radius: 50%;
  background: color-mix(in oklab, var(--color-horizon-dark) 55%, black);
  box-shadow:
    inset 0 2px 0 0 var(--eclipse-tone),
    inset 0 0.9rem 1.6rem -0.9rem color-mix(in oklab, var(--eclipse-tone) 70%, transparent),
    0 -0.25rem 1.25rem -0.25rem color-mix(in oklab, var(--eclipse-tone) 70%, transparent),
    0 -1.5rem 5rem -1rem color-mix(in oklab, var(--eclipse-tone) 32%, transparent); }
.ui-eclipse-planet::before { content: ""; position: absolute; inset: 0; border-radius: inherit;
  box-shadow: inset 0 1.5px 0 0 var(--eclipse-core), inset 0 0.4rem 0.8rem -0.4rem color-mix(in oklab, var(--eclipse-core) 80%, transparent);
  -webkit-mask-image: radial-gradient(ellipse 26% 40% at 50% 0%, black 30%, transparent 100%);
  mask-image: radial-gradient(ellipse 26% 40% at 50% 0%, black 30%, transparent 100%); }
@media (min-width: 640px) { .ui-eclipse-planet { width: 175%; aspect-ratio: 2.7 / 1; } }
/* Gezegenin gövdesi sayfa zeminine dikişsiz erir: bölümün altı düz bir
   çizgiyle bitmesin. Sonraki bölüm başka renkteyse --eclipse-fade-to ver. */
.ui-eclipse-zone::after { content: ""; position: absolute; inset: auto 0 -1px; height: 45%; pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--eclipse-fade-to, var(--color-page))); }`;

/** Altın oran adımlarıyla dağılan sabit yıldız konumları (her çizimde aynı). */
const STARS = Array.from({ length: 44 }, (_, i) => {
  const frac = (n: number) => n - Math.floor(n);
  return {
    x: Math.round(frac(i * 0.618034 + 0.13) * 1000) / 10,
    y: Math.round(frac(i * 0.754878 + 0.37) * 900) / 10,
    o: 0.18 + Math.round(frac(i * 0.414214) * 40) / 100,
    big: i % 9 === 0,
    twinkle: i % 3 === 0,
    delay: Math.round(frac(i * 0.302776) * 70) / 10,
  };
});

export type EclipseHorizonProps = {
  /** Künye, başlık, açıklama, eylem; kenarın üstünde ortalanır. */
  children: ReactNode;
  /** Işıma rengi: `primary` paletin birincil rengi, `neutral` beyaz. */
  tone?: "primary" | "neutral";
  /** Kenar konumu: `low` alta yakın, `mid` daha yukarıda. */
  rim?: "low" | "mid";
  /** Soluk yıldız noktaları. */
  stars?: boolean;
  className?: string;
  contentClassName?: string;
};

export function EclipseHorizon({ children, tone = "primary", rim = "low", stars = true, className, contentClassName }: EclipseHorizonProps) {
  return (
    <section
      data-tone={tone}
      data-rim={rim}
      className={cn(
        "ui-eclipse relative isolate flex min-h-[100svh] flex-col overflow-clip bg-horizon-dark text-horizon-light",
        // Koyu banttaki `text-page` başlık kendi rengini korur (gömülü kart).
        "[&_:is(h1,h2,h3,h4):not([class*='text-page'])]:text-inherit",
        className,
      )}
    >
      <style href="ui-eclipse-horizon" precedence="default">
        {CSS}
      </style>

      {stars ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {STARS.map((s, i) => (
            <span
              key={i}
              className="ui-eclipse-star"
              data-big={s.big || undefined}
              data-twinkle={s.twinkle || undefined}
              style={{ left: `${s.x}%`, top: `${s.y}%`, "--star-o": s.o, animationDelay: `-${s.delay}s` } as CSSProperties}
            />
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          "relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 pt-24 pb-12 text-center sm:px-8 sm:pt-32 sm:pb-16",
          contentClassName,
        )}
      >
        {children}
      </div>

      <div aria-hidden className="ui-eclipse-zone">
        <div className="ui-eclipse-air" />
        <div className="ui-eclipse-planet" />
      </div>
    </section>
  );
}
