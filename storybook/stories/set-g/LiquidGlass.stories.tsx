import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { LiquidGlass, LiquidGlassButton, LiquidGlassLink } from "@/components/ui/liquid-glass";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { Media } from "./_media";

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Sıvı Cam (Liquid Glass)",
  id: "liquid-glass",
  component: LiquidGlassLink,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Arkasındaki görüntüyü büken, kenarı ışık kıran cam hap. Fotoğraflı ya da çizimli kahramanın tek birincil eylemi için; düz zeminde bükülecek bir şey olmadığından `bg-cta` doğru butondur. Bükülme SVG `feDisplacementMap` ile ve yalnız Chromium'da; Safari ve Firefox'ta buğu ve kenar kalır, hiçbir yerde kırılmaz.",
      },
    },
  },
  render: () => (
    <Frame width="xl">
      <Media className="w-full">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <LiquidGlassLink href="/indir/serit.dmg" download tone="media" className="h-12 px-7">
            <Download aria-hidden className="size-4" /> Mac için İndir
          </LiquidGlassLink>
          <LiquidGlass tone="media">Erken fiyat · 10 kişilik</LiquidGlass>
        </div>
      </Media>
    </Frame>
  ),
} satisfies Meta<typeof LiquidGlassLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Görsel Zemin Üstünde" };

export const Strength: Story = {
  name: "Bükülme Gücü",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={3}>
      {[30, 60, 100].map((s) => (
        <Cell key={s} label={`strength={${s}}`}>
          <Media className="min-h-48 w-full p-6">
            <LiquidGlassButton tone="media" strength={s}>
              <Sparkles aria-hidden className="size-4" /> Dene
            </LiquidGlassButton>
          </Media>
        </Cell>
      ))}
    </Gallery>
      </div>
  ),
};

export const Auto: Story = {
  name: "Tema Tonu (Otomatik)",
  render: function Render() {
    const [saved, setSaved] = useState(false);
    return (
      <Frame>
        <div className="grid justify-items-center gap-3">
          <LiquidGlassButton onClick={() => setSaved((value) => !value)}>{saved ? "Kaydı Geri Al" : "Düz Zeminde Kaydet"}</LiquidGlassButton>
          <p role="status" className="min-h-5 text-small text-muted">
            {saved ? "Okuma listene eklendi." : "Düz zeminde yalnız kenar ve buğu görünür."}
          </p>
        </div>
      </Frame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Düz Zeminde Kaydet" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("eklendi");
  },
};
