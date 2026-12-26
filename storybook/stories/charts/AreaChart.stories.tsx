import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { AreaChart } from "@/components/ui/area-chart";
import { ChartCard, ChartLegend } from "@/components/ui/chart-card";
import { Gallery } from "../_lib/Frame";
import { Donem, GrafikHucre, Sahne } from "./_stage";
import { AYLAR, BILET_ACILAN, BILET_COZULEN, CIRO_BU_YIL, CIRO_GECEN_YIL, KAYIT_BU_YIL, KAYIT_GECEN_YIL, SON_14_GUN, sayi, toplam, yuzdeDegisim } from "./_data";
import { testOnly } from "../_lib/testOnly";

type Args = ComponentProps<typeof AreaChart> & { noktaSayisi: number; seriSayisi: 1 | 2; donem: string };

const meta = {
  title: "Grafikler/Alan Grafiği",
  id: "area-chart",
  component: AreaChart,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Sıralı bir eksende bir ya da iki seri; \"bu yıl / geçen yıl\" gibi iki dönemi üst üste koymak için. Eğri monoton kübik: noktalar arasında aşmaz, sıfırın altına sarkmaz. Fareyle, parmakla ya da odaklanıp ← → Home End ile gezilir; ekrana girince soldan çizilir, hareket azaltmada son hal anında gelir.",
      },
    },
  },
  args: {
    title: "Aylık Yeni Kayıt",
    labels: AYLAR,
    unit: "kayıt",
    height: "h-52",
    series: [
      { label: "Bu Yıl", values: KAYIT_BU_YIL, series: 1 },
      { label: "Geçen Yıl", values: KAYIT_GECEN_YIL, series: 2 },
    ],
    noktaSayisi: 12,
    seriSayisi: 2,
    donem: "yil",
  },
  argTypes: {
    labels: { control: "object" },
    series: { control: "object" },
    valueFormat: { control: "object" },
    height: { control: "select", options: ["h-40", "h-52", "h-64", "h-80"] },
    noktaSayisi: { control: { type: "range", min: 2, max: 14, step: 1 }, description: "Gösterilen nokta sayısı" },
    donem: { table: { disable: true } },
    seriSayisi: { control: "inline-radio", options: [1, 2], description: "Bir ya da iki seri" },
  },
  render: ({ noktaSayisi, seriSayisi, donem, labels, series, ...args }) => {
    const n = Math.min(noktaSayisi, labels.length);
    const shown = series.slice(0, seriSayisi).map((s) => ({ ...s, values: s.values.slice(0, n) }));
    const sums = shown.map((s) => toplam(s.values.map((v) => v ?? 0)));
    return (
      <Sahne width="lg">
        <ChartCard
          id="alan-kart"
          label={args.title}
          value={sayi(sums[0] ?? 0)}
          change={sums[1] !== undefined ? yuzdeDegisim(sums[0], sums[1]) : null}
          changeLabel="geçen yıla göre"
          action={<Donem defaultValue={donem} />}
          footer={
            <ChartLegend
              className="px-1 pb-1"
              items={shown.map((s, i) => ({ label: s.label, value: sums[i], series: s.series ?? 1, unit: args.unit }))}
            />
          }
        >
          <AreaChart {...args} labels={labels.slice(0, n)} series={shown} />
        </ChartCard>
      </Sahne>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plot = canvas.getByRole("group", { name: /ok tuşlarıyla/ });
    await userEvent.click(plot);
    plot.focus();
    await userEvent.keyboard("{End}");
    // Son nokta canlı bölgede okunur
    await expect(canvasElement.querySelector("[aria-live]")).toHaveTextContent("Ara: Bu Yıl 6.270 kayıt");
    await userEvent.keyboard("{Home}");
    await expect(canvasElement.querySelector("[aria-live]")).toHaveTextContent("Oca: Bu Yıl 2.840 kayıt");
  }),
};

/** En çok ve en az kayıt alınan ay: bant verinin kendisinden hesaplanır, elle yazılmaz. */
const KAYIT: readonly number[] = KAYIT_BU_YIL;
const ZIRVE = KAYIT.indexOf(Math.max(...KAYIT));
const DIP = KAYIT.indexOf(Math.min(...KAYIT));

