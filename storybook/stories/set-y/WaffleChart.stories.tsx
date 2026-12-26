import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { shareOut, WaffleChart } from "@/components/ui/waffle-chart";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Grafikler/Yüz Kare Grafiği (Waffle)",
  id: "waffle-chart",
  component: WaffleChart,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Her kare yüzde bir: 2-6 parçalı tek bütün için, payı sayılarak görülür. Kareler en büyük kalan yöntemiyle dağıtılır, toplam hep 100. Lejant denetimdir: üzerine gelince ya da odaklanınca o parçanın kareleri öne çıkar, basınca kalır, Escape bırakır.",
      },
    },
  },
  args: {
    title: "Sipariş Kaynağı",
    items: [
      { label: "Site", value: 640 },
      { label: "Toptan", value: 214 },
      { label: "Pazaryeri", value: 142 },
      { label: "Telefon", value: 3 },
    ],
  },
  render: (args) => (
    <Frame>
      <div className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <WaffleChart {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof WaffleChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img")).toHaveAccessibleName("Sipariş Kaynağı: Site %64,1, Toptan %21,4, Pazaryeri %14,2, Telefon %1'den az");
    // Eşit üçlü ayrı ayrı yuvarlansa 99 kare çıkardı.
    await expect(shareOut([1, 1, 1])).toEqual([34, 33, 33]);
    const site = canvas.getByRole("button", { name: /Site/ });
    await userEvent.click(site);
    await expect(site).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{Escape}");
    await expect(site).toHaveAttribute("aria-pressed", "false");
  }),
};

export const WithNotes: Story = {
  name: "Notlu Lejant",
  args: {
    title: "Her 100 Siparişin Sonucu",
    items: [
      { label: "Teslim Edildi", value: 86, note: "860 sipariş" },
      { label: "Yolda", value: 9, note: "90 sipariş" },
      { label: "İade", value: 5, note: "50 sipariş" },
    ],
  },
};

export const Empty: Story = {
  name: "Veri Yok",
  args: { items: [{ label: "Site", value: 0 }, { label: "Toptan", value: 0 }] },
};
