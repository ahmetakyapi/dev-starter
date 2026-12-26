import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { DeliveryLog } from "@/components/ui/delivery-log";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Veri ve Listeler/Teslimat Kaydı",
  id: "delivery-log",
  component: DeliveryLog,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Giden olaylar (webhook, e-posta) ulaştı mı: üstte saatlik trafik, altta son denemeler. Durum kodu ikon ve sözle birlikte; düşen satır yerinde yeniden gönderilir, yine düşerse satır söyler.",
      },
    },
  },
  args: {
    title: "Sipariş Webhook'u",
    target: "api.ornek.example/olaylar",
    hours: Array.from({ length: 24 }, (_, i) => ({ ok: i < 7 ? 1 + (i % 3) : 9 + ((i * 7) % 13), failed: i === 11 ? 2 : i === 22 ? 1 : 0 })),
    deliveries: [
      { id: "d1", status: 200, event: "siparis.olustu", duration: "142 ms", time: "14.31" },
      { id: "d2", status: 500, event: "stok.azaldi", duration: "3,1 sn", time: "14.08" },
      { id: "d3", status: null, event: "siparis.kargoda", duration: "10 sn", time: "13.52" },
    ],
    onRetry: fn(),
  },
  render: function Render(args) {
    const [list, setList] = useState(args.deliveries);
    return (
      <Frame width="lg">
        <DeliveryLog
          {...args}
          deliveries={list}
          onRetry={async (id) => {
            await args.onRetry?.(id);
            setList((all) => all.map((d) => (d.id === id ? { ...d, status: 200, duration: "164 ms", time: "şimdi" } : d)));
          }}
        />
      </Frame>
    );
  },
} satisfies Meta<typeof DeliveryLog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img")).toHaveAccessibleName(/3 tanesi ulaşmadı/);
    await userEvent.click(canvas.getByRole("button", { name: "Yeniden Gönder: stok.azaldi, 14.08" }));
    await expect(args.onRetry).toHaveBeenCalledWith("d2");
    await waitFor(() => expect(canvas.getAllByRole("button")).toHaveLength(1));
  }),
};

export const StillFails: Story = {
  name: "Yine Ulaşmadı",
  args: { onRetry: fn(() => Promise.reject(new Error("ağ"))) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yeniden Gönder: stok.azaldi, 14.08" }));
    await expect(await canvas.findByText("Yine ulaşmadı.")).toBeVisible();
  },
};

export const AllArrived: Story = {
  name: "Hepsi Ulaştı",
  args: {
    hours: Array.from({ length: 24 }, (_, i) => ({ ok: 6 + ((i * 5) % 9), failed: 0 })),
    deliveries: [{ id: "d1", status: 200, event: "siparis.olustu", duration: "142 ms", time: "14.31" }],
  },
};
