import { DuotoneImage } from "@/components/ui/duotone-image";
import { FramedHero } from "@/components/ui/framed-hero";
import { TypePoster } from "@/components/ui/type-poster";
import { SKYLINE } from "../set-u/_scenes";
import { PRODUCT } from "./_data";
import { H2, SECTION } from "./_landing-extra";

/**
 * Tanıtım sayfası: sayfa sonu ve afiş turu (8 Aralık 2026). İki bölüm:
 *   1. "Sürüm 3 Yayında": çerçeveli duyuru bandı (gece ufku zemini, ortada
 *      başlık, altta üç kısa olgu).
 *   2. "Basın Kiti": geniş kesim yazı posteri + gece şehrinin çift tonlu
 *      afişi; marka kullanım notu yanında.
 * Manzara zemini bu bölümlerde yok (sayfada zaten iki yerde): biri ufuk
 * degradesi, öteki çift ton. Veriler ÖRNEK.
 */

const POSTER_FONT = { ["--font-display-face" as string]: "var(--font-poster-face)" };

export function ReleaseSections() {
  return (
    <>
      <section aria-labelledby="tanitim-surum-baslik" className="pb-28">
        <FramedHero
          height="content"
          background={<div className="bg-horizon-deep-sea" />}
          strip={
            <ul role="list" aria-label="Sürüm 3 ile gelenler" className="grid gap-3 text-center text-base sm:grid-cols-3">
              <li>Talep Başına Ortak Not</li>
              <li>Asistan Taslağında Kaynak</li>
              <li>Takvimde Vardiya Görünümü</li>
            </ul>
          }
        >
          <p className="text-base font-medium opacity-80">{PRODUCT.name} · 3.0</p>
          <h2 id="tanitim-surum-baslik" className="mt-3 font-display text-display font-semibold tracking-[-0.03em] text-balance sm:text-hero">
            Sürüm 3 Yayında
          </h2>
          <p className="mt-4 max-w-lg text-lead text-pretty opacity-85">Mevcut çalışma alanların kendiliğinden güncellendi; yeni bir şey kurman gerekmiyor.</p>
        </FramedHero>
      </section>

      <section aria-labelledby="tanitim-basin-baslik" className={`${SECTION} grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center`}>
        <div>
          <h2 id="tanitim-basin-baslik" className={H2}>
            Basın Kiti
          </h2>
          <p className="mt-3 max-w-md text-read text-body">
            Logo, yazı ve afişler tek pakette. Ad her zaman tek kelime ve geniş kesimle yazılır; renk paletten gelir, elle seçilmez.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2" style={POSTER_FONT}>
          <TypePoster word={PRODUCT.name} caption="Yazı İşareti" handle={PRODUCT.domain} tone="page" stretch="wide" className="aspect-[4/5] w-full" />
          <TypePoster
            word="Akış"
            caption="Afiş · Gece"
            handle={`@${PRODUCT.name.toLocaleLowerCase("tr-TR")}`}
            background={<DuotoneImage src={SKYLINE} alt="" tone="night" />}
            className="aspect-[4/5] w-full"
          />
        </div>
      </section>
    </>
  );
}
