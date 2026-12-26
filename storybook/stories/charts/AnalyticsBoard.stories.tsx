import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { AnalyticsBoard } from "./_analytics-board";

const meta = {
  title: "Ekranlar/Analitik Panosu",
  id: "dashboard-analytics",
  component: AnalyticsBoard,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      // An assembly of many components: one tag to copy would not run anywhere.
      canvas: { sourceState: "none" },
      description: {
        component:
          "Bütün grafik bileşenlerinin bir arada kullanımı: üstte dört ölçü, geniş alan grafiği ve yanında gösterge, altta huni, sıralı liste, aktivite ızgarası ve sankey. 12 sütunlu ızgara masaüstünde zikzak genişliklerle dengelenir, telefonda tek sütuna iner. Dönem seçimi (Hafta / Ay / Yıl) bütün kartları birlikte günceller.",
      },
    },
  },
  args: { initialPeriod: "ay" },
  argTypes: {
    initialPeriod: { control: "inline-radio", options: ["hafta", "ay", "yil"], description: "Açılıştaki dönem" },
  },
} satisfies Meta<typeof AnalyticsBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("2 – 31 Ekim 2026")).toBeInTheDocument();
    // Dönem değişince bütün pano birlikte güncellenir
    await userEvent.click(canvas.getByRole("radio", { name: "Yıl" }));
    await expect(canvas.getByText("Kasım 2025 – Ekim 2026")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Ay" }));
    await expect(canvas.getByRole("radio", { name: "Ay" })).toBeChecked();
    // A source filters every card, and "Tümü" brings the shop back.
    await userEvent.click(canvas.getByRole("radio", { name: "E-posta" }));
    await expect(canvas.getByText("Bütün kartlar yalnız E-posta ziyaretlerini gösteriyor.")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Tümü" }));
  }),
};

export const Yearly: Story = {
  name: "Yıllık Görünüm",
  args: { initialPeriod: "yil" },
};
