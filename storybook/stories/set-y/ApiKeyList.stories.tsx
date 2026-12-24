import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ApiKeyList, type ApiKey } from "@/components/ui/api-key-list";
import { Frame } from "../_lib/Frame";
import { sampleKey } from "../_lib/sampleKey";

const KEYS: readonly ApiKey[] = [
  { id: "k1", name: "Üretim Sunucusu", prefix: "ornek_canli", lastFour: "7KQ2", env: "live", scopes: ["Sipariş Oku", "Stok Yaz"], lastUsed: "2 dk önce", idleDays: 0, created: "Deniz, 4 Mart 2026" },
  { id: "k2", name: "Eski Rapor Aracı", prefix: "ornek_deneme", lastFour: "91AB", env: "test", scopes: ["Sipariş Oku"], idleDays: 96, created: "Ayşe, 2 Ocak 2026" },
];

const meta = {
  title: "Bileşenler/Veri ve Listeler/API Anahtarları",
  id: "api-key-list",
  component: ApiKeyList,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Uygulamanın verdiği anahtarlar: ad, Canlı / Deneme rozeti, yetki, son kullanım, iptal. Liste yalnız son dört haneyi alır; yeni anahtarın tamamı bir kez görünür. 90 gündür kullanılmayan anahtar ikon ve sözle uyarır. İptal yerinde sorulur (`inline-confirm`), satır gidince odak başlığa döner. Boşluk turu, 24 Aralık 2026.",
      },
    },
  },
  args: { keys: KEYS, onRevoke: fn(), onCreate: fn(), onFreshDone: fn() },
  render: function Render(args) {
    const [keys, setKeys] = useState(args.keys);
    return (
      <Frame width="lg">
        <ApiKeyList {...args} keys={keys} onRevoke={(id) => { args.onRevoke(id); setKeys((all) => all.filter((k) => k.id !== id)); }} />
      </Frame>
    );
  },
} satisfies Meta<typeof ApiKeyList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("96 gündür kullanılmadı")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "İptal Et: Eski Rapor Aracı" }));
    await new Promise((r) => setTimeout(r, 300));
    await userEvent.click(canvas.getByRole("button", { name: "İptal Et" }));
    await waitFor(() => expect(canvas.queryByText("Eski Rapor Aracı")).toBeNull());
    await expect(args.onRevoke).toHaveBeenCalledWith("k2");
    // Satır gitti: odak boşa düşmedi.
    await waitFor(() => expect(canvas.getByRole("heading", { name: "API Anahtarları" })).toHaveFocus());
  },
};

export const Fresh: Story = {
  name: "Yeni Anahtar",
  args: { fresh: { name: "Depo Tableti", secret: sampleKey("ornek_canli", "9F3D") } },
};

export const Empty: Story = {
  name: "Boş",
  args: { keys: [] },
};
