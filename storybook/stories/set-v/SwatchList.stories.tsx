import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { PalettePoster, SwatchList } from "@/components/ui/swatch-list";
import { testOnly } from "../_lib/testOnly";

/* Pano iframe'de çoğu zaman izinsiz: hikayeler sonucu bilinen bir taklitle sınar. */
function mockClipboard(ok: boolean) {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: () => (ok ? Promise.resolve() : Promise.reject(new Error("İzin yok"))) },
  });
  return () => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  };
}

// Palet verisi: renk burada gösterilen içerik, arayüz rengi değil.
const SUNSET = [
  { value: "#ffd3b6", name: "Şeftali" },
  { value: "#ff8a65", name: "Mercan" },
  { value: "#c8553d", name: "Kiremit" },
  { value: "#5e2b4f", name: "Erik" },
];

const LAGOON = [
  { value: "#c8f5e1", name: "Nane" },
  { value: "#3fb8a6", name: "Su" },
  { value: "#14657a", name: "Derin Su" },
  { value: "#0d2545", name: "Gece" },
];

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Renk Hapları",
  id: "swatch-list",
  component: SwatchList,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Paletin renkleri cam haplar halinde: solda rengin dairesi, sağda kodu. Hap o anki metin renginin yarı saydam karışımı ve bulanık arkalı, degrade afişte de okunur. Tıklayınca ya da Enter ile kod panoya gider, hap kısa süre “Kopyalandı” der; sonuç görünmez canlı bölgede de okunur. Renk burada VERİ (`color-picker` gibi): hex yalnız prop olarak gelir. `PalettePoster` listeyi 3/4 oranlı palet afişine yerleştirir; telefonda haplar başlığın altına iner.",
      },
    },
  },
  beforeEach: () => mockClipboard(true),
  args: { colors: SUNSET, label: "Gün Batımı Paleti", orientation: "horizontal" },
} satisfies Meta<typeof SwatchList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Yan Yana",
  render: (args) => (
    <div className="text-strong">
      <SwatchList {...args} />
    </div>
  ),
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Gün Batımı Paleti" });
    await expect(within(list).getAllByRole("button")).toHaveLength(4);
    await userEvent.click(canvas.getByRole("button", { name: "Kodu kopyala: Mercan #FF8A65" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("#FF8A65 Kopyalandı");
  }),
};

export const Denied: Story = {
  tags: ["!autodocs"],
  name: "Pano İzni Yok",
  beforeEach: () => mockClipboard(false),
  render: (args) => (
    <div className="text-strong">
      <SwatchList {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Kodu kopyala: Kiremit #C8553D" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("status")).toHaveTextContent("#C8553D Kopyalanamadı");
  },
};

export const Poster: Story = {
  name: "Palet Afişi",
  parameters: { layout: "padded" },
  render: () => (
    <div className="grid max-w-4xl gap-4 sm:grid-cols-2">
      <PalettePoster
        background="bg-sheen-ember"
        ink="light"
        eyebrow="Palet 04 · Sıcak"
        title={
          <>
            Gün Batımı
            <br />
            Kıyısı
          </>
        }
        colors={SUNSET}
        label="Gün Batımı Kodları"
      />
      <PalettePoster
        background="bg-sheen-mint"
        ink="dark"
        eyebrow="Palet 07 · Serin"
        title={
          <>
            Sakin
            <br />
            Lagün
          </>
        }
        colors={LAGOON}
        label="Lagün Kodları"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3, name: /Gün Batımı/ })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 3, name: /Sakin/ })).toHaveClass("text-horizon-dark");
    await userEvent.click(canvas.getByRole("button", { name: "Kodu kopyala: Nane #C8F5E1" }));
    const lagoon = canvas.getByRole("list", { name: "Lagün Kodları" }).parentElement!;
    await expect(within(lagoon).getByRole("status")).toHaveTextContent("#C8F5E1 Kopyalandı");
  },
};

export const Strip: Story = {
  name: "Afiş Şeridi",
  parameters: { layout: "centered" },
  render: () => (
    <div className="grid h-72 w-[min(100vw-2rem,27rem)] content-between gap-6 rounded-2xl bg-sheen-ember p-6 text-horizon-light">
      <div className="grid gap-1 text-horizon-dark [&_h3]:text-horizon-dark">
        <p className="text-small font-medium">Palet 04 · Sıcak</p>
        <h3 className="font-display text-title font-semibold tracking-tight">Gün Batımı Kıyısı</h3>
        <p className="text-base">Koda dokun, panoya gitsin.</p>
      </div>
      <SwatchList colors={SUNSET} label="Gün Batımı Şeridi" orientation="horizontal" />
    </div>
  ),
};
