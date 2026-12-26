import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { FrameRails } from "@/components/ui/frame-rails";
import { QueryDemo } from "@/components/ui/query-demo";
import { Wallpaper } from "@/components/ui/wallpaper";
import { hero, heroScenes, SAMPLE_NOTE, type HeroProps, type HeroScene } from "@/lib/content";
import { AddressFinder, type StreetCopy } from "./AddressFinder";

/**
 * `scene.town` verilince sanat katmanlarının yerini ürünün işi alır: yarım adres
 * yazıldıkça çizili mahallede eşleşen sokaklar yanar (`AddressFinder`).
 *
 * gallery: müze kapısı. Cetvel çizgili çerçevede (`FrameRails`) ortalı dev
 * SERİF başlık, iki yanda yarım tonla (nokta ızgarası) basılmış manzara
 * sütunları, altta bulut denizi; başlığın altında ürünün KENDİSİ denenir:
 * sorgu şeridi (`QueryDemo`, çip seç → istek satırı anında değişir →
 * Çalıştır → örnek sonuçlar). API, geliştirici aracı, veri ürünü: "nasıl
 * çağrılır" sorusu ilk ekranda cevaplanıyorsa. Manzara turu (2026-11-28).
 *
 * One accent role: the palette tints the art, the chosen chip and the run action.
 *
 * NEDEN BÖYLE: klasik bir afiş ciddiyeti (serif, simetri, çerçeve) ile
 * canlı bir geliştirici demosu yan yana; ikisi birbirini dengeler. Sanat
 * katmanları süs ve yarım ton maskesiyle SOLUK: başlık ve demo her zaman
 * önde (`.halftone-art`, landing.css: renk illüstrasyondan, desen maskeden,
 * görsel dosyası yok). Yan sütunlar `lg` altında yok (başlığın arkasına
 * düşerdi), bulut bandı telefonda da var ama alçak.
 *
 * Başlık (LCP) düz metin, ilk karede görünür; serif yüz yüklenmezse display
 * yüzüne düşer. Demo verisi ÖRNEK (`heroScenes.gallery.sample`).
 */
export function GalleryHero({ copy, scene }: HeroProps<HeroScene<"gallery"> & { town?: StreetCopy }>) {
  const c = { ...hero, ...copy };
  const g = scene ?? heroScenes.gallery;
  if (scene?.town) {
    return (
      <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
        <FrameRails top marks width="max-w-6xl">
          <div className="grid justify-items-center px-4 pt-8 pb-10 text-center sm:px-8 sm:pt-4 sm:pb-6">
            <h1 className="hero-serif hero-serif-xl max-w-5xl text-balance text-strong">
              {c.title.map((line) => <span key={line.text} className="block">{line.text}</span>)}
            </h1>
            <p className="mt-3 max-w-2xl text-read text-body text-pretty">{c.description}</p>
            <a href={c.primary.href} className={buttonClass({ variant: "primary", size: "lg", className: "mt-5" })}>
              {c.primary.label}
              <ArrowRight aria-hidden />
            </a>
            <div className="mt-6 w-full max-w-5xl min-w-0">
              <AddressFinder copy={scene.town} path={g.request.path} sample={SAMPLE_NOTE} />
            </div>
          </div>
        </FrameRails>
      </section>
    );
  }
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
      {/* The art keeps its light and shade but takes its colour from the palette:
          a token gradient below, the illustration blended on it as luminosity.
          The halftone masks sit on the wrapper so they cut both layers. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[46%] min-h-60">
        <div className="halftone-art halftone-fade-b isolate size-full bg-linear-to-b from-primary-soft to-primary">
          <Wallpaper scene="clouds" className="size-full mix-blend-luminosity" />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute top-[14%] bottom-[18%] left-0 -z-10 hidden w-[24%] lg:block">
        <div className="gallery-flank isolate size-full bg-linear-to-b from-primary to-primary-soft">
          <Wallpaper scene="summit" className="size-full mix-blend-luminosity" />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute top-[14%] right-0 bottom-[18%] -z-10 hidden w-[24%] lg:block">
        <div className="gallery-flank gallery-flank-end isolate size-full bg-linear-to-b from-primary-soft to-primary">
          <Wallpaper scene="sunset" className="size-full mix-blend-luminosity" />
        </div>
      </div>

      <FrameRails top marks width="max-w-6xl">
        <div className="grid justify-items-center px-4 pt-16 pb-24 text-center sm:px-8 sm:pt-24 sm:pb-32">
          <h1 className="hero-serif hero-serif-xl max-w-5xl text-balance text-strong">
            {c.title.map((line) => (
              <span key={line.text} className="block">
                {line.text}
              </span>
            ))}
          </h1>
          <p className="mt-7 max-w-2xl text-lead text-body text-pretty">{c.description}</p>
          <a href={c.primary.href} className={buttonClass({ variant: "primary", size: "lg", className: "mt-9" })}>
            {c.primary.label}
            <ArrowRight aria-hidden />
          </a>
          <QueryDemo
            // Telefonda çipler ve istek satırı sarılır: hiçbiri kırpılmaz.
            className="mt-14 w-full max-w-4xl min-w-0 text-left [&_button[type=submit]]:bg-primary [&_button[type=submit]]:text-on-primary [&_label:has(:checked)]:bg-primary [&_label:has(:checked)]:text-on-primary max-md:[&_.ui-qd-chips]:flex-wrap max-sm:[&_[aria-live]]:[overflow-wrap:anywhere] max-sm:[&_[aria-live]]:whitespace-normal"
            fields={g.input}
            presetsLabel={g.presetsLabel}
            presets={g.presets}
            request={g.request}
            runLabel={g.runLabel}
            sample={SAMPLE_NOTE}
          />
        </div>
      </FrameRails>
    </section>
  );
}
