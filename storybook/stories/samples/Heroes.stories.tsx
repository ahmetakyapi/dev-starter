import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";

import { AtmosphereHero } from "./_hero-atmosphere";
import { BandHero } from "./_hero-band";
import { BeigeFinanceHero } from "./_hero-beige-finance";
import { CornerLabelHero } from "./_hero-corner-label";
import { ExhibitHero } from "./_hero-exhibit";
import { FloatCardsHero } from "./_hero-float-cards";
import { FocusStackHero } from "./_hero-focus-stack";
import { HorizonHero } from "./_hero-horizon";
import { Scene, type SceneCopy } from "./_hero-scene";
import { StrataHero } from "./_hero-strata";

const ATMOSPHERE_COPY: SceneCopy = {
  title: "Sayaçtan Karara",
  items: [
    ["Saatlik Okuma", "Elektrik ve gaz sayaçları her saat kendiliğinden okunur."],
    ["Sınır Uyarısı", "Sözleşme gücü aşılmadan yarım saat önce haber gelir."],
    ["Tesis Karşılaştırması", "Aynı işi yapan iki tesisin tüketimi yan yana durur."],
  ],
  price: "Tesis Başı Ayda ₺1.450",
  priceNote: "Kurulum ücretsiz. Fiyat örnektir.",
};

const FLOAT_CARDS_COPY: SceneCopy = {
  title: "Adaydan Tahsilata",
  items: [
    ["Aday Takibi", "Her görüşmenin sonraki adımı ve tarihi kayıtta yazar."],
    ["Kampanya Onayı", "Metin ve bütçe onaylanmadan kampanya yayına çıkmaz."],
    ["Gelir Tahmini", "Açık teklifler kapanma olasılığıyla ay sonuna eklenir."],
  ],
  price: "Kişi Başı Ayda ₺320",
  priceNote: "On dört gün ücretsiz. Fiyat örnektir.",
};

const CORNER_LABEL_COPY: SceneCopy = {
  title: "Bir Kararın Yolu",
  items: [
    ["Ortak Sayı", "Satış, stok ve finans aynı tanımla hesaplanır."],
    ["Kararın Gerekçesi", "Kim, hangi veriye bakarak karar verdi; hepsi kayıtlı."],
    ["Sonuç Kontrolü", "Karardan otuz gün sonra beklenen ile olan yan yana gelir."],
  ],
  price: "Ekip Başı Ayda ₺4.900",
  priceNote: "Yirmi kişiye kadar. Fiyat örnektir.",
};

const HORIZON_COPY: SceneCopy = {
  title: "Bir Ayda Ne Çıkar",
  items: [
    ["Yirmi Reklam Kavramı", "Her biri üç boyutta ve iki farklı girişle gelir."],
    ["Dört Açılış Sayfası", "Kazanan kavramın sayfası aynı hafta yayına girer."],
    ["Haftalık Okuma", "Hangi kare neden tuttu, pazartesi tek sayfada anlatılır."],
  ],
  price: "Ayda ₺85.000",
  priceNote: "İstediğin ay durdurabilirsin. Fiyat örnektir.",
};

const BEIGE_FINANCE_COPY: SceneCopy = {
  title: "Ay Sonunu Beklemeden",
  items: [
    ["Tek Ekran", "Banka, kart ve nakit hareketleri aynı listede birleşir."],
    ["Gider Sınırı", "Bir kalem sınıra yaklaşınca haber verir."],
    ["Muhasebeye Hazır", "Ay sonunda dosya tek dokunuşla muhasebecine gider."],
  ],
  price: "Ayda ₺390",
  priceNote: "İlk ay ücretsiz. Fiyat örnektir.",
};

const EXHIBIT_COPY: SceneCopy = {
  title: "Plandan Kesite Tek Model",
  items: [
    ["Tek Değişiklik", "Duvarı planda taşı, kesit ve görünüş kendiliğinden güncellensin."],
    ["Arsa Verisi", "Parselin ölçüsü ve yönü çizime hazır gelir."],
    ["Pafta Çıktısı", "Ölçekli pafta PDF ve DWG olarak iner."],
  ],
  price: "Kişi Başı Ayda ₺690",
  priceNote: "Yedi gün ücretsiz. Fiyat örnektir.",
};

const STRATA_COPY: SceneCopy = {
  title: "Ödeme Nasıl İlerler",
  items: [
    ["Tek Bağlantı", "Kart, havale ve taksit aynı ödeme sayfasında."],
    ["Akıllı Yönlendirme", "Ödeme, onay oranı yüksek bankaya gider."],
    ["Günlük Aktarım", "Tahsilat ertesi iş günü hesabına geçer."],
  ],
  price: "İşlem Başına %1,9",
  priceNote: "Aylık ücret yok. Oran örnektir.",
};

const BAND_COPY: SceneCopy = {
  title: "Paran Yolda Nerede",
  items: [
    ["Aynı Gün", "Hafta içi 15.00'ten önce gönderilen para aynı gün ulaşır."],
    ["Sabit Kur", "Onayladığın kur işlem bitene kadar değişmez."],
    ["Adım Adım Takip", "Alıcı ve sen aynı durumu görürsünüz."],
  ],
  price: "Gönderim Başına ₺45",
  priceNote: "Alıcı ücret ödemez. Tutar örnektir.",
};

