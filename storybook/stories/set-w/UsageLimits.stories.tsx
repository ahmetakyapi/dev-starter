import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { ContextMeter } from "@/components/ui/context-meter";
import { UsageLimits } from "@/components/ui/usage-limits";
import { expectLinksLand, Targets } from "../_lib/Targets";

// Sabit "şimdi": sıfırlanma metinleri her koşuda aynı çıksın.
const NOW = new Date("2026-12-15T10:14:00+03:00").getTime();
const HOUR = 3600_000;

const meta = {
  title: "Bileşenler/Yapay Zeka/Kullanım Limitleri",
  id: "usage-limits",
  component: UsageLimits,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Planın kayan pencereli kotaları: 5 saatlik, haftalık. Her satırda yüzde, ince çubuk ve sıfırlanma zamanı (24 saatten yakınsa “2 sa 46 dk sonra”, uzaksa gün ve saat). %80'de uyarı, %100'de tehlike tonu; renk tek işaret değil, ikon ve metin de gelir. Üst yuva bağlam ölçeri için. Sunucu bileşeni. Ajan Panosu turu, 15 Aralık 2026.",
      },
    },
  },
  args: {
    plan: "Pro",
    now: NOW,
    windows: [
      { label: "5 Saatlik Limit", used: 0.38, resetsAt: NOW + 2 * HOUR + 46 * 60_000 },
      { label: "Haftalık · Bütün Modeller", used: 0.03, resetsAt: NOW + 7 * 24 * HOUR - 5 * HOUR },
      { label: "Haftalık · Pro Modeller", used: 0.05, resetsAt: NOW + 7 * 24 * HOUR - 5 * HOUR },
    ],
  },
} satisfies Meta<typeof UsageLimits>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("meter", { name: "5 Saatlik Limit" });
    await expect(bar).toHaveAttribute("aria-valuenow", "38");
    await expect(bar).toHaveAttribute("aria-valuetext", "%38, Sıfırlanma: 2 sa 46 dk sonra");
    await expect(canvas.getAllByRole("meter")).toHaveLength(3);
  },
};

export const NearLimit: Story = {
  name: "Limite Yakın",
  args: {
    href: "#plan",
    windows: [
      { label: "5 Saatlik Limit", used: 0.86, resetsAt: NOW + 40 * 60_000 },
      { label: "Haftalık · Bütün Modeller", used: 1, resetsAt: NOW + 3 * 24 * HOUR },
    ],
  },
  render: (args) => (
    <>
      <UsageLimits {...args} />
      <Targets
        className="mx-0 max-w-md px-0 sm:grid-cols-1"
        items={[["plan", "Pro Planı", "Aylık ₺699. Bir üst plan 5 saatlik limiti beş katına çıkarır; geçiş anında uygulanır."]]}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Limite Yaklaşıldı")).toBeVisible();
    await expect(canvas.getByText("Limit Doldu")).toBeVisible();
    await expect(canvas.getByRole("meter", { name: "5 Saatlik Limit" })).toHaveAttribute("aria-valuetext", "%86, Limite Yaklaşıldı, Sıfırlanma: 40 dk sonra");
    await expect(canvas.getByRole("link", { name: /Planı Gör/ })).toHaveAttribute("href", "#plan");
    await expectLinksLand(canvasElement);
  },
};

export const WithContext: Story = {
  name: "Bağlam Ölçeriyle",
  render: (args) => (
    <UsageLimits {...args}>
      <ContextMeter
        max={1_000_000}
        parts={[
          { label: "Sistem", tokens: 24000 },
          { label: "Mesajlar", tokens: 512000 },
          { label: "Araç Sonuçları", tokens: 284000 },
        ]}
      />
    </UsageLimits>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter", { name: "Bağlam Penceresi" })).toBeVisible();
  },
};
