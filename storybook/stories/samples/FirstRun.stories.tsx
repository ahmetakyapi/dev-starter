import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { FirstRunPage } from "./_first-run";

const meta = {
  title: "Ekranlar/İlk Açılış",
  id: "sample-first-run",
  component: FirstRunPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Yeni açılmış bir çalışma alanının ana sayfası: sayfanın içinde duran kurulum rehberi ve altında ilk kullanım boşluğundaki gerçek paneller. Veriler örnektir.\n\nBileşenler: `app-shell`, `progress`, `accordion`, `status-icon`, `banner-alert`, `empty-state`, `record-list`, `key-value-list`, `money`, `skeleton`.",
      },
    },
  },
  args: { state: "default" },
  argTypes: { state: { control: "inline-radio", options: ["default", "loading", "partial", "failed", "finished"] } },
} satisfies Meta<typeof FirstRunPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };
export const Loading: Story = { name: "Yükleniyor", args: { state: "loading" } };
export const Partial: Story = { name: "İlk Panel Dolu", args: { state: "partial" } };
export const StepFailed: Story = { name: "Adım Hatası", args: { state: "failed" } };
export const Finished: Story = { name: "Kurulum Bitti", args: { state: "finished" } };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Örnek Veriyle Dene" }));
    await expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(5);
    await userEvent.click(canvas.getByRole("button", { name: "Örnek Veriyi Kaldır" }));
    await expect(canvas.getByText("Henüz Fatura Yok")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Rehberi Daralt" }));
    await userEvent.click(canvas.getByRole("button", { name: "Fatura Oluştur" }));
    await expect(canvas.getByText("Tahsilat Hesabını Bağla")).toBeInTheDocument();
    await expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: "Rehberi Kapat" }));
    await expect(canvas.getByRole("button", { name: /Kurulum Rehberi 3 \/ 5/ })).toBeInTheDocument();
  },
};
