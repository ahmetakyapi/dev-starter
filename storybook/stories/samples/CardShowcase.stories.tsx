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
          "Yapay zeka ve araştırma ürünleri için yedi tanıtım kartı; fotoğraf yerine doku, 3D yerine küre.\n\nBileşenler: `art-mat`, `wallpaper`, `orb`.",
      },
    },
  },
} satisfies Meta<typeof CardShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Kart Vitrini",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Araştırma Kartları" })).toBeInTheDocument();
    // Küre şeridi: yandakine basınca o seçilir.
    await userEvent.click(canvas.getByRole("button", { name: "Dünya" }));
    await expect(canvas.getByRole("button", { name: "Dünya" })).toHaveAttribute("aria-pressed", "true");
    // Clicking below the fold scrolls the canvas; leave the story at the top.
    window.scrollTo(0, 0);
    await userEvent.click(canvas.getByRole("button", { name: "Devamını Oku" }));
    const read = within(await screen.findByRole("dialog", { name: "Büyük Resmi Gör" }));
    await userEvent.click(read.getByRole("button", { name: "Kapat" }));
  },
};
