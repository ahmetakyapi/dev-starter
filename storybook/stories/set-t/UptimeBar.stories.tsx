import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { UptimeBar, type UptimeDay } from "@/components/ui/uptime-bar";
import { testOnly } from "../_lib/testOnly";

/* Uydurma veri: 90 gün, 5 Aralık 2026'da biter. */
function gunler(olaylar: Record<number, Partial<UptimeDay>>, adet = 90): UptimeDay[] {
  const son = Date.UTC(2026, 11, 5);
  return Array.from({ length: adet }, (_, i) => {
    const geri = adet - 1 - i;
    return { date: new Date(son - geri * 86_400_000).toISOString().slice(0, 10), status: "up" as const, ...olaylar[geri] };
  });
}

const ODEME = gunler({
  61: { status: "down", downtimeMin: 14, note: "Banka Bağlantısı Koptu" },
  33: { status: "maintenance", downtimeMin: 45, note: "Veritabanı Geçişi" },
  7: { status: "down", downtimeMin: 6 },
});
const BILDIRIM = gunler({ 20: { status: "down", downtimeMin: 132, note: "Kuyruk Tıkandı" }, 19: { status: "down", downtimeMin: 38 } });
const RAPOR = gunler({ ...Object.fromEntries(Array.from({ length: 24 }, (_, i) => [89 - i, { status: "none" as const }])), 12: { status: "maintenance", downtimeMin: 30 } });

const meta = {
  title: "Bileşenler/Veri ve Listeler/Çalışma Süresi (Uptime)",
  id: "uptime-bar",
  component: UptimeBar,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Durum sayfası şeridi: gün başına ince yuvarlak çubuk; çalışan gün orta boy düz, kesinti tam boy, bakım çizgili, veri olmayan gün kısa (renk + boy + desen). Üstte ad ve çalışma yüzdesi (aşağı yuvarlanır); fare ya da ok tuşlarıyla günün tarihi, durumu ve kesinti süresi. Şerit tek odak durağı. Örnek veri uydurmadır.",
      },
    },
  },
  args: { name: "Ödeme API", days: ODEME, legend: true },
  render: (args) => (
    <div className="mx-auto w-full max-w-2xl rounded-xl bg-surface p-5">
      <UptimeBar {...args} />
    </div>
  ),
} satisfies Meta<typeof UptimeBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 20 dk kesinti / (90 × 1440): bakım sayılmaz; aşağı yuvarlanır.
    await expect(canvasElement.querySelector("[data-uptime]")).toHaveTextContent(/^%99,98 Çalışma$/);
    await expect(canvasElement.querySelectorAll('[data-status="down"]')).toHaveLength(2);
    await expect(within(canvas.getByRole("list", { name: "Ödeme API: kesinti ve bakım günleri" })).getAllByRole("listitem")).toHaveLength(3);

    const strip = canvas.getByRole("group", { name: /Ödeme API, son 90 gün.*2 kesinti günü/ });
    strip.focus();
    await userEvent.keyboard("{End}");
    const live = canvasElement.querySelector("[aria-live]")!;
    await expect(live).toHaveTextContent("5 Aralık 2026 Cumartesi: Çalışıyor");
    for (let i = 0; i < 7; i++) await userEvent.keyboard("{ArrowLeft}");
    await expect(live).toHaveTextContent("28 Kasım 2026 Cumartesi: Kesinti, 6 dk kesinti");
    await expect(canvasElement.querySelector("[data-tip]")).toHaveTextContent("Kesinti");
    await userEvent.keyboard("{Escape}");
    await expect(canvasElement.querySelector("[data-tip]")).toBeNull();
  }),
};

export const StatusPage: Story = {
  name: "Durum Sayfası",
  render: () => (
    <div className="mx-auto grid w-full max-w-2xl gap-6 rounded-xl bg-surface p-5">
      <UptimeBar name="Ödeme API" days={ODEME} />
      <UptimeBar name="Bildirim Servisi" days={BILDIRIM} />
      <UptimeBar name="Raporlama" days={RAPOR} legend />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("group")).toHaveLength(3);
    // 170 dk / (90 × 1440)
    await expect(canvasElement.querySelectorAll("[data-uptime]")[1]).toHaveTextContent(/^%99,86 Çalışma$/);
    // İlk 24 gün veri yok: payda 66 gün, bakım kesinti sayılmaz.
    await expect(canvasElement.querySelectorAll('[data-status="none"]')).toHaveLength(24);
    await expect(canvas.getByRole("group", { name: /Raporlama, son 90 gün.*kesinti yok/ })).toBeInTheDocument();
  },
};
