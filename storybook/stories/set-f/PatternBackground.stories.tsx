import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { PatternBackground } from "@/components/ui/pattern-bg";
import { Button } from "@/components/ui/Button";
import { Cell, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Desenli Arka Plan",
  id: "pattern-bg",
  component: PatternBackground,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bölümün arkasına token renginde desen, solma maskesi ve ışık: üç bağımsız katman (`pattern`, `fade`, `glow`). Tema ve paletle kendiliğinden döner. Hazır birleşimlerin tamamı **Desenler** sayfasında; kartta “Kopyala” JSX'i verir. Kap `relative isolate` olmalı.",
      },
    },
  },
  args: { pattern: "grid", fade: "top", glow: "glow-top", tone: "neutral", size: 32, intensity: 0.45 },
  render: function Render(args) {
    const [trial, setTrial] = useState(false);
    return (
    <section className="relative isolate grid min-h-[520px] place-items-center bg-page px-6 py-24 text-center">
      <PatternBackground {...args} />
      <div className="grid max-w-xl justify-items-center gap-5">
        <h1 className="text-hero font-semibold tracking-tight text-balance text-strong">Siparişler Tek Ekranda</h1>
        <p className="text-lead text-body">Web, toptan ve abonelik siparişleri aynı listede; kargoya çıkana kadar.</p>
        <Button onClick={() => setTrial(true)} disabled={trial}>
          Ücretsiz Dene
        </Button>
        <p role="status" className="min-h-6 text-base text-body">
          {trial ? "14 günlük deneme başladı. İlk mağazanı şimdi bağlayabilirsin." : ""}
        </p>
      </div>
    </section>
    );
  },
} satisfies Meta<typeof PatternBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Ücretsiz Dene" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("deneme başladı");
  }),
};

export const Layers: Story = {
  name: "Katmanlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      {(
        [
          ["Yalnız desen", { pattern: "dots", size: 16 }],
          ["+ solma (merkez)", { pattern: "dots", size: 16, fade: "center" }],
          ["+ ışık (ufuk)", { pattern: "dots", size: 16, fade: "center", glow: "horizon-bottom", intensity: 0.5 }],
        ] as const
      ).map(([label, props]) => (
        <Cell key={label} label={label} className="relative isolate h-56 overflow-hidden bg-page p-0">
          <PatternBackground {...props} />
        </Cell>
      ))}
    </Gallery>
  ),
};
