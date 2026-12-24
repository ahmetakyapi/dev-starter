import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { BudgetBars } from "@/components/ui/budget-bars";
import { Frame } from "../_lib/Frame";

const meta = {
  title: "Grafikler/Bütçe Çubukları",
  id: "budget-bars",
  component: BudgetBars,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Harcanan ile ayrılan, ekip ekip. Bütün bütçeler tek dikey çizgide buluşur, çizgiyi geçen aşmıştır. Tutar yazıyla söylenir, aşan bölüm kırmızı ve çizgili. En çok aşan üstte; toplam kalemlerden hesaplanır. Boşluk turu, 24 Aralık 2026.",
      },
    },
  },
  args: {
    title: "Aralık Bütçesi",
    items: [
      { label: "Yazılım", spent: 61200, budget: 64000 },
      { label: "Reklam", spent: 48700, budget: 40000, note: "Kış kampanyası" },
      { label: "Kargo", spent: 27400, budget: 36000 },
      { label: "Ofis", spent: 12000, budget: 12000 },
    ],
  },
  render: (args) => (
    <Frame>
      <div className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <BudgetBars {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof BudgetBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const rows = within(canvasElement).getAllByRole("listitem");
    await expect(rows).toHaveLength(5);
    // Toplam kalemlerden: 149.300 / 152.000
    await expect(rows[0]).toHaveTextContent("₺2.700 kaldı");
    await expect(rows[1]).toHaveTextContent("Reklam");
    await expect(rows[1]).toHaveTextContent("₺8.700 aştı");
    await expect(within(canvasElement).getByText("Tam bütçede")).toBeVisible();
  },
};

export const Unsorted: Story = {
  name: "Verilen Sırayla, Toplamsız",
  args: { sorted: false, total: false },
};
