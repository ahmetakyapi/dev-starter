import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { hero, type DinnerScene, type HeroProps } from "@/lib/content";
import { cn } from "@/lib/utils";
import { DinnerTable } from "./DinnerTable";
import { HeroActions } from "./shared";

/**
 * `scene` verilince zemin bir akşam sofrasıdır (`DinnerTable`): sekiz tabak,
 * seçilen servis büyür, yenenler boş kalır.
 *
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
export function AtmosphereHero({ copy, scene }: HeroProps<DinnerScene>) {
  const c = { ...hero, ...copy };
  return (
    <section id="ust" aria-label="Giriş" className="scene-hero relative isolate overflow-hidden bg-strong">
      {scene ? (
        <div aria-hidden className="dinner-room absolute inset-0 -z-10" />
      ) : (
        <>
          <Wallpaper scene="silk" className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-scrim" />
        </>
      )}
      <style href="hero-dinner-room" precedence="default">{`.dinner-room { background: radial-gradient(120% 70% at 50% 24%, color-mix(in oklab, var(--chart-5) 30%, var(--chart-ink)), color-mix(in oklab, var(--chart-4) 10%, var(--chart-ink)) 62%, var(--chart-ink)); }`}</style>
      <div className={cn("mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl content-end gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-x-16", scene ? "pt-6 sm:pb-10" : "pt-24 sm:pb-16")}>
        {scene ? (
          <div className="min-w-0 self-center lg:col-span-2">
            <DinnerTable scene={scene} />
          </div>
        ) : null}
        <ToneText as="h1" tone="media" className={cn("min-w-0 text-display font-semibold", scene ? "lg:text-hero" : "sm:text-hero")}>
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
