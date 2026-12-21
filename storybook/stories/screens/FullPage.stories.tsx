import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { HERO_VARIANTS } from "@/lib/content";
import { LandingPage } from "./_page";

const meta = {
  title: "Ekranlar/Açılış Sayfası",
  id: "landing",
  component: LandingPage,
  tags: ["autodocs"],
  parameters: {
    // a11y TODO (Görüşler avatarı chart-4 üstünde 3,8:1 (landing şablonu, ayrı iş)): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Landing şablonunun ana sayfası baştan sona; metin `lib/content.ts`ten, kahraman `variant` ile seçilir.",
      },
    },
  },
  args: { variant: "showcase" },
  argTypes: { variant: { control: "select", options: HERO_VARIANTS } },
} satisfies Meta<typeof LandingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullPage: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Sayfanın tek h1'i kahramanda; bölümler h2 ile sırada.
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(canvas.getByRole("contentinfo")).toBeInTheDocument();
  },
};

