import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { ProductPage } from "./_product-page";

const meta = {
  title: "Ekranlar/Tek Ürün Satış Sayfası",
  id: "sample-product-page",
  component: ProductPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "720px" },
      description: {
        component:
          "Tek fiziksel ürün satan tanıtım sayfası: ışığı kısılıp açılan oda görseliyle galeri, satın alma kutusu (telefonda alt çubuk), kutu içeriği, özellik tablosu, önceki modelle karşılaştırma, sorular. “Satın Al” ödeme örneğini açar. Kurgusal marka, örnek veriler.\n\nBileşenler: `segmented-control`, `number-field`, `money`, `trust-line`, `wallpaper`, `pattern-bg`, `art-mat`, `key-value-list`, `data-table`, `accordion`, `input`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof ProductPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Satışta" };

export const SoldOut: Story = { name: "Tükendi", args: { initialColor: "yosun", soldOut: ["yosun"] } };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { level: 1, name: "Ada 2 Masa Lambası" });
    await userEvent.click(canvas.getByRole("radio", { name: "Gece" }));
    await expect(canvas.getByRole("img", { name: "Ada 2, Gece rengi: Önden" })).toBeInTheDocument();
    await expect(canvas.getByText(/5 iş günü içinde kargoda/)).toBeInTheDocument();
    await expect(canvas.getAllByText("₺1.690,00").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Ölçüler" }));
    await expect(canvas.getByRole("img", { name: "Ada 2, Gece rengi: Ölçüler" })).toBeInTheDocument();
    await userEvent.click(canvas.getAllByRole("button", { name: "Satın Al" })[0]);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Ödeme" })).toBeInTheDocument();
    await expect(canvas.getByText("Gece · 1 adet")).toBeInTheDocument();
  },
};
