import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ApiKeyList, type ApiKey } from "@/components/ui/api-key-list";
import { Frame } from "../_lib/Frame";
import { sampleKey } from "../_lib/sampleKey";
import { testOnly } from "../_lib/testOnly";

const KEYS: readonly ApiKey[] = [
  { id: "k1", name: "Üretim Sunucusu", prefix: "ornek_canli", lastFour: "7KQ2", env: "live", scopes: ["Sipariş Oku", "Stok Yaz"], lastUsed: "2 dk önce", idleDays: 0, created: "Deniz, 4 Mart 2026", requests: Array.from({ length: 30 }, (_, i) => 900 + ((i * 137) % 420) + i * 14) },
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
          "Uygulamanın verdiği anahtarlar: ad, Canlı / Deneme rozeti, yetki, son kullanım, iptal. Satır açılınca kimin oluşturduğu, 30 günlük istek ve iptal görünür. Liste yalnız son dört haneyi alır; yeni anahtarın tamamı bir kez görünür. 90 gündür kullanılmayan anahtar ikon ve sözle uyarır. İptal yerinde sorulur (`inline-confirm`), satır gidince odak başlığa döner.",
      },
    },
  },
  args: { keys: KEYS, onRevoke: fn(), onCreate: fn(), onFreshDone: fn() },
  render: function Render(args) {
    const [keys, setKeys] = useState(args.keys);
    const [fresh, setFresh] = useState(args.fresh);
    return (
      <Frame width="lg">
        <ApiKeyList
          {...args}
          keys={keys}
          fresh={fresh}
          onRevoke={(id) => {
            args.onRevoke(id);
            setKeys((all) => all.filter((k) => k.id !== id));
          }}
          onCreate={() => {
            args.onCreate?.();
            const n = keys.length + 1;
            const name = `Yeni Anahtar ${n}`;
            setFresh({ name, secret: sampleKey("ornek_canli", `${n}B7C`) });
            setKeys((all) => [{ id: `k${n}-${all.length}`, name, prefix: "ornek_canli", lastFour: `${n}B7C`, env: "live", scopes: ["Sipariş Oku"], created: "Deniz, bugün" }, ...all]);
          }}
          onFreshDone={() => {
            args.onFreshDone?.();
            setFresh(null);
          }}
        />
      </Frame>
    );
  },
} satisfies Meta<typeof ApiKeyList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("96 gündür kullanılmadı")).toBeVisible();
    // İptal kapalı satırda durmaz; satır açılınca çıkar.
    await expect(canvas.queryByRole("button", { name: /İptal Et/ })).toBeNull();
    const row = canvas.getByRole("button", { name: "Eski Rapor Aracı" });
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("button", { name: "İptal Et: Eski Rapor Aracı" }));
    await new Promise((r) => setTimeout(r, 300));
    await userEvent.click(canvas.getByRole("button", { name: "İptal Et" }));
    await waitFor(() => expect(canvas.queryByText("Eski Rapor Aracı")).toBeNull());
    await expect(args.onRevoke).toHaveBeenCalledWith("k2");
    // Satır gitti: odak boşa düşmedi.
    await waitFor(() => expect(canvas.getByRole("heading", { name: "API Anahtarları" })).toHaveFocus());
  }),
};

export const Open: Story = {
  name: "Açık Satır",
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Üretim Sunucusu" }));
    await expect(within(canvasElement).getByText("Son 30 Günde İstek")).toBeVisible();
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Anahtar Oluştur" }));
    await expect(within(canvasElement).getByText(/Anahtarı Hazır/)).toBeVisible();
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
