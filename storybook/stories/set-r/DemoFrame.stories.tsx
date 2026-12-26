import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DemoFrame } from "@/components/ui/demo-frame";
import { DigitRoll } from "@/components/ui/digit-roll";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { testOnly } from "../_lib/testOnly";

function Periods() {
  const [value, setValue] = useState<"gun" | "hafta" | "ay">("gun");
  const bars = { gun: [4, 7, 5, 9, 6, 8, 5], hafta: [6, 5, 8, 7, 9, 6, 7], ay: [3, 6, 9, 8, 5, 7, 9] }[value];
  return (
    <div className="w-60 rounded-xl bg-overlay p-4 shadow-raised">
      <SegmentedControl
        aria-label="Dönem"
        value={value}
        onValueChange={setValue}
        size="sm"
        options={[
          { value: "gun", label: "Gün" },
          { value: "hafta", label: "Hafta" },
          { value: "ay", label: "Ay" },
        ]}
      />
      <p className="mt-3 flex items-baseline gap-1.5 text-strong">
        <DigitRoll value={bars.reduce((sum, h) => sum + h, 0)} className="text-title font-semibold" />
        <span className="text-small text-muted">sipariş (örnek)</span>
      </p>
      <div aria-hidden className="mt-2 flex h-16 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className={`flex-1 rounded-sm transition-[height] duration-300 ${i === bars.length - 1 ? "bg-primary" : "bg-primary/30"}`} style={{ height: `${h * 10}%` }} />
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Demo Çerçevesi",
  id: "demo-frame",
  component: DemoFrame,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Canlı bileşeni noktalı zeminli yuvarlak kuyuda sergiler; altında tek paragraf künye (\"**Kalın başlık.** soluk açıklama\") ve isteğe \"Devamı\" hapı. Kişisel sitenin Lab sekmesi, desen sayfası, etkileşim denemesi. Sunucu bileşeni.",
      },
    },
  },
  args: {
    title: "Kayan Seçim.",
    description: "Sekme ve anahtarlar yeni durumlarına sıçramaz, kayar.",
    href: "#kayan-secim",
    children: null,
  },
  render: (args) => (
    <div className="w-[min(100vw-2rem,36rem)]">
      <DemoFrame {...args}>
        <Periods />
      </DemoFrame>
      <Targets
        className="px-0 sm:grid-cols-1"
        items={[["kayan-secim", "Kayan Seçim, Ayrıntı", "Seçili karo tek bir öğe olarak kayar; ok tuşları seçimi taşır, hareketi azaltanda karo yerinde değişir."]]}
      />
    </div>
  ),
} satisfies Meta<typeof DemoFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const figure = canvas.getByRole("figure");
    await expect(figure).toHaveAccessibleName(/Kayan Seçim\./);
    await userEvent.click(canvas.getByRole("radio", { name: "Hafta" }));
    await expect(canvas.getByRole("radio", { name: "Hafta" })).toBeChecked();
    await expect(canvas.getByRole("link", { name: "Devamı" })).toHaveAttribute("href", "#kayan-secim");
    await expectLinksLand(canvasElement);
  }),
};

export const WithControls: Story = {
  name: "Sahne Seçicili, Küçük",
  args: { title: "Anında Etki.", description: "Kaydet butonu yok; anahtar değeri hemen uygular.", href: undefined, size: "sm" },
  render: (args) => (
    <div className="w-[min(100vw-2rem,36rem)]">
      <DemoFrame
        {...args}
        controls={<span className="inline-flex min-h-8 items-center rounded-lg bg-overlay px-2.5 text-small text-strong shadow-raised">Anahtar</span>}
      >
        <div className="w-60 rounded-xl bg-overlay px-4 py-1 text-small text-strong shadow-raised">
          <Switch label="Haftalık Özet" defaultChecked />
        </div>
      </DemoFrame>
      <Targets className="px-0 sm:grid-cols-1" items={[["kayan-secim", "Anahtar, Ayrıntı", "Değişiklik anında uygulanır; kaydet butonu yoktur."]]} />
    </div>
  )
};
