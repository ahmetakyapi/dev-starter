import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { SalesSummary } from "./_sales-summary";

const meta = {
  title: "Ekranlar/Satış Özeti",
  id: "dashboard-sales",
  component: SalesSummary,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      // An assembly of many components: one tag to copy would not run anywhere.
      canvas: { sourceState: "none" },
      description: {
        component:
          "Sunucu tarafı grafiklerin (iz üstünde sütun, halka, aşama çubukları) bir radarla birlikte kullanımı. Kartlar 7 + 5 sütunluk iki sıra; telefonda tek sütun. Bölge seçimi bütün kartları birlikte günceller.",
      },
    },
  },
  args: { initialRegion: "tum" },
  argTypes: {
    initialRegion: { control: "inline-radio", options: ["tum", "marmara", "ege"], description: "Açılıştaki bölge" },
  },
} satisfies Meta<typeof SalesSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const kart = canvas.getByRole("region", { name: "Bu Yıl Kazanılan" });
    await expect(kart).toHaveTextContent("₺58.880");
    await userEvent.click(canvas.getByRole("radio", { name: "Ege" }));
    await expect(kart).toHaveTextContent("₺13.790");
    // The axis follows the region shown, not the national top.
    await expect(kart).toHaveTextContent("₺2,4 bin");
    await userEvent.click(canvas.getByRole("radio", { name: "Tümü" }));
    // A plan keeps only its slice of each month; a month pins the readout.
    await userEvent.click(canvas.getByRole("button", { name: /^Pro Yıllık/ }));
    await userEvent.click(canvas.getByRole("button", { name: /Mart: ₺/ }));
    await expect(kart).toHaveTextContent("Mart: ₺8.150 · Pro Yıllık");
    await userEvent.click(canvas.getByRole("button", { name: /Mart: ₺/ }));
    await userEvent.click(canvas.getByRole("button", { name: /^Pro Yıllık/ }));
  }),
};

export const AegeanRegion: Story = {
  name: "Ege Bölgesi",
  args: { initialRegion: "ege" },
};
