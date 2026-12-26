import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TahminSenaryoPage } from "./_forecast";

const meta = {
  title: "Ekranlar/Tahmin ve Senaryo",
  id: "sample-forecast",
  component: TahminSenaryoPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Marj tahmini: kaldıraçları aç kapa, grafik ve fark canlı değişsin, senaryoyu kaydet.\n\nBileşenler: `forecast-chart`, `lever-card`, `record-list`, `segmented-control`, `dialog`, `switch`, `toast`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof TahminSenaryoPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Tahmin",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Tahmin/ })).toBeInTheDocument();
    await expect(canvas.getByRole("switch", { name: "Emek Maliyetini Tahminde Tut" })).toBeChecked();
  },
};

export const Levers: Story = {
  tags: ["!autodocs"],
  name: "Kaldıraçlar Marjı Değiştirir",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("switch", { name: "Malzeme Fiyatlarını Sabitle" }));
    await waitFor(() => expect(canvas.getByText("Hedefin 0,3 puan üstünde")).toBeInTheDocument());
    // The bridge step is the same switch as the card.
    const step = canvas.getByRole("button", { name: /Köprü basamağı Malzeme/ });
    await expect(step).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(step);
    await expect(canvas.getByRole("switch", { name: "Malzeme Fiyatlarını Sabitle" })).not.toBeChecked();
  },
};

export const SaveScenario: Story = {
  tags: ["!autodocs"],
  name: "Senaryoyu Kaydet",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Senaryoyu Kaydet" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Senaryo Adı"), "Kış Planı");
    await userEvent.click(within(dialog).getByRole("button", { name: "Kaydet" }));
    const list = canvas.getByRole("list", { name: "Kayıtlı Senaryolar" });
    await waitFor(() => expect(within(list).getByText("Kış Planı")).toBeInTheDocument());

    await userEvent.click(canvas.getByRole("link", { name: /Senaryolar/ }));
    await expect(await canvas.findByRole("button", { name: /Kış Planı/ })).toBeInTheDocument();
  },
};
