import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { Cell, Gallery } from "../_lib/Frame";
import { BRIDGE, SKYLINE } from "./_scenes";

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Çift Tonlu Görsel",
  id: "duotone-image",
  component: DuotoneImage,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Fotoğrafı iki token rengine indirir: koyu yerler gölge, açık yerler ışık rengini alır. `engrave` gravür tarama çizgisi ekler. SVG filtresi, JavaScript yok; renkler CSS değişkeninden okunduğu için palet değişince görsel de değişir. Görsel temayla dönmez (resim, arayüz değil).",
      },
    },
  },
  args: { src: BRIDGE, alt: "Sisli vadide üç kemerli taş köprü", tone: "cream", engrave: true, contrast: 1.3, className: "aspect-[16/7] w-full rounded-2xl" },
} satisfies Meta<typeof DuotoneImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Gravür",
  play: async ({ canvasElement }) => {
    const img = within(canvasElement).getByRole("img", { name: "Sisli vadide üç kemerli taş köprü" });
    await expect(img.style.filter).toMatch(/^url\("?#duo-/);
    const id = img.style.filter.match(/#([\w-]+)/)![1];
    await expect(canvasElement.querySelector(`filter#${id} feColorMatrix`)).toHaveAttribute("type", "luminanceToAlpha");
  },
};

export const Tones: Story = {
  name: "Tonlar",
  render: () => (
    <Gallery cols={2}>
      {(["ink", "cream", "night", "mono"] as const).map((tone) => (
        <Cell key={tone} label={`tone="${tone}"`}>
          <DuotoneImage src={tone === "night" ? SKYLINE : BRIDGE} alt="" tone={tone} className="aspect-[16/9] w-full rounded-xl" />
        </Cell>
      ))}
      <Cell label='colors (kendi çiftin)'>
        <DuotoneImage
          src={SKYLINE}
          alt=""
          colors={{ shadow: "var(--color-chart-4)", highlight: "color-mix(in oklab, var(--color-chart-2) 30%, var(--color-horizon-light))" }}
          className="aspect-[16/9] w-full rounded-xl"
        />
      </Cell>
      <Cell label="engrave + contrast 1,5">
        <DuotoneImage src={BRIDGE} alt="" tone="ink" engrave contrast={1.5} className="aspect-[16/9] w-full rounded-xl" />
      </Cell>
    </Gallery>
  ),
};
