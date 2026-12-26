import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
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
    // The step opens a form; nothing is created until it is filled in.
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Fatura Oluştur" }));
    const first = within(await body.findByRole("dialog"));
    await userEvent.click(first.getByRole("button", { name: "Faturayı Kes" }));
    await expect(first.getByLabelText("Tutar (₺)")).toHaveFocus();
    await expect(canvas.getByText("Henüz Fatura Yok")).toBeInTheDocument();
    await userEvent.type(first.getByLabelText("Tutar (₺)"), "18400");
    // The calendar opens in the dialog's own layer; portalled to the page it would be behind it.
    await userEvent.click(first.getByRole("button", { name: /Vade Tarihi/ }));
    await userEvent.click(await first.findByRole("button", { name: /^9 Ocak/ }));
    await userEvent.click(first.getByRole("button", { name: "Faturayı Kes" }));
    await expect(await canvas.findByText("Tahsilat Hesabını Bağla")).toBeInTheDocument();
    // Finishing a step is announced with what comes next.
    await expect(canvas.getByText("İlk Faturanı Kes", { selector: "strong" })).toBeInTheDocument();
    await expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(1);

    // Sample rows come and go without touching the user's own invoice.
    await userEvent.click(canvas.getByRole("button", { name: "Örnek Veriyle Dene" }));
    await expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(6);
    await expect(canvas.getByRole("list", { name: "Son Faturalar" })).toHaveTextContent("DF-0001 · Vade 9 Ocak");
    await userEvent.click(canvas.getByRole("button", { name: "Örnek Veriyi Kaldır" }));
    await expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: "Rehberi Kapat" }));
    await expect(canvas.getByRole("button", { name: /Kurulum Rehberi 3 \/ 5/ })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Fatura Oluştur" }));
    const dialog = within(await body.findByRole("dialog"));
    await userEvent.type(dialog.getByLabelText("Tutar (₺)"), "7500");
    await userEvent.click(dialog.getByRole("button", { name: "Faturayı Kes" }));
    await waitFor(() => expect(canvas.getByRole("list", { name: "Son Faturalar" }).children).toHaveLength(2));
  },
};
