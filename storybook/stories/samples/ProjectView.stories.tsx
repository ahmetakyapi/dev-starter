import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ProjeGorunumuPage } from "./_project";

const meta = {
  title: "Ekranlar/Proje Görünümü",
  id: "sample-project",
  component: ProjeGorunumuPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Proje görünümü: teslim tarihine fark, kritik zincir ve tarihi öne çeken öneriler.\n\nBileşenler: `tick-meter`, `path-graph`, `data-table`, `record-list`.",
      },
    },
  },
} satisfies Meta<typeof ProjeGorunumuPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Mobil Uygulama 3\.0/ })).toBeInTheDocument();
    await expect(canvas.getAllByRole("meter").length).toBeGreaterThanOrEqual(4);
  },
};


export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Mobil Uygulama 3\.0/ })).toBeInTheDocument();
    await expect(canvas.getAllByRole("meter").length).toBeGreaterThanOrEqual(4);
    // Yolu kır: sonraki öneriye geç.
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki Öneri" }));
    await expect(canvas.getByText("Mine'nin İki Test Turunu İkiye Böl")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Görevi Böl" }));
    await waitFor(() => expect(canvas.getByText("Görev Bölündü")).toBeInTheDocument(), { timeout: 3000 });
    await expect(canvas.getByText("Cmt 12 Ara")).toBeInTheDocument();
    // The workload and board views answer the same split.
    await userEvent.click(canvas.getByRole("tab", { name: "İş Yükü" }));
    await expect(canvas.getByRole("meter", { name: "Mine Tan, haftalık yük" })).toHaveAttribute("aria-valuenow", "40");
    await userEvent.click(canvas.getByRole("tab", { name: "Pano" }));
    await expect(canvas.getByRole("region", { name: "Bu Hafta Biten" })).toBeInTheDocument();
  },
};
