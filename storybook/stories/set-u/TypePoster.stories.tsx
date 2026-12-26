import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { TypePoster } from "@/components/ui/type-poster";
import { Wallpaper } from "@/components/ui/wallpaper";
import { Cell, Gallery } from "../_lib/Frame";
import { SKYLINE } from "./_scenes";

/** `poster` font preseti (Archivo geniş kesim başlık + Hanken Grotesk gövde). */
const POSTER_FONTS = {
  "--font-display-face": "var(--font-poster-face)",
  fontFamily: "var(--font-poster-body-face), var(--font-sans)",
} as CSSProperties;

const meta = {
  title: "Bileşenler/Başlık ve Metin/Yazı Posteri",
  id: "type-poster",
  component: TypePoster,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Tek kelime kabı kenardan kenara doldurur (container query: `100cqi / harf × oran`); üstte aralıklı künye, altta imza, arkada resim. `stretch=\"wide\"` geniş kesim: `poster` font presetinin Archivo'su (`wdth` 125). Marka kapağı, yazı tipi tanıtımı, afiş, 404.",
      },
    },
  },
  args: { word: "Kıyı", caption: "Yeni Yazı Tipi · 2026", handle: "@kiyi.example", stretch: "wide", background: <Wallpaper scene="aurora" /> },
  render: (args) => (
    <div style={POSTER_FONTS} className="mx-auto max-w-xl">
      <TypePoster {...args} className="aspect-[4/5] w-full" />
    </div>
  ),
} satisfies Meta<typeof TypePoster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Geniş Kesim",
  play: async ({ canvasElement }) => {
    const poster = canvasElement.querySelector("figure")!;
    const word = within(poster).getByText("Kıyı");
    await document.fonts.ready;
    // Kelime kaba sığar ve onu büyük ölçüde doldurur.
    const w = word.getBoundingClientRect().width;
    const box = poster.getBoundingClientRect().width;
    await expect(w).toBeLessThanOrEqual(box);
    await expect(w / box).toBeGreaterThan(0.6);
    await expect(getComputedStyle(word).fontStretch).toBe("125%");
    // Künye Türkçe büyük harf: İ noktalı.
    await expect(within(poster).getByText("YENİ YAZI TİPİ · 2026")).toBeInTheDocument();
  },
};

export const Variants: Story = {
  name: "Kullanımlar",
  render: () => (
    <div style={POSTER_FONTS}>
      <Gallery cols={3}>
        <Cell label="normal kesim, gece şehri">
          <TypePoster
            word="Akış"
            caption="Sergi · Ocak"
            handle="Liman Galeri"
            background={<DuotoneImage src={SKYLINE} alt="" tone="night" />}
            className="aspect-[4/5] w-full"
          />
        </Cell>
        <Cell label='tone="page", arka plansız'>
          <TypePoster word="Pusula" caption="Sürüm 3" handle="pusula.example" tone="page" stretch="wide" className="aspect-[4/5] w-full" />
        </Cell>
        <Cell label='tone="dark", açık zemin'>
          <TypePoster word="Ada" caption="Fırın · Bozcaada" handle="@adafirin" tone="dark" stretch="wide" background={<div className="bg-horizon-sunrise" />} className="aspect-[4/5] w-full" />
        </Cell>
      </Gallery>
    </div>
  ),
};
