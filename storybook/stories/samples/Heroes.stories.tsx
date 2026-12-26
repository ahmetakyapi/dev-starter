import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";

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
    ["Reklam Kavramı", "Her biri üç boyutta ve iki farklı girişle gelir."],
    ["Açılış Sayfası", "Kazanan kavramın sayfası aynı hafta yayına girer."],
    ["Haftalık Okuma", "Hangi kare neden tuttu, pazartesi tek sayfada anlatılır."],
  ],
  price: "Ayda ₺85.000'den Başlar",
  priceNote: "İstediğin ay durdurabilirsin. Fiyat örnektir.",
};

const BEIGE_FINANCE_COPY: SceneCopy = {
  title: "Ay Sonunu Beklemeden",
  items: [
    ["Kavanozlar", "Maaş yatınca her kalemin payı kendi kavanozuna ayrılır."],
    ["Fişten Kayıt", "Fişin fotoğrafını çek, tutar doğru kavanozdan düşsün."],
    ["Erken Uyarı", "Bir kavanoz ay sonuna yetmeyecekse önceden haber gelir."],
  ],
  price: "Ayda ₺90",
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
  title: "Siparişten Kapına",
  items: [
    ["Sipariş Üzerine", "Parça, sen rengini seçtikten sonra sırlanır."],
    ["Tek Fırın", "Haftada iki fırın yakılır; sıra numaran sipariş sayfasında durur."],
    ["Kırılmaya Karşı", "Kargoda kırılan parça yeniden yapılır."],
  ],
  price: "Parçalar ₺360'tan Başlar",
  priceNote: "Sarma ve kargo ₺60. Fiyatlar örnektir.",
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
  parameters: { docs: { description: { story: "Akşam göğünde üç tesisin bir günlük yükü ufukta yükselir: fırın vardiyasını sürükle (ya da ok tuşlarıyla kaydır), sözleşme gücünü aşan saatler değişsin. Solan başlık, serif vurgu, dolu birincil ve cam ikincil eylem, altta kayan logo şeridi. `ToneText fade`, `LiquidGlassLink`, `Marquee`." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const shift = within(ctx.canvasElement).getByRole("slider", { name: "Fırın Vardiyasının Saati" });
    await expect(shift).toHaveAttribute("aria-valuetext", expect.stringContaining("aşılıyor"));
    await fireEvent.change(shift, { target: { value: "20" } });
    await expect(shift).toHaveAttribute("aria-valuetext", "Fırın 20.00 ile 00.00 arası. Gün boyu sınırın altında, en yüksek 360 kW.");
  }),
};

export const FloatingCards: Story = {
  name: "Süzülen Kartlar",
  render: () => (
    <Scene copy={FLOAT_CARDS_COPY}>
      <FloatCardsHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Tek bir satışın dört görünümü başlığın çevresinde süzülür: aday, teklif, ay hedefi ve fatura. Aşama seçilince dördü birlikte güncellenir, o aşamanın kartı doğrulur. Aşamalar radyo grubudur, ok tuşlarıyla gezilir. `FloatCards`, `Announcement`, `PatternBackground`." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    canvas.getByRole("radio", { name: "Teklif" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Onay" })).toBeChecked();
    await expect(canvas.getByRole("status")).toHaveTextContent("Ay sonu tahmini ₺1.340.000");
  }),
};

