import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Building2, Frame as FrameIcon, PenLine, SlidersHorizontal } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { StepTabs, type StepTab } from "@/components/ui/step-tabs";
import { FloorPlan } from "./_floor-plan";
import { testOnly } from "../_lib/testOnly";

const STEPS: StepTab[] = [
  { id: "ciz", title: "Çiz ya da Anlat", description: "Bir taslak yükle ya da ne istediğini tek cümleyle yaz.", icon: <PenLine />, panel: <FloorPlan stage="sketch" /> },
  { id: "sec", title: "Alanı Seç", description: "Haritada yerini işaretle, sınırları belirle.", icon: <FrameIcon />, panel: <FloorPlan stage="plot" /> },
  { id: "uret", title: "Yapıyı Üret", description: "İlk sürüm saniyeler içinde hazır, her parçası düzenlenebilir.", icon: <Building2 />, panel: <FloorPlan stage="build" /> },
  { id: "duzenle", title: "İnce Ayar Yap", description: "Duvarı taşı, ölçüyü değiştir; bütün görünümler izler.", icon: <SlidersHorizontal />, panel: <FloorPlan stage="tune" /> },
];

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Adım Sekmeleri",
  id: "step-tabs",
  component: StepTabs,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "640px" },
      description: {
        component:
          "\"Nasıl çalışır\" için yatay adım şeridi: seçili adım tam renk, diğerleri soluk; altındaki sahne seçili adımı gösterir. WAI-ARIA tabs (←→ Home End). `autoPlay` ile kendiliğinden ilerler, yanında Durdur butonu (WCAG 2.2.2), üstüne gelince ve görünüm dışında durur; hareketi azaltan kullanıcıda ilerlemez.",
      },
    },
  },
  args: { steps: STEPS, label: "Nasıl Çalışır", defaultValue: "sec", autoPlay: 0 },
  render: (args) => (
    <div className="min-h-dvh bg-page px-5 py-6 sm:px-10 sm:py-12">
      <StepTabs {...args} className="mx-auto max-w-6xl" />
    </div>
  ),
} satisfies Meta<typeof StepTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const second = canvas.getByRole("tab", { name: /Alanı Seç/ });
    await expect(second).toHaveAttribute("aria-selected", "true");
    second.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: /Yapıyı Üret/ })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel")).toBeInTheDocument();
  }),
};

export const AutoPlay: Story = {
  name: "Kendiliğinden İlerleyen",
  args: { autoPlay: 4500, defaultValue: "ciz" },
  play: async ({ canvasElement }) => {
    // Hareket azaltma açıkken (testler öyle koşar) kendiliğinden ilerleme ve Durdur butonu yok; şerit yine seçilebilir.
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: /Çiz ya da Anlat/ })).toHaveAttribute("aria-selected", "true");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) await expect(canvas.getByRole("button", { name: "Adımları durdur" })).toBeInTheDocument();
  },
};

export const WithoutPanels: Story = {
  name: "Sahnesiz",
  args: { steps: STEPS.map(({ panel: _p, ...s }) => s), defaultValue: "ciz" },
};
