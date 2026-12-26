import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import type { ReactNode } from "react";

import { FeatureTiles } from "./_section-feature-tiles";
import { NumbersAndQuote } from "./_section-numbers-quote";
import { Process as ProcessSection } from "./_section-process";
import { SkyColumns } from "./_section-sky-columns";
import { Stories } from "./_section-customer-stories";
import { testOnly } from "../_lib/testOnly";
const Page = ({ children }: { children: ReactNode }) => (
  <div className="min-h-dvh bg-page text-body">
    <main>{children}</main>
  </div>
);

const meta = {
  title: "Ekranlar/Tanıtım Bölümleri",
  id: "sample-sections",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Tanıtım sayfasının beş bölümü; alıntılar yayından önce gerçek içerikle değişir.",
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FeatureTilesStory: Story = {
  name: "Özellik Karoları",
  render: () => (
    <Page>
      <FeatureTiles />
    </Page>
  ),
  parameters: { docs: { description: { story: "2/3 + 3/2 bento: açık, koyu, marka ve gökyüzü tonlu dört karo, içlerinde cam çerçeveli sahneler. `BentoGrid`, `FeatureTile`, `GlassFrame`." } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("heading", { level: 3 })).toHaveLength(4);
  },
};

export const CustomerStories: Story = {
  name: "Müşteri Hikayeleri",
  render: () => (
    <Page>
      <Stories />
    </Page>
  ),
  parameters: { docs: { description: { story: "Fotoğraf, sade ve sonuç rakamlı dört alıntı karosu. `StoryGrid`, `StoryCard`; hepsi `sample` ile \"ÖRNEK\" künyeli." } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("article")).toHaveLength(4);
  },
};

export const Process: Story = {
  name: "Süreç",
  render: () => (
    <Page>
      <ProcessSection />
    </Page>
  ),
  parameters: { docs: { description: { story: "Koyu bölümde solda başlık, sağda dolan dikey ray. `StepRail tone=\"dark\"`." } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("list", { name: "Süreç" })).toBeInTheDocument();
  },
};

export const NumbersAndQuoteStory: Story = {
  name: "Sayılar ve Görüş",
  render: () => (
    <Page>
      <NumbersAndQuote />
    </Page>
  ),
  parameters: { docs: { description: { story: "Solda başlık, sağda tek alıntı; altında dört büyük sayı. `StoryCard`, `StatStrip`; sayılar örnek." } } },
};

export const SkyColumnsStory: Story = {
  name: "Üç Sütun Gökyüzü",
  render: () => (
    <Page>
      <SkyColumns />
    </Page>
  ),
  parameters: { docs: { description: { story: "Başlığın sağında iki eylem, altında ürün görünümlü geniş bir gökyüzü karosu ve yanında iki yardımcı karo. `FeatureTile tone=\"sky\"`, `GlassFrame`." } } },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Demo İste" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Demo İste" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "E-posta" }), "deniz@ornek.example{Enter}");
    await expect(await dialog.findByText(/İsteğin alındı/)).toBeInTheDocument();
  }),
};
