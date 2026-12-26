import type { CSSProperties } from "react";
import { ToneText } from "@/components/ui/tone-text";
import { hero, SAMPLE_NOTE, type HeroLine } from "@/lib/content";
import { units } from "@/lib/text";
import { HeroActions } from "./shared";
import { ShowcaseDesk } from "./ShowcaseDesk";
import { ShowcaseViews } from "./ShowcaseViews";

/**
 * showcase (VARSAYILAN): "tezgâh". Başlık sakin ve iki tonlu; çevresindeki dağınık
 * talepler tek listede toplanır (`ShowcaseDesk`), altında ürünün
 * ÜÇ görünümü arasında geçen sekmeler (`ShowcaseViews`); tezgâh yerinde
 * değişir.
 *
 * TASARIM GEREKÇESİ. Okur, bir ekip aracını değerlendiren kişi; beş saniyede
 * iki şeyi görmeli: ne çözdüğü (başlık) ve bunun gerçek olduğu (dokunulan
 * arayüz). Tek büyük pano yerine sekme: her görünüm tam okunur (kırpık,
 * solan alt kenar yok) ve ziyaretçi ürünü kendisi gezer. Tek güçlü fikir
 * "problem soluk, çözüm net": başlığın ink'siz satırları soluk (`text-soft`),
 * ink'li satır güçlü ve degrade.
 *
 * Başlık (LCP) ilk karede GÖRÜNÜR: opaklık hiç değişmez, satırlar maskenin
 * içinde yarım satır aşağıdan kayar (`.line-mask`, app/landing.css). Satır
 * içi kırılma `units()` ile anlam öbeklerinden: birlik içindeki boşluk
 * bölünmez boşluk olur, son satırda tek kelime kalmaz. Metin DOM'da düz;
 * soluk kısım yalnızca renk farkıdır, ekran okuyucu tek cümle okur.
 *
 * Zemin sakin ve nötr: tepeden ışıma + kıl çizgi ızgarası, parçacık sahnesi
 * YOK. `hero.scene` bu düzende okunmaz.
 */
const NBSP = " ";

function lineText(text: string): string {
  return units(text.split(" "), { keepLastPair: true, maxChars: 16 })
    .map((unit) => unit.join(NBSP))
    .join(" ");
}

function ShowcaseTitle({ lines }: { lines: readonly HeroLine[] }) {
  // Soluk olan, ink'li (çözüm) satırdan ÖNCEKİ satırlar. Ink'li satır yoksa
  // hiçbir satır solmaz: başlığın tamamını silikleştirmek anlamı yok eder.
  const inkAt = lines.findIndex((line) => line.ink);
  return (
    <ToneText as="h1" className="showcase-title mx-auto max-w-4xl font-semibold">
      {lines.map((line, index) => {
        const style = { "--line": index } as CSSProperties;
        const soft = inkAt > 0 && index < inkAt;
        return (
          <span key={line.text} className="line-mask">
            {/* `.display-ink` HAREKET EDEN öğenin kendisinde (shared.tsx'teki not). */}
            {line.ink ? (
              <span className="line-rise display-ink" style={style}>
                {lineText(line.text)}
              </span>
            ) : (
              <span className="line-rise" style={style}>
                {soft ? <span className="text-soft">{lineText(line.text)}</span> : lineText(line.text)}
              </span>
            )}
          </span>
        );
      })}
    </ToneText>
  );
}

export function ShowcaseHero() {
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
      <div aria-hidden className="showcase-backdrop" />
      <div className="pt-8 sm:pt-10">
        <ShowcaseDesk intake={hero.intake} sample={SAMPLE_NOTE}>
          {/* Künye: hap, solda canlı nokta. Mono künye geliştirici aracı hissi
              verir; burada sakin sans. */}
          {hero.eyebrow ? (
            <p className="hero-fade mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-overlay px-3.5 py-1.5 text-small font-medium text-body shadow-raised">
              <span aria-hidden className="step-pulse size-1.5 rounded-full bg-primary" />
              {hero.eyebrow}
            </p>
          ) : null}
          <ShowcaseTitle lines={hero.title} />
          <p className="hero-fade mx-auto mt-4 max-w-2xl text-lead text-pretty text-soft">{hero.description}</p>
          <HeroActions primary={hero.primary} secondary={hero.secondary} className="hero-fade mt-6 justify-center" />
          {hero.meta ? <p className="hero-fade mt-3 text-small text-muted">{hero.meta}</p> : null}
        </ShowcaseDesk>
      </div>
      <div className="hero-board mx-auto mt-10 max-w-3xl px-4 pb-12 sm:px-6">
        <ShowcaseViews />
      </div>
    </section>
  );
}
