import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarCheck, CreditCard, Mail, MessageSquare, Package, Send, ShoppingBag, Store, Truck, Warehouse } from "lucide-react";
import { expect, within } from "storybook/test";
import { IsoGrid } from "@/components/ui/iso-grid";
import { testOnly } from "../_lib/testOnly";

const TILES = [
  { id: "posta", icon: <Mail />, x: 0, y: 1, label: "E-posta" },
  { id: "sms", icon: <MessageSquare />, x: 5, y: 0, label: "SMS", tone: "accent" as const },
  { id: "magaza", icon: <Store />, x: 1, y: 5, label: "Mağaza" },
  { id: "odeme", icon: <CreditCard />, x: 6, y: 4, label: "Ödeme" },
  { id: "takvim", icon: <CalendarCheck />, x: 2, y: 0, label: "Takvim" },
  { id: "sepet", icon: <ShoppingBag />, x: 4, y: 6, label: "Sepet", tone: "accent" as const },
];

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/İzometrik Ağ",
  id: "iso-grid",
  component: IsoGrid,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "CSS 3B ile yatırılmış ızgara düzlemi: kalın alt kenarlı karolar kesik çizgilerle tek bir merkez karoya bağlanır, düzlemin dışında yatırılmamış onay hapları süzülür. \"Seni birçok yere bağlıyoruz\" diyen kahramanın süs sahnesi; sahne `aria-hidden`, yerine tek görünmez cümle okunur. Hücre boyu kabın genişliğinden hesaplanır, telefonda küçülür ve taşmaz. `flow` kesikleri merkeze akıtır; hareketi azaltanda durur.",
      },
    },
  },
  args: {
    tiles: TILES,
    hub: { icon: <Send />, label: "Gönderim Merkezi" },
    badges: [
      { label: "Gönderildi", x: 86, y: 20 },
      { label: "Teslim Alındı", x: 10, y: 78 },
    ],
    flow: true,
  },
  render: (args) => (
    <div className="mx-auto max-w-3xl">
      <IsoGrid {...args} />
    </div>
  ),
} satisfies Meta<typeof IsoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Gönderim Ağı",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Sahne süs; ekran okuyucuya tek cümle kalır.
    await expect(canvas.getByText("Gönderim Merkezi şunlara bağlı: E-posta, SMS, Mağaza, Ödeme, Takvim, Sepet.")).toBeInTheDocument();
    const field = canvasElement.querySelector(".ui-iso-field");
    await expect(field).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelectorAll(".ui-iso-wire path")).toHaveLength(TILES.length);
    await expect(canvasElement.querySelectorAll(".ui-iso-tile[data-hub]")).toHaveLength(1);
    // Yatay taşma yok: sahne kabından geniş değil.
    const root = canvasElement.querySelector<HTMLElement>(".ui-iso");
    await expect(root!.scrollWidth).toBeLessThanOrEqual(root!.clientWidth + 1);
  }),
};

export const Logistics: Story = {
  name: "Depo ve Kargo",
  args: {
    columns: 6,
    rows: 6,
    label: "Ana depo üç kargo noktasına ve iki mağazaya bağlı.",
    hub: { icon: <Warehouse />, label: "Ana Depo" },
    tiles: [
      { id: "k1", icon: <Truck />, x: 0, y: 0, label: "Kargo" },
      { id: "k2", icon: <Package />, x: 5, y: 1, label: "Paket", tone: "accent" },
      { id: "m1", icon: <Store />, x: 1, y: 5, label: "Mağaza" },
      { id: "m2", icon: <ShoppingBag />, x: 5, y: 5, label: "Sepet" },
    ],
    badges: [{ label: "Yola Çıktı", x: 50, y: 10 }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Ana depo üç kargo noktasına ve iki mağazaya bağlı.")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll(".ui-iso-badge")).toHaveLength(1);
  },
};

export const Still: Story = {
  name: "Durağan",
  args: { flow: false, badges: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".ui-iso")).not.toHaveAttribute("data-flow");
    await expect(canvasElement.querySelectorAll(".ui-iso-badge")).toHaveLength(0);
  },
};
