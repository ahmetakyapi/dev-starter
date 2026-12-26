import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { hero, type HeroProps } from "@/lib/content";
import { HeroActions } from "./shared";

/**
 * atmosphere: tam genişlikte koyu görsel zemin ("ipek": ışık saçan tek bir
 * dalga), sol altta başlık, sağda dar eylem sütunu (dar ekranda alt alta).
 * Karakteri başlıktan gelir: ink'li
 * (çözüm) satır serif italik, ilk satır sade beyaz; tek vurgu, süs yok.
 * Logo şeridi burada yok: hemen altındaki `Logos` bölümü zaten taşıyor.
 *
 * Zemin illüstrasyondur (`Wallpaper`, SVG): üçüncü taraf görsel yok, ağ isteği
 * yok. Zemin temayla DÖNMEZ (koyu sahne iki temada da koyu), bu yüzden yazı
 * sabit açık (`text-on-brand`) ve sahnenin üstünde hafif bir örtü (`bg-scrim`)
 * var: kontrast iki temada da aynı ve yüksek. Başlık (LCP) ilk karede görünür:
 * `ToneText` düz metindir, opaklık oynamaz. İkincil eylem dolgulu cam: yarı
 * saydam yüzey + ince çerçeve, sahne üstünde kaybolmaz.
 */
export function AtmosphereHero({ copy }: HeroProps) {
  const c = { ...hero, ...copy };
  return (
    <section id="ust" aria-label="Giriş" className="scene-hero relative isolate overflow-hidden bg-strong">
      <Wallpaper scene="silk" className="absolute inset-0 -z-10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim" />
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl content-end gap-8 px-4 pt-24 pb-12 sm:px-6 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-16">
        <ToneText as="h1" tone="media" className="min-w-0 text-display font-semibold sm:text-hero">
          {c.title.map((line) =>
            line.ink ? (
              <em key={line.text} className="block">
                {line.text}
              </em>
            ) : (
              <span key={line.text} className="block">
                {line.text}
              </span>
            ),
          )}
        </ToneText>
        <div className="min-w-0 border-t border-on-brand/25 pt-6">
          <p className="max-w-md text-read text-on-brand/85 text-pretty">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} tone="media" className="mt-6 lg:flex-col lg:items-stretch [&_a]:justify-center lg:[&_a]:w-full" />
        </div>
      </div>
    </section>
  );
}
