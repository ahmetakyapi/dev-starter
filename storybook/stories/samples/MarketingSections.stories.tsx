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
  parameters: { docs: { description: { story: "Dört şirketin kendi dünyası çizimle; her hikaye önce ve sonra görünümüyle açılır. `Dialog`, `SegmentedControl`; hepsi örnek." } } },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(4);
    await userEvent.click(canvas.getByRole("button", { name: /Önce ve Sonra.*Ampulbaş/ }));
    const dialog = within(await screen.findByRole("dialog", { name: "Ampulbaş Hikayesi" }));
    await userEvent.click(dialog.getByRole("radio", { name: "Sonra" }));
    await expect(dialog.getByRole("img", { name: "Ampulbaş, sonra" })).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Kapat" }));
  }),
};

export const Process: Story = {
  name: "Süreç",
  render: () => (
    <Page>
      <ProcessSection />
    </Page>
  ),
  parameters: { docs: { description: { story: "Koyu bölümde dokunulan adımın ekranı solda, dolan dikey ray sağda." } } },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole("list", { name: "Süreç" }));
    await userEvent.click(list.getByRole("button", { name: /Birikime Başla/ }));
    await expect(canvas.getByText("Tatil Hedefi")).toBeInTheDocument();
  }),
};

export const NumbersAndQuoteStory: Story = {
  name: "Sayılar ve Görüş",
  render: () => (
    <Page>
      <NumbersAndQuote />
    </Page>
  ),
  parameters: { docs: { description: { story: "Solda başlık ve dört sayı; sağda bir ayın parası önce ve sonra, kişi seçildikçe değişir. `StatStrip`; veriler örnek." } } },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Önce" }));
    await expect(canvas.getByText("₺20.160")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Sonra" }));
    await userEvent.click(canvas.getByRole("button", { name: "Baran Ateş" }));
    // 39% of Baran's month.
    await expect(canvas.getByText("₺21.840")).toBeInTheDocument();
  }),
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