export const PeriodBands: Story = {
  name: "Dönem Bantları",
  args: {
    bands: [
      { from: ZIRVE, label: "En İyi Ay", tone: "success" },
      { from: DIP, label: "En Zayıf Ay", tone: "danger" },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Adı olan dönemler kalıcı işaretli: tam boy sütun (tonun yıkanmışı), üstte bandın adı ve ilk serinin değeri, altta ikinci serinin değeri; eksen etiketi aynı tonda. Aralık birden çok noktaysa değer toplamdır. Ekran okuyucu bantları tablonun altındaki cümlede, klavyeyle banda girince canlı bölgede duyar.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plot = canvas.getByRole("group", { name: /ok tuşlarıyla/ });
    plot.focus();
    await userEvent.keyboard("{Home}");
    for (let i = 0; i < ZIRVE; i++) await userEvent.keyboard("{ArrowRight}");
    await expect(canvasElement.querySelector("[aria-live]")).toHaveTextContent("(En İyi Ay)");
  },
};

export const SingleSeries: Story = {
  name: "Tek Seri",
  args: { seriSayisi: 1 },
};

export const Currency: Story = {
  name: "Para Birimi (Aylık Ciro)",
  args: {
    title: "Aylık Ciro",
    unit: undefined,
    valueFormat: { style: "currency", currency: "TRY", maximumFractionDigits: 0 },
    series: [
      { label: "Bu Yıl", values: CIRO_BU_YIL.map((v) => v * 1000), series: 3 },
      { label: "Geçen Yıl", values: CIRO_GECEN_YIL.map((v) => v * 1000), series: 4 },
    ],
  },
};

export const DailyTickets: Story = {
  name: "On Dört Gün, Seyreltilmiş Etiket",
  args: {
    title: "Açılan ve Çözülen Bilet",
    labels: SON_14_GUN,
    unit: "bilet",
    donem: "14g",
    noktaSayisi: 14,
    series: [
      { label: "Çözülen", values: BILET_COZULEN, series: 6 },
      { label: "Açılan", values: BILET_ACILAN, series: 2 },
    ],
  },
};

export const FewData: Story = {
  name: "Az Veri (İki Nokta)",
  args: { noktaSayisi: 2 },
};

export const ZeroValues: Story = {
  name: "Sıfıra İnen Değerler",
  args: {
    title: "Kampanya Siparişi",
    unit: "sipariş",
    donem: "7g",
    labels: ["1 Kas", "2 Kas", "3 Kas", "4 Kas", "5 Kas", "6 Kas", "7 Kas", "8 Kas"],
    noktaSayisi: 8,
    series: [
      { label: "Bu Kampanya", values: [0, 0, 42, 318, 506, 122, 8, 0], series: 1 },
      { label: "Önceki Kampanya", values: [0, 12, 96, 240, 188, 64, 0, 0], series: 2 },
    ],
  },
};

export const Empty: Story = {
  name: "Boş (Hepsi Sıfır)",
  args: {
    title: "Kampanya Siparişi",
    unit: "sipariş",
    noktaSayisi: 12,
    seriSayisi: 1,
    series: [{ label: "Bu Yıl", values: AYLAR.map(() => 0), series: 1 }],
  },
};

export const Mobile: Story = {
  name: "Telefon Genişliği",
  globals: { viewport: { value: "mobile2", isRotated: false } },
  parameters: { docs: { story: { inline: false, height: "560px" } } },};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  render: () => (
    <Gallery cols={2}>
      <GrafikHucre label="İki Seri, Sayı">
        <ChartCard id="alan-v1" label="Yeni Kayıt · Bu Yıl" value={sayi(toplam(KAYIT_BU_YIL))} change={yuzdeDegisim(toplam(KAYIT_BU_YIL), toplam(KAYIT_GECEN_YIL))}>
          <AreaChart
            title="Aylık Yeni Kayıt"
            labels={AYLAR}
            unit="kayıt"
            height="h-40"
            series={[
              { label: "Bu Yıl", values: KAYIT_BU_YIL, series: 1 },
              { label: "Geçen Yıl", values: KAYIT_GECEN_YIL, series: 2 },
            ]}
          />
        </ChartCard>
      </GrafikHucre>
      <GrafikHucre label="Tek Seri, Para Birimi">
        <ChartCard id="alan-v2" label="Ciro · Bu Yıl" value={`₺${sayi(toplam(CIRO_BU_YIL) * 1000)}`} change={yuzdeDegisim(toplam(CIRO_BU_YIL), toplam(CIRO_GECEN_YIL))}>
          <AreaChart
            title="Aylık Ciro"
            labels={AYLAR}
            height="h-40"
            valueFormat={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }}
            series={[{ label: "Ciro", values: CIRO_BU_YIL.map((v) => v * 1000), series: 3 }]}
          />
        </ChartCard>
      </GrafikHucre>
      <GrafikHucre label="Günlük, İki Seri">
        <ChartCard id="alan-v3" label="Açılan ve Çözülen Bilet" value={sayi(toplam(BILET_ACILAN))} change={-4.6}>
          <AreaChart
            title="Açılan ve Çözülen Bilet"
            labels={SON_14_GUN}
            unit="bilet"
            height="h-40"
            series={[
              { label: "Çözülen", values: BILET_COZULEN, series: 6 },
              { label: "Açılan", values: BILET_ACILAN, series: 2 },
            ]}
          />
        </ChartCard>
      </GrafikHucre>
      <GrafikHucre label="Boş">
        <ChartCard id="alan-v4" label="Kampanya Siparişi" value="0">
          <AreaChart title="Kampanya Siparişi" labels={AYLAR} unit="sipariş" height="h-40" series={[{ label: "Sipariş", values: AYLAR.map(() => 0), series: 1 }]} />
        </ChartCard>
      </GrafikHucre>
    </Gallery>
  ),
};

