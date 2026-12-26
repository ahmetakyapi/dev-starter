import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { ThemeScope } from "../theme/_lib/scope";
import {
  StudioClosing,
  StudioConnect,
  StudioFaq,
  StudioHeader,
  StudioHero,
  StudioInside,
  StudioOffer,
  StudioPage,
  StudioProcess,
  StudioQuote,
  StudioServices,
  StudioWorks,
} from "./_night-studio";
import { testOnly } from "../_lib/testOnly";

/** Sayfa her zaman koyu ve iris paletinde: yön koyu temada yaşar (`gece-studyo`). */
const Page = ({ children }: { children: ReactNode }) => (
  <ThemeScope theme="dark" palette="iris" className="min-h-dvh">
    {children}
  </ThemeScope>
);

const meta = {
  title: "Ekranlar/Gece Stüdyosu",
  id: "sample-night-studio",
  component: Page,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Ürün stüdyosunun koyu tanıtım sayfası (`gece-studyo` yönü): tek vurgu rengi, serif italik ikinci satır.",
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
      <StudioPage />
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
      {/* An excerpt: its in-page links point at sections of the full page. */}
      <div data-specimen>
        <StudioHeader />
        <StudioHero />
      </div>
    </Page>
  ),
  parameters: { docs: { description: { story: "Duyuru bandı, koyu menü, gezegen ufku üzerinde hizmet seçtikçe parça parça kurulan telefon ve yayımlanan uygulamaların ikon şeridi. `EclipseHorizon`, `Marquee`." } } },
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
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Kartlık Uygulamasını İncele/ }));
    await expect(await screen.findByRole("dialog", { name: "Kartlık" })).toBeInTheDocument();
  }),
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
