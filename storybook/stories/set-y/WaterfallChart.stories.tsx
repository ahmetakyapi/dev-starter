import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { Frame } from "../_lib/Frame";

const meta = {
  title: "Grafikler/Şelale Grafik (Waterfall)",
  id: "waterfall-chart",
  component: WaterfallChart,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Bir tutarın başından sonuna nasıl geldiği: her adım bir öncekinin bittiği yerden başlar. Geniş yerde kesikli çizgiyle bağlı sütunlar, dar yerde kartın bütün genişliğini kullanan satırlar; uzun adlar ikisinde de döndürülmez. Bitiş hesaplanır, ayrıca verilmez. Eksen sıfırdan başlar; `from` ile kırpılırsa altında yazar. Artış ve düşüş renkten başka işaret ve sözle de söylenir. Boşluk turu, 24 Aralık 2026.",
      },
    },
  },
  args: {
    title: "Aylık Gelir Köprüsü",
    start: { label: "Kasım", value: 412 },
    steps: [
      { label: "Yeni Müşteri", value: 64, note: "14 yeni kafe" },
      { label: "Plan Yükseltme", value: 38 },
      { label: "Plan Düşürme", value: -21 },
      { label: "Ayrılan", value: -40, note: "3 kafe" },
    ],
    endLabel: "Aralık",
  },
  render: (args) => (
    <Frame width="lg">
      <div className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <WaterfallChart {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof WaterfallChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const rows = within(within(canvasElement).getByRole("list", { name: "Aylık Gelir Köprüsü" })).getAllByRole("listitem");
    await expect(rows).toHaveLength(6);
    await expect(rows[1]).toHaveTextContent("artış");
    // 412 + 64 + 38 − 21 − 40
    await expect(rows[5]).toHaveTextContent("453");
  },
};

export const Narrow: Story = {
  name: "Dar Yerde Satır",
  render: (args) => (
    <Frame width="sm">
      <div className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <WaterfallChart {...args} />
      </div>
    </Frame>
  ),
};

export const CostBridge: Story = {
  name: "Gider, Kırpılmış Eksen",
  args: {
    title: "Kargo Gideri Köprüsü",
    from: 300,
    positiveIsGood: false,
    steps: [
      { label: "Yakıt Farkı", value: 24 },
      { label: "Toplu Gönderim", value: -9 },
      { label: "Ambalaj", value: 0, note: "Değişmedi" },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Çubuklar 300 değerinden başlar.")).toBeVisible();
  },
};
