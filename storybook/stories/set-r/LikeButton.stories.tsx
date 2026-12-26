import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { LikeButton } from "@/components/ui/like-button";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Butonlar/Beğeni Butonu",
  id: "like-button",
  component: LikeButton,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Kalp + sayaç: basınca kalp dolar ve bir kez pop yapar (yalnız açarken 1 → 1,15 → 1, 300 ms, yaysız; kapatırken ve hareket azaltmada yalnız renk), sayaçta yalnız değişen rakam yuvarlanır. İyimser: `onToggle` reddederse geri alınır, hata canlı bölgede okunur. Adı sayıyı söyler, `aria-pressed`.",
      },
    },
  },
  args: { count: 219 },
  render: (args) => (
    <Frame width="sm">
      <LikeButton {...args} />
    </Frame>
  ),
} satisfies Meta<typeof LikeButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Beğen, 219 beğeni" });
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    await expect(canvas.getByRole("button", { name: "Beğen, 220 beğeni" })).toHaveAttribute("aria-pressed", "true");
  }),
};

export const Failing: Story = {
  name: "Kaydedilemeyen Beğeni",
  args: { count: 6, onToggle: () => new Promise((_, reject) => setTimeout(() => reject(new Error("ağ")), 300)) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Beğen, 6 beğeni" }));
    await expect(canvas.getByRole("button", { name: "Beğen, 7 beğeni" })).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Beğeni kaydedilemedi"));
    await expect(canvas.getByRole("button", { name: "Beğen, 6 beğeni" })).toHaveAttribute("aria-pressed", "false");
  },
};

export const InUse: Story = {
  name: "Gönderi Altında",
  render: (args) => (
    <article className="w-72 overflow-hidden rounded-xl bg-overlay shadow-raised">
      <svg viewBox="0 0 288 120" aria-hidden className="block w-full">
        <rect width="288" height="120" style={{ fill: "color-mix(in oklab, var(--chart-1) 22%, var(--page-bg))" }} />
        <circle cx="222" cy="38" r="18" style={{ fill: "color-mix(in oklab, var(--chart-4) 70%, var(--page-bg))" }} />
        <path d="M0 82 Q66 46 138 74 T288 68 V120 H0Z" style={{ fill: "color-mix(in oklab, var(--chart-2) 55%, var(--page-bg))" }} />
        <path d="M0 100 Q90 78 170 98 T288 94 V120 H0Z" style={{ fill: "color-mix(in oklab, var(--chart-1) 70%, var(--page-bg))" }} />
      </svg>
      <div className="px-4 pt-3 pb-2">
        <p className="text-base font-medium text-strong">Sabah koşusu kıyı yolunda</p>
        <div className="flex items-center justify-between gap-3">
          <p className="text-small text-muted">Ece Koç · 7,4 km</p>
          <LikeButton {...args} />
        </div>
      </div>
    </article>
  ),
};
