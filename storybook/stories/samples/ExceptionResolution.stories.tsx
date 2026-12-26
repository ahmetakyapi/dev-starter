import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { IstisnaCozumu } from "./_exception";

const meta = {
  title: "Ekranlar/İstisna Çözümü",
  id: "sample-exception",
  component: IstisnaCozumu,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Otomatik kontrolden geçemeyen faturayı insanın çözdüğü ekran: fark, neden, çözüm yolu.\n\nBileşenler: `value-diff`, `badge`, `dialog`.",
      },
    },
  },
  args: { initialPhase: "acik" },
  argTypes: { initialPhase: { control: "inline-radio", options: ["acik", "bekliyor", "kabul", "reddedildi"] } },
} satisfies Meta<typeof IstisnaCozumu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Vergi Numarası Uyuşmuyor/ })).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: /Burada Düzelt/ })).toBeDisabled();
  },
};

export const Cozuldu: Story = {
  name: "Çözüldü",
  args: { initialPhase: "kabul" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Düzeltildi ve Kabul Edildi")).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Vergi Numarası Uyuşmuyor/ })).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: /Burada Düzelt/ })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: /^Banka Hesabı/ }));
    await waitFor(() => expect(canvas.getByText("Son 14 Faturada")).toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: /Banka hesabı: faturada işaretli/ })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Düzeltme İste" }));
    await waitFor(() => expect(canvas.getAllByText("Düzeltme Bekleniyor").length).toBeGreaterThan(0));
    await userEvent.click(canvas.getByRole("button", { name: "Tedarikçi Yanıtını Simüle Et" }));
    await waitFor(() => expect(canvas.getAllByText("Çözüldü").length).toBeGreaterThan(0));

    await userEvent.click(canvas.getByRole("button", { name: "İstisnalar" }));
    await expect(await within(canvasElement.ownerDocument.body).findByText("Mükerrer Fatura Şüphesi")).toBeInTheDocument();
  },
};
