import type { ComponentType } from "react";
import type { HeroProps, HeroVariant } from "@/lib/content";
import { AtmosphereHero } from "./Atmosphere";
import { BentoHero } from "./Bento";
import { CalmHero } from "./Calm";
import { CornerHero } from "./Corner";
import { DevicesHero } from "./Devices";
import { EditorialSplitHero } from "./EditorialSplit";
import { FloatingHero } from "./Floating";
import { FlowHero } from "./Flow";
import { FramedHero } from "./Framed";
import { GalleryHero } from "./Gallery";
import { HorizonHero } from "./Horizon";
import { LiveDataHero } from "./LiveData";
import { MinimalHero } from "./Minimal";
import { ProductFrameHero } from "./ProductFrame";
import { PromptHero } from "./Prompt";
import { ScrollStageHero } from "./ScrollStage";
import { ShowcaseHero } from "./Showcase";
import { StatementHero } from "./Statement";
import { VistaHero } from "./Vista";

/**
 * Hero kataloğu. Seçim `lib/content.ts` → `hero.variant`, tek satır.
 *
 * Ne zaman hangisi:
 *  - showcase         VARSAYILAN. Ürünün arayüzü gösterilebiliyorsa: iki tonlu sakin başlık, altında ürünün üç
 *                     görünümü arasında geçen sekmeler (tezgâh yerinde değişir). Veri `hero.board`, ÖRNEK künyeli.
 *  - editorial-split  Gösterecek gerçek bir ürün ekranı ya da fotoğraf varsa; varsayılan güvenli seçim.
 *  - statement        Mesajın kendisi yeterince güçlüyse (lansman, manifesto); görsel gerekmez.
 *                     `scene` ile altında bir sokak çizilir; ziyaretçi sorunu bildirir, ekip gelip giderir.
 *  - product-frame    Ürünün arayüzü satışı yapıyorsa; geniş bir ekran görüntüsü şart.
 *  - live-data        Kahraman rakamın kendisi: tek dev sayı ve haftalık seyri. Sayıların gerçek kaynağı varsa.
 *  - bento            Tek cümleye sığmayan, eşit ağırlıkta 3-5 güçlü yön varsa (sayfada ikinci bir bento açma).
 *                     `scene` ile büyük hücre saat saat ölçülen bir binadır; gece açık kalan hat kapatılır.
 *  - minimal          İçerik sayfaları (belge, blog, değişiklik günlüğü): solda kısa giriş, sağda en yeni kayıtlar.
 *                     `scene` ile sağda nota sayfası, altta çalınan piyano.
 *  - scroll-stage     Hikaye üç adımda anlatılabiliyorsa: ilk ekranda sahne kurulu, kaydırdıkça adım değişir.
 *  - atmosphere       Marka havası ürün ekranından önde: tam genişlik görsel zemin, solan başlık (güven şeridi hemen altındaki Logos bölümünde).
 *  - floating         "Bu ürün çok şey yapıyor" duygusu: başlık çevresinde süzülen ürün kartları (`xl` altında yatay şerit).
 *  - horizon          Ürün panosu manzaradan doğar ve sayfa zeminine solar; ürün gösterilebiliyor ama ekran görüntüsü sıkıcıysa.
 *                     `scene` ile ufka uzanan bir tarla çizilir; kuru parsel seçilip saat onaylanınca su yürür.
 *  - corner           Yazı öncülüğünde kapak: koyu sahne, sol altta dev başlık, sağda dar içindekiler sütunu.
 *  - calm             Sakin Akış yönü (`sakin-akis`): sola hizalı iki tonlu başlık ve altında tek talebin üç duraklı yolu.
 *                     Kişi/ekip sayfası, kütüphane kapağı, sakin ürün; pano ve gösteriş istenmiyorsa.
 *
 * Manzara turu (2026-11-28, `sergi` yönünün ekleri): ürün bir manzaranın içinde sergilenir;
 * sahne verisi `lib/content.ts` → `heroScenes`. Sayfada en çok iki manzara zemini.
 *  - gallery          API / geliştirici aracı: serif dev başlık, iki yanda yarım ton sanat, çizgili çerçeve ve
 *                     ilk ekranda denenen sorgu şeridi (`query-demo`). "Nasıl çağrılır" ilk ekranda cevaplanıyorsa.
 *  - framed           Kurumsal ürün kataloğu: cetvel çizgili çerçevede başlık ve tek yetenek tablosu (ne, ne yapar,
 *                     hangi plan), altında araç satırı (`frame-rails`, `data-table`).
 *  - prompt           Girdisi doğal dil olan ürün (planlayıcı, otomasyon kurucu, arama): niyet çubuğu + kenarları
 *                     buğulu hazır şablon kartları (`prompt-bar`, `edge-blur`, `offer-card`).
 *  - vista            Marka havası önde, mesaj iki cümle: tek zirveli manzara, gökte dev serif başlık,
 *                     ziyaretçi sahnenin saatini seçer (şafak, gündüz, akşam, gece).
 *  - flow             Ürün işi kendisi yapıyorsa (ajan, otomasyon): çayır panelinde bir talebin iş akışı izi
 *                     (`workflow-trace`, görününce dolar) + asistan kartı.
 *  - devices          Mobil yüz satışı yapıyorsa: koyu gece sahnesi, üç telefon (`device-frame`), parlak ikon
 *                     yayı (`gloss-tile`).
 *
 * Ortak kurallar `./shared.tsx` başında.
 */
const HEROES = {
  showcase: ShowcaseHero,
  "editorial-split": EditorialSplitHero,
  statement: StatementHero,
  "product-frame": ProductFrameHero,
  "live-data": LiveDataHero,
  bento: BentoHero,
  minimal: MinimalHero,
  "scroll-stage": ScrollStageHero,
  atmosphere: AtmosphereHero,
  floating: FloatingHero,
  horizon: HorizonHero,
  corner: CornerHero,
  calm: CalmHero,
  gallery: GalleryHero,
  framed: FramedHero,
  prompt: PromptHero,
  vista: VistaHero,
  flow: FlowHero,
  devices: DevicesHero,
} as const satisfies Record<HeroVariant, ComponentType<never>>;

/** Full-bleed scene heroes: the site header sits transparent on them (`SiteHeader overScene`). */
const SCENE_HEROES: ReadonlySet<HeroVariant> = new Set(["atmosphere", "corner", "devices", "vista"]);

export function isSceneHero(variant: HeroVariant) {
  return SCENE_HEROES.has(variant);
}

export function Hero({ variant, ...props }: { variant: HeroVariant } & HeroProps<unknown>) {
  // Each variant types its own `scene`; the caller pairs it with the variant.
  const Selected = HEROES[variant] as ComponentType<HeroProps<unknown>>;
  return <Selected {...props} />;
}
