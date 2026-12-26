import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { PlanComparison } from "./_plan-compare";

const meta = {
  title: "Ekranlar/Plan Karşılaştırma",
  id: "sample-plan-compare",
  component: PlanComparison,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <main className="min-h-dvh bg-page text-body">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Gruplu satırlar, yapışkan plan başlığı ve yalnız farklı satırları gösteren anahtar. Telefonda yatay kaydırma yok: etiket kendi satırında, değerler altında.\n\nBileşenler: `Button`, `money`, `switch`." } },
  },
} satisfies Meta<typeof PlanComparison>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const DifferencesOnly: Story = { name: "Yalnız Farklar", args: { defaultOnlyDifferences: true } };

export const ManyLong: Story = {
  name: "Dört Plan ve Uzun Adlar",
  args: {
    plans: [
      { id: "a", name: "Başlangıç", price: 0, unit: "süresiz" },
      { id: "b", name: "Serbest Çalışan", price: 190, unit: "aylık" },
      { id: "c", name: "Büyüyen İşletmeler", price: 1249, unit: "aylık", recommended: true },
      { id: "d", name: "Kurumsal", price: null },
    ],
    groups: [
      {
        title: "Faturalama",
        rows: [
          { label: "Aylık Fatura Sayısı", values: ["25", "200", "1.000", "Sınırsız"] },
          { label: "Birden Fazla Para Biriminde Tahsilat ve Kur Farkı Faturası", values: [false, "Yalnız euro ve dolar", true] },
        ],
      },
    ],
  },
};

export const NoDifference: Story = {
  name: "Fark Yok",
  args: { defaultOnlyDifferences: true, groups: [{ title: "Faturalama", rows: [{ label: "E-Fatura Gönderimi", values: [true, true, true] }] }] },
};

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("rowheader", { name: "E-Fatura Gönderimi" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("switch", { name: "Yalnız Farkları Göster" }));
    await waitFor(() => expect(canvas.queryByRole("rowheader", { name: "E-Fatura Gönderimi" })).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Planı Seç: Büyüme" }));
    await expect(canvas.getByRole("button", { name: "Seçildi: Büyüme" })).toBeInTheDocument();
    // A chosen plan can be taken back.
    const chosen = canvas.getByRole("button", { name: "Seçildi: Büyüme" });
    await userEvent.click(chosen);
    await expect(canvas.getByRole("button", { name: "Planı Seç: Büyüme" })).toBeInTheDocument();
  },
};
