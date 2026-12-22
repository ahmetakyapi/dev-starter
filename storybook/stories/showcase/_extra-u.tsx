"use client";

import { BookCover } from "@/components/ui/book-cover";
import { DriftColumns } from "@/components/ui/drift-columns";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { FramedHero } from "@/components/ui/framed-hero";
import { NoticeDeck } from "@/components/ui/notice-deck";
import { PalettePoster } from "@/components/ui/swatch-list";
import { Tabs } from "@/components/ui/tabs";
import { TypePoster } from "@/components/ui/type-poster";
import { WALLPAPER_NAMES, Wallpaper } from "@/components/ui/wallpaper";
import { sheens } from "../../../packages/@ahmet/theme/tokens";
import { SKYLINE } from "../set-u/_scenes";
import { PRODUCT } from "./_data";
import { H2, SECTION } from "./_landing-extra";
import { BACKDROPS } from "./_landing-view";

/**
 * Tanıtım sayfası → "Kaynaklar": rehberler, sürüm notları, basın kiti ve
 * duvar kağıtları tek bölümde, sekmelerde (22 Aralık 2026). Önce beş ayrı
 * bölümdü; hiçbiri satın alma kararını taşımıyor, sayfayı uzatıyordu.
 * Görsel üstündeki metinlerin altında `bg-scrim` perdesi var: ölçülen
 * kontrast küçük metinde 4,5:1'in üstünde kalsın. Veriler ÖRNEK.
 */

const POSTER_FONT = { ["--font-display-face" as string]: "var(--font-poster-face)" };

const PANEL = "rounded-[1.75rem] bg-surface ring-1 ring-line-soft";

function GuidesPanel() {
  return (
    <div className={`${PANEL} grid gap-8 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:p-10`}>
      <div>
        <h3 className="text-title font-medium text-strong">Ekibin İlk Haftası İçin</h3>
        <p className="mt-2 max-w-md text-read text-body">Kurulumdan ilk yanıta iki kısa rehber; ekibe yeni katılan ilk gün ikisini okur.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
        <BookCover title="Başlangıç Rehberi" subtitle="Gelen kutusu, görevler, takvim" author={PRODUCT.name} width={136} className="[&_.text-micro]:text-inherit [&_.text-small]:text-inherit" />
        <BookCover tone="ink" title="Destek El Kitabı" subtitle="Yanıt dili ve öncelikler" author={PRODUCT.name} width={136} className="[&_.text-micro]:text-inherit [&_.text-small]:text-inherit" />
      </div>
    </div>
  );
}

function ReleasePanel() {
  return (
    <div className="grid gap-6">
      <FramedHero
        height="content"
        className="p-0 sm:p-0"
        contentClassName="py-12 sm:py-16"
        background={
          <div className="relative">
            <div className="absolute inset-0 bg-horizon-deep-sea" />
            <div className="absolute inset-0 bg-scrim" />
          </div>
        }
        strip={
          <ul role="list" aria-label="Sürüm 3 ile gelenler" className="grid gap-3 text-center text-base sm:grid-cols-3">
            <li>Talep Başına Ortak Not</li>
            <li>Asistan Taslağında Kaynak</li>
            <li>Takvimde Vardiya Görünümü</li>
          </ul>
        }
      >
        <h3 className="font-display text-display font-semibold tracking-[-0.03em] text-balance">Sürüm 3 Yayında</h3>
        <p className="mt-4 max-w-lg text-lead text-pretty">Çalışma alanın kendiliğinden güncellendi; yeni bir şey kurman gerekmiyor.</p>
      </FramedHero>
      <NoticeDeck
        className="w-full pb-3 pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:min-w-11"
        label="Pusula duyuruları"
        items={[
          { id: "surum", eyebrow: "3.1", title: "Pencere Şeridi ve Kısayol Paleti", body: "Şeritte pencereler arasında klavyeyle gez." },
          { id: "canli", eyebrow: "Etkinlik", title: "6 Kasım Cuma 20.00'de Soru ve Cevap", body: "Yeni gelen kutusunu birlikte geziyoruz." },
          { id: "arka", eyebrow: "3.0.2", title: "Sekiz Yeni Arka Plan", body: "Ayarlar içinden seç, hemen uygulanır." },
        ]}
      />
    </div>
  );
}

function PressPanel() {
  return (
    <div className="grid gap-6">
      <p className="max-w-2xl text-read text-body">Ad her zaman tek kelime ve geniş kesimle yazılır; renk paletten gelir, elle seçilmez. Renk koduna dokununca kopyalanır.</p>
      <div className="grid gap-4 md:grid-cols-3" style={POSTER_FONT}>
        <TypePoster word={PRODUCT.name} caption="Yazı İşareti" handle={PRODUCT.domain} tone="page" stretch="wide" className="aspect-[4/5] w-full" />
        <TypePoster
          word="Akış"
          caption="Afiş · Gece"
          handle={`@${PRODUCT.name.toLocaleLowerCase("tr-TR")}`}
          background={
            <div className="relative">
              <DuotoneImage src={SKYLINE} alt="" tone="night" className="absolute inset-0 size-full" />
              <div className="absolute inset-0 bg-scrim" />
            </div>
          }
          className="aspect-[4/5] w-full"
        />
        <PalettePoster
          background={sheens.dawn.css}
          ink={sheens.dawn.ink}
          inkTop={sheens.dawn.inkTop}
          eyebrow="Marka Renkleri"
          title="Pastel Şafak"
          colors={sheens.dawn.stops.map((value) => ({ value }))}
          className="aspect-[4/5]"
        />
      </div>
    </div>
  );
}

function WallpaperPanel() {
  return (
    <div className={`${PANEL} grid grid-cols-1 gap-6 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:p-10`}>
      <div>
        <h3 className="text-title font-medium text-strong">Sekiz Sahne İki Boy</h3>
        <p className="mt-2 max-w-sm text-read text-body">Masaüstü ve telefon boyunda: {BACKDROPS.map((s) => WALLPAPER_NAMES[s]).join(", ")}.</p>
      </div>
      <DriftColumns columns={3} duration={70} className="h-80">
        {[...BACKDROPS, ...BACKDROPS.slice(0, 1)].map((s, i) => (
          <div key={i} className="overflow-hidden rounded-xl bg-overlay ring-1 ring-line-soft">
            <div className="aspect-[3/4]">
              <Wallpaper scene={s} />
            </div>
          </div>
        ))}
      </DriftColumns>
    </div>
  );
}

export function ResourcesSection() {
  return (
    <section id="tanitim-kaynak" aria-labelledby="tanitim-kaynak-baslik" className={`${SECTION} scroll-mt-24`}>
      <h2 id="tanitim-kaynak-baslik" className={H2}>
        Kaynaklar
      </h2>
      <Tabs
        aria-label="Kaynaklar"
        className="mt-6 max-sm:[&_[role=tab]]:px-2.5"
        items={[
          { value: "rehber", label: "Rehberler", panel: <GuidesPanel /> },
          { value: "surum", label: "Sürümler", panel: <ReleasePanel /> },
          { value: "basin", label: "Basın", panel: <PressPanel /> },
          { value: "duvar", label: "Duvar Kağıdı", panel: <WallpaperPanel /> },
        ]}
      />
    </section>
  );
}
