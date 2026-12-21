import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarClock, CreditCard, Download } from "lucide-react";
import { useLocalArgs } from "../_lib/useLocalArgs";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";
import { settle } from "./_settle";
import { Frame } from "../_lib/Frame";

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

const ITEMS: NotificationItem[] = [
  { id: "1", actor: "Elif Yıldız", title: "Elif Yıldız Q3 Raporuna Yorum Yaptı", body: "“Eylül satırındaki artış kampanyadan mı geliyor?”", at: ago(3), read: false },
  { id: "2", actor: "Mert Aksoy", title: "Mert Aksoy Sizi “Bütçe 2027” Panosuna Ekledi", at: ago(42), read: false },
  { id: "3", icon: Download, title: "Dışa Aktarma Hazır", body: "Ekim müşteri listesi (2.418 satır) indirilebilir.", at: ago(130), read: false },
  { id: "4", icon: CreditCard, title: "Kasım Faturası Ödendi", body: "₺1.249,00 · Kurumsal plan", at: ago(60 * 20), read: true },
  { id: "5", actor: "Deniz Kaya", title: "Deniz Kaya “Ürün Yol Haritası” Belgesini Paylaştı", at: ago(60 * 26), read: true },
  { id: "6", icon: CalendarClock, title: "Kayıtlı Kartınızın Süresi 30 Kasım’da Doluyor", at: ago(60 * 24 * 3), read: true },
];

const MANY: NotificationItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `m${i}`,
  actor: ["Elif Yıldız", "Mert Aksoy", "Deniz Kaya"][i % 3],
  title: `${["Elif Yıldız", "Mert Aksoy", "Deniz Kaya"][i % 3]} FTR-2026-${1190 - i} faturasını onayladı`,
  at: ago(15 + i * 90),
  read: false,
}));

const meta = {
  title: "Bileşenler/Menü ve Pencereler/Bildirim Merkezi",
  id: "notification-center",
  component: NotificationCenter,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Üst çubuktaki zil ve açılır liste: kullanıcının yokluğunda olanlar güne göre gruplanır, zaman “3 dk önce” biçiminde. Zilin adı okunmamış sayısını da söyler; rozet 9'dan sonra “9+”. Okundu bilgisi çağıranda (`items` + `onMarkRead`); anlık sonuç için `toast` kullan.",
      },
    },
  },
  argTypes: { items: { control: "object" } },
  args: { items: ITEMS, onMarkRead: fn(), onOpen: fn() },
  render: function Render(args) {
    const [live, updateArgs] = useLocalArgs(args);
    const items = live.items;
    return (
      <Frame width="lg" className="min-h-[36rem]">
        <div className="flex items-center justify-between rounded-xl bg-overlay py-2 pr-2 pl-4 shadow-raised">
          <span className="text-base font-semibold text-strong">Pusula</span>
          <NotificationCenter
            {...live}
            items={items}
            onMarkRead={(ids) => {
              updateArgs({ items: items.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)) });
              args.onMarkRead(ids);
            }}
          />
        </div>
      </Frame>
    );
  },
} satisfies Meta<typeof NotificationCenter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan (Kapalı)" };

export const OpensOnClick: Story = {
  name: "Tıklayınca Açılır",
  tags: ["!autodocs"],
  play: async ({ canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Bildirimler, 3 okunmamış" }));
    const popup = await screen.findByRole("dialog", { name: /Bildirimler/ });
    await waitFor(() => expect(within(popup).getByRole("heading", { name: "Bugün" })).toBeVisible());
    await settle(globals);
  },
};

export const MarkAllRead: Story = {
  name: "Tümünü Okundu İşaretle",
  tags: ["!autodocs"],
  play: async ({ args, canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Bildirimler, 3 okunmamış" }));
    const popup = await screen.findByRole("dialog", { name: /Bildirimler/ });
    await userEvent.click(within(popup).getByRole("button", { name: "Tümünü Okundu İşaretle" }));
    await expect(args.onMarkRead).toHaveBeenCalledWith(["1", "2", "3"]);
    await waitFor(() => expect(within(canvasElement).getByRole("button", { name: "Bildirimler" })).toBeInTheDocument());
    await settle(globals);
  },
};

export const Empty: Story = {
  name: "Boş (Açık)",
  tags: ["!autodocs"],
  args: { items: [] },
  play: async ({ canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Bildirimler" }));
    const empty = await screen.findByText("Bildirim Yok");
    await waitFor(() => expect(empty).toBeVisible());
    await settle(globals);
  },
};

export const MoreThanNine: Story = {
  name: "9'dan Fazla Okunmamış",
  args: { items: MANY },
  play: async ({ canvasElement, globals }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Bildirimler, 9+ okunmamış" })).toHaveTextContent("9+");
    await settle(globals);
  },
};
