import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { expect, within } from "storybook/test";
import { ThemeScope } from "../tema/_lib/scope";
import {
  StudioClosing,
  StudioConnect,
  StudioFaq,
  StudioHeader,
  StudioHero,
  StudioInside,
  StudioOffer,
  StudioProcess,
  StudioQuote,
  StudioServices,
  StudioWorks,
} from "./_gece-studyo";

/** Sayfa her zaman koyu ve iris paletinde: yön koyu temada yaşar (`gece-studyo`). */
const Page = ({ children }: { children: ReactNode }) => (
  <ThemeScope theme="dark" palette="iris" className="min-h-dvh">
    {children}
  </ThemeScope>
);

const meta = {
  title: "Ekranlar/Örnek Sayfalar/Gece Stüdyosu",
  id: "sample-night-studio",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Ürün yapan bir ekibin koyu tanıtım sayfası (Işıltı turu, 10 Aralık 2026; yön `gece-studyo`). Tek vurgu rengi bütün asıl eylemlerde, bölüm başlığının ikinci satırı serif italik, teklif bandında gerçek tarih ve sayaç yok. Stüdyo, uygulamalar, kişiler ve sayılar kurgusal; doğrulanamayan her şey \"ÖRNEK\" künyeli.",
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullPage: Story = {
  name: "Bütün Sayfa",
  render: () => (
    <Page>
      <StudioHeader />
      <main>
        <StudioHero />
        <StudioOffer />
        <StudioProcess />
        <StudioQuote />
        <StudioServices />
        <StudioWorks />
        <StudioInside />
        <StudioConnect />
        <StudioFaq />
        <StudioClosing />
      </main>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Uygulamanı Yapalım ve Para Kazandıralım");
    await expect(canvas.getAllByText("ÖRNEK").length).toBeGreaterThan(2);
  },
};

export const Hero: Story = {
  name: "Kahraman",
  render: () => (
    <Page>
      <StudioHeader />
      <StudioHero />
    </Page>
  ),
  parameters: { docs: { description: { story: "Duyuru bandı, koyu menü, gezegen ufku kahramanı ve yayımlanan uygulamaların ikon şeridi. `EclipseHorizon`, `Marquee`." } } },
};

export const Services: Story = {
  name: "Hizmetler",
  render: () => (
    <Page>
      <StudioServices />
    </Page>
  ),
  parameters: { docs: { description: { story: "Ortada telefon, iki yanında üçer hizmet kartı. `FlankShowcase`, `FlankCard`, `DeviceFrame`." } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("heading", { level: 3 })).toHaveLength(6);
  },
};

export const Works: Story = {
  name: "Seçilmiş İşler",
  render: () => (
    <Page>
      <StudioWorks />
    </Page>
  ),
  parameters: { docs: { description: { story: "Mağaza puanlı vaka kartları, yelpaze ekranlar; sayılar örnek. `CaseStudyCard`, `FannedShots`." } } },
};

export const Inside: Story = {
  name: "Uygulamanın İçinden",
  render: () => (
    <Page>
      <StudioInside />
      <StudioConnect />
    </Page>
  ),
  parameters: { docs: { description: { story: "Işıltı degradeli dört panelde hazır ekranlar ve izometrik entegrasyon ağı. `ShowcaseStrip`, `IsoGrid`." } } },
};
