import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bean, Coffee, Flame, Package, Store, Truck } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { Marquee } from "@/components/ui/marquee";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const LOGOS = [
  { name: "Bornova Kitap Kafe", Glyph: Coffee },
  { name: "Urla Bağ Evi", Glyph: Store },
  { name: "Alsancak Demleme", Glyph: Flame },
  { name: "Çeşme Liman Kafe", Glyph: Package },
  { name: "Göztepe Sahil Kafe", Glyph: Truck },
  { name: "Buca Köşe Kahve", Glyph: Bean },
] as const;

const items = LOGOS.map(({ name, Glyph }) => (
  <span key={name} className="inline-flex items-center gap-2 text-base font-semibold text-body">
    <Glyph aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
    {name}
  </span>
));

const meta = {
  title: "Bileşenler/Gezinme/Kayan Şerit (Marquee)",
  id: "marquee",
  component: Marquee,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Müşteri logoları, entegrasyonlar, kısa alıntılar. Sayfada tek şerit. Üzerine gelmek ve odaklanmak bekletir; görünür “Şeridi Durdur” butonu WCAG 2.2.2 için varsayılan açık (klavye ve dokunmatiğin tek yolu). Döngü için ikinci kopya `aria-hidden` + `inert`: liste bir kez okunur, bağlantılar Tab sırasına bir kez girer. Hareketi azaltanda durağan, sarılan bir sıra.",
      },
    },
  },
  args: { label: "Müşterilerimiz", children: items },
  render: (args) => (
    <Frame width="xl">
      <Marquee {...args} />
    </Frame>
  ),
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Gerçek liste bir kez okunur; kopya erişilebilirlik ağacında yok.
    await expect(canvas.getAllByRole("list", { name: "Müşterilerimiz" })).toHaveLength(1);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(LOGOS.length);
    // Hareket azaltmada şerit hiç kaymaz ve durdurma butonu çizilmez (bkz. belge yorumu).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await expect(canvas.queryByRole("button", { name: "Şeridi Durdur" })).toBeNull();
      return;
    }
    const toggle = canvas.getByRole("button", { name: "Şeridi Durdur" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(canvasElement.querySelector(".ui-marquee")).toHaveAttribute("data-paused");
  },
};

export const Reverse: Story = {
  name: "Ters Yön",
  args: { reverse: true, duration: 30 },
};

export const WithoutControl: Story = {
  name: "Butonsuz (Kısa Şerit)",
  args: { control: false, duration: 4 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button")).toBeNull();
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={2}>
      <Cell label="Logolar · Sağdan Sola">
        <Marquee label="Müşteriler">{items}</Marquee>
      </Cell>
      <Cell label="Rozetler · Soldan Sağa">
        <Marquee label="Entegrasyonlar" reverse gap={0.75} duration={28}>
          {["Slack", "Gmail", "Trendyol", "Paraşüt", "Shopify", "Yurtiçi Kargo", "Google Takvim"].map((name) => (
            <span key={name} className="inline-flex rounded-full bg-overlay px-3 py-1.5 text-small font-semibold text-strong shadow-raised">
              {name}
            </span>
          ))}
        </Marquee>
      </Cell>
    </Gallery>
  ),
};