const FOCUS_STACK_COPY: SceneCopy = {
  title: "Ajan İşe Nasıl Başlar",
  items: [
    ["Hazır Tarif", "Ajan, seçtiğin işin adımlarını bilerek gelir."],
    ["Sınırlı Yetki", "Yalnız izin verdiğin araçlara dokunur."],
    ["Onay Sende", "Para ve silme işlerinde durup sana sorar."],
  ],
  price: "Ajan Başına Ayda ₺590",
  priceNote: "İlk 100 iş ücretsiz. Fiyat örnektir.",
};

const meta = {
  title: "Ekranlar/Kahraman Sahneleri",
  id: "sample-heroes",
  component: Scene,
  tags: ["autodocs"],
  parameters: {
    // a11y TODO (Odak Yığını uzak öğeleri bilerek soluk (aria-hidden); axe soluk metni ölçüyor): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Dokuz tam sayfa kahraman düzeni; zemin yalnız doku, degrade ve token.",
      },
    },
  },
  args: { children: null, copy: ATMOSPHERE_COPY },
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

const h1Once = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await expect(within(canvasElement).getAllByRole("heading", { level: 1 })).toHaveLength(1);
};

export const Atmosphere: Story = {
  name: "Atmosfer",
  render: () => (
    <Scene copy={ATMOSPHERE_COPY}>
      <AtmosphereHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Manzara zemini üstünde soldan sağa solan başlık, serif vurgu, dolu birincil ve cam ikincil eylem, altta kayan logo şeridi. `ToneText fade`, `LiquidGlassLink`, `Marquee`, `Wallpaper`." } } },
  play: h1Once,
};

export const FloatingCards: Story = {
  name: "Süzülen Kartlar",
  render: () => (
    <Scene copy={FLOAT_CARDS_COPY}>
      <FloatCardsHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Başlığın çevresinde dönmüş, kenara taşan ürün parçaları. Kartlar gerçek bileşenlerle çizildi: `Stat`, `Sparkline`, `Badge`. `FloatCards`, `Announcement`; telefonda kartlar gizlenir." } } },
  play: h1Once,
};

export const FocusStackScene: Story = {
  name: "Odak Yığını",
  render: () => (
    <Scene copy={FOCUS_STACK_COPY}>
      <FocusStackHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Solda başlık ve eylemler, sağda ortadaki öğenin öne çıktığı dikey yığın. `FocusStack` ok tuşlarıyla gezilir, hover ve odak döngüyü durdurur; zemin sayfa rengi ve tek yumuşak ışık." } } },
  play: async (ctx) => {
    await h1Once(ctx);
    await expect(within(ctx.canvasElement).getByRole("region", { name: "Hazır Ajanlar" })).toBeInTheDocument();
  },
};

export const CornerLabelScene: Story = {
  name: "Köşe Etiketi",
  render: () => (
    <Scene copy={CORNER_LABEL_COPY}>
      <CornerLabelHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Tam ekran koyu sahne, altta solda köşe ayraçlı mono etiket ve dev başlık. `CornerLabel`, `ToneText`, `DockingNav`, `Wallpaper`." } } },
  play: h1Once,
};

export const Horizon: Story = {
  name: "Ufuk",
  render: () => (
    <Scene copy={HORIZON_COPY}>
      <HorizonHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Ortada logolu menü, ürün penceresi arkada kısmen görünür, önüne manzara biner ve sayfa zeminine solar. `HorizonScene`, `AppWindow`, `Wallpaper`." } } },
  play: h1Once,
};

export const BeigeFinance: Story = {
  name: "Bej Finans",
  render: () => (
    <Scene copy={BEIGE_FINANCE_COPY}>
      <BeigeFinanceHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Köşelerde renk lekeleri, hap menü, iki tonlu başlık, pano penceresi, logo şeridi ve sayı şeridi. `MeshGradient`, `ToneText.Soft`, `AppWindow`, `StatStrip`; sayılar \"ÖRNEK\" künyeli." } } },
  play: h1Once,
};

export const Exhibit: Story = {
  name: "Sergi",
  render: () => (
    <Scene copy={EXHIBIT_COPY}>
      <ExhibitHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Sola yaslı dev başlık, ilk kelimede kalem şeridi ve ikon, soluk devam; solda tanım ve iki eylem, sağda mono sayılar; altta kareli kağıt paspartusunda alttan kırpılan plan penceresi, iki yanda kesik kılavuzlar. `HeadMark`, `ArtMat grid`, `AppWindow`." } } },
  play: h1Once,
};

export const Strata: Story = {
  name: "Boya Katmanı",
  render: () => (
    <Scene copy={STRATA_COPY}>
      <StrataHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Ortalı serif başlık, içinde ikon karesi ve italik vurgu; boya katmanlı, yırtık kenarlı zeminde grafik penceresi; altında ödeme yöntemi satırı. `HeadMark tile`, `ArtMat strata earth`, `StackedBarChart`, `BarList`." } } },
  play: h1Once,
};

export const Band: Story = {
  name: "Daralan Bant",
  render: () => (
    <Scene copy={BAND_COPY}>
      <BandHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Solda iki satırlı sakin başlık, sağda e-posta + buton tek satırda; altında boya katmanlı bant, kaydırınca kenarlara taşan halinden karta daralır, üstünde üç ürün kartı (ortadaki öne çıkar). `ArtMat scrollInset`, `Stat`, `Badge`, `Eyebrow`." } } },
  play: h1Once,
};
