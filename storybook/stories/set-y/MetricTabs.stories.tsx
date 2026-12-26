import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AreaChart } from "@/components/ui/area-chart";
import { MetricTabs } from "@/components/ui/metric-tabs";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Grafikler/Gösterge Sekmeleri",
  id: "metric-tabs",
  component: MetricTabs,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Üstte 2-4 büyük sayı, altta basılanın grafiği. Telefonda 2 × 2 durur, kaydırma yok. Gerçek sekme düzeni: ← → ile gezilir, seçim odağı izler. `higherIsBetter: false` iade gibi göstergelerde rengi çevirir.",
      },
    },
  },
  args: {
    label: "Mağaza Özeti",
    onValueChange: fn(),
    items: [
      { id: "ciro", label: "Ciro", value: "₺351 bin", change: 12.4, trend: [42, 45, 44, 51, 49, 58, 62] },
      { id: "siparis", label: "Sipariş", value: "842", change: 6.1, trend: [110, 116, 108, 121, 119, 131, 137] },
      { id: "sepet", label: "Ortalama Sepet", value: "₺417", change: 0, trend: [418, 415, 420, 416, 419, 417, 417] },
      { id: "iade", label: "İade", value: "%2,1", change: -9.5, higherIsBetter: false, trend: [2.6, 2.5, 2.3, 2.4, 2.2, 2.1, 2.1] },
    ],
    children: () => null,
  },
  render: (args) => (
    <Frame width="xl">
      <MetricTabs {...args}>
        {(id) => {
          const item = args.items.find((x) => x.id === id);
          return <AreaChart key={id} title={item?.label ?? ""} labels={["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]} series={[{ label: item?.label ?? "", values: item?.trend ?? [], series: 2 }]} />;
        }}
      </MetricTabs>
    </Frame>
  ),
} satisfies Meta<typeof MetricTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const [first] = canvas.getAllByRole("tab");
    await expect(first).toHaveAttribute("aria-selected", "true");
    await userEvent.click(first);
    await userEvent.keyboard("{ArrowRight}");
    const next = canvas.getByRole("tab", { name: /Sipariş/ });
    await expect(next).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("siparis");
    await expect(canvas.getByRole("tabpanel")).toHaveAccessibleName(/Sipariş/);
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("tab", { name: /İade.*düşüş/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    await expect(first).toHaveFocus();
  }),
};

export const Three: Story = {
  name: "Üç Gösterge",
  args: {
    items: [
      { id: "a", label: "Yeni Üye", value: "214", change: 8, trend: [21, 24, 28, 26, 31, 40, 44] },
      { id: "b", label: "Ayrılan", value: "19", change: 4, higherIsBetter: false, trend: [2, 3, 2, 4, 2, 3, 3] },
      { id: "c", label: "Net Artış", value: "195", trend: [19, 21, 26, 22, 29, 37, 41] },
    ],
  },
};
