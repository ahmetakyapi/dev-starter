import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { CardShowcase } from "./_cards";

const meta = {
  title: "Ekranlar/Kart Vitrini",
  id: "sample-cards",
  component: CardShowcase,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Araştırma ürünleri için yedi tanıtım kartı; her kartın çizilmiş bir konusu ve onu değiştiren bir kontrolü var.\n\nBileşenler: `segmented-control`, `digit-roll`, `dialog`, `wallpaper`.",
      },
    },
  },
} satisfies Meta<typeof CardShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Kart Vitrini",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Araştırma Kartları" })).toBeInTheDocument();
    // Research areas: pressing one selects and draws it.
    await userEvent.click(canvas.getByRole("button", { name: "Dünya" }));
    await expect(canvas.getByRole("button", { name: "Dünya" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Yer Ayır" }));
    await expect(canvas.getByText(/Yerin ayrıldı: 12 Mayıs/)).toBeInTheDocument();
    // Clicking below the fold scrolls the canvas; leave the story at the top.
    window.scrollTo(0, 0);
    await userEvent.click(canvas.getByRole("button", { name: "Devamını Oku" }));
    const read = within(await screen.findByRole("dialog", { name: "Büyük Resmi Gör" }));
    await userEvent.click(read.getByRole("button", { name: "Kapat" }));
  }),
};