export const FocusStackScene: Story = {
  name: "Odak Yığını",
  render: () => (
    <Scene copy={FOCUS_STACK_COPY}>
      <FocusStackHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Solda başlık ve eylemler, sağda ajanların klasör yığını: öndeki ajan işini küçük bir resimle gösterir. Sürükleme, ok butonları ve ok tuşlarıyla gezilir; kendiliğinden dönmez." } } },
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
  parameters: { docs: { description: { story: "Tam ekran koyu sahne, altta solda köşe ayraçlı mono etiket ve dev başlık; yanında aynı ayın satışını üç ekibin üç ayrı saydığı üç yığın. Tek tanım seçilince yığınlar aynı hizaya iner. Seçim ok tuşlarıyla da gezilir. `CornerLabel`, `ToneText`, `DockingNav`, SVG." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Tahsilat" }));
    await expect(canvas.getByText("Üç ekip de Tahsilat tanımında: Ekim satışı ₺3.200.000.")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Teslimat" })).toBeChecked();
  }),
};

export const Horizon: Story = {
  name: "Ufuk",
  render: () => (
    <Scene copy={HORIZON_COPY}>
      <HorizonHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Reklam stüdyosu: aylık harcama kaydırıldıkça aynı ürünün reklamları ufuktan yükselip çoğalır. Kaydırıcı ok tuşlarıyla da gezilir; sayılar yazıyla söylenir. Reklamlar SVG ile çizildi." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    const spend = canvas.getByRole("slider", { name: "Aylık Reklam Harcaması" });
    // user-event has no arrow keys for a native range; the browser handles them.
    fireEvent.change(spend, { target: { value: "4" } });
    await expect(canvas.getByRole("status")).toHaveTextContent("20 kavram");
    await expect(within(canvas.getByRole("list", { name: /20 Reklam Kavramı/ })).getAllByRole("listitem")).toHaveLength(20);
  }),
};

export const BeigeFinance: Story = {
  name: "Bej Finans",
  render: () => (
    <Scene copy={BEIGE_FINANCE_COPY}>
      <BeigeFinanceHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Sıcak kâğıt zeminde bir aylık bütçe: gün şeridi sürüklendikçe fişler basılır, dört kavanoz boşalır, elde kalan yazılır. Fare, dokunma ve ok tuşlarıyla." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    await fireEvent.change(canvas.getByRole("slider", { name: "Ayın Günü" }), { target: { value: "30" } });
    await expect(canvas.getByRole("slider", { name: "Ayın Günü" })).toHaveAttribute("aria-valuetext", "Ayın 30. günü, kavanozlarda 6.260 lira");
  }),
};

export const Exhibit: Story = {
  name: "Sergi",
  render: () => (
    <Scene copy={EXHIBIT_COPY}>
      <ExhibitHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Başlığın yanında tek çizim: kaydırıcı, butonlar ya da sürükleme ile aynı evin planı kesite, kesit üç boyutlu modele döner. Geometri kodda izdüşürülür. `HeadMark`, SVG." } } },
  play: h1Once,
};

export const Strata: Story = {
  name: "Boya Katmanı",
  render: () => (
    <Scene copy={STRATA_COPY}>
      <StrataHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Seramik atölyesinin vitrini: sır rengi seçilince parça, elle boyanmış yırtık kâğıt çerçeve ve yanındaki ödeme fişi birlikte değişir. Radyo grupları ok tuşlarıyla gezilir." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Bal" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Vazo" }));
    await expect(canvas.getByRole("heading", { name: "Bal Vazo" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "₺740 Öde" }));
    await expect(canvas.getByRole("button", { name: "Siparişin Alındı" })).toBeInTheDocument();
  }),
};

export const Band: Story = {
  name: "Daralan Bant",
  render: () => (
    <Scene copy={BAND_COPY}>
      <BandHero />
    </Scene>
  ),
  parameters: { docs: { description: { story: "Boğazı geçen para: tutarı seç, vapuru gönder, iki kıyının bakiyesi güncellensin. Bant kenardan kenara başlar, kaydırınca karta daralır; hareketi azaltınca kart ve varış anında görünür." } } },
  play: testOnly(async (ctx) => {
    await h1Once(ctx);
    const canvas = within(ctx.canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "₺50.000" }));
    await userEvent.click(canvas.getByRole("button", { name: "Karşıya Gönder" }));
    await waitFor(() => expect(canvas.getByText("2.240 €")).toBeInTheDocument(), { timeout: 8000 });
  }),
};
