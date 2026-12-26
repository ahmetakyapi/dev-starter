import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { UsagePricing } from "./_usage-price";

const meta = {
  title: "Ekranlar/Kullanıma Göre Fiyat",
  id: "sample-usage-price",
  component: UsagePricing,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <main className="min-h-dvh bg-page text-body">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Girdiler solda, kalem kalem döküm sağda; kademe eşikleri çizgide, sınırın üstünde fiyat yerine görüşme.\n\nBileşenler: `slider`, `number-field`, `segmented-control`, `switch`, `digit-roll`, `Button`." } },
  },
} satisfies Meta<typeof UsagePricing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Smallest: Story = { name: "En Az Kullanım", args: { defaultMessages: 0, defaultSeats: 1, defaultRetention: "30" } };

export const AboveLimit: Story = { name: "Sınırın Üstünde", args: { defaultMessages: 1_150_000, defaultSeats: 42 } };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 750 base + 150.000 extra at 4 per 1.000 + 2 seats + 90 days retention.
    await expect(canvas.getByText("₺1.950", { selector: ".sr-only" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("switch", { name: /Öncelikli Destek/ }));
    await waitFor(() => expect(canvas.getByText("₺3.150", { selector: ".sr-only" })).toBeInTheDocument());
    canvas.getByRole("slider").focus();
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Teklif Alın" })).toBeInTheDocument());
  },
};