const SAATLER = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));

export const Gaps: Story = {
  name: "Ölçülmeyen Aralık",
  parameters: { docs: { description: { story: "Ölçüm gelmeyen noktaya `0` değil `null` ver: çizgi orada kopar, balon ve tablo \"Veri Yok\" yazar. Sıfır, gerçekten ölçülmüş bir değerdir." } } },
  render: () => (
    <ChartCard id="alan-bosluk" label="Saatlik Tüketim" value="21 saat ölçüldü">
      <AreaChart
        title="Saatlik Tüketim"
        labels={SAATLER}
        unit="kWh"
        height="h-40"
        series={[{ label: "Tüketim", values: SAATLER.map((_, i) => (i >= 9 && i <= 11 ? null : 4 + (i % 7))), series: 1 }]}
        bands={[{ from: 9, to: 11, label: "Veri Yok", tone: "danger" }]}
      />
    </ChartCard>
  ),
  play: async ({ canvasElement }) => {
    const cells = [...canvasElement.querySelectorAll("table td")].filter((c) => c.textContent?.includes("Veri Yok"));
    await expect(cells).toHaveLength(3);
    // Kopan çizgi iki parça: iki ayrı "M" komutu.
    const line = [...canvasElement.querySelectorAll('path[fill="none"]')].map((p) => p.getAttribute("d") ?? "").find((d) => d.length > 40) ?? "";
    await expect(line.match(/M/g)).toHaveLength(2);
  },
};

export const LonePoint: Story = {
  name: "Tek Kalan Ölçüm",
  parameters: { docs: { description: { story: "İki yanı boş olan ölçümün çizgisi olmaz (SVG tek noktalı yolu çizmez). Grafik onu nokta olarak basar; veri ekrandan düşmez." } } },
  render: () => (
    <ChartCard id="alan-tek" label="Saatlik Tüketim" value="17 saat ölçüldü">
      <AreaChart
        title="Saatlik Tüketim"
        labels={SAATLER}
        unit="kWh"
        height="h-40"
        series={[{ label: "Tüketim", values: SAATLER.map((_, i) => (i >= 9 && i <= 16 && i !== 13 ? null : 4 + (i % 7))), series: 1 }]}
      />
    </ChartCard>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-lone]")).toHaveLength(1);
  },
};
