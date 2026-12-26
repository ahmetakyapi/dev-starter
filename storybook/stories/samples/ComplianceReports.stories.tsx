import { testOnly } from "../_lib/testOnly";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { UyumRaporlariPage } from "./_compliance-report";

const meta = {
  title: "Ekranlar/Uyum Raporları",
  id: "sample-compliance",
  component: UyumRaporlariPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Kira uyum raporu: dönem seçici bütün ölçüleri, grafikleri ve dışa aktarmayı birlikte değiştirir.\n\nBileşenler: `date-range-presets`, `tick-meter`, `track-bar-chart`, `insight-callout`, `record-list`, `notice-deck`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof UyumRaporlariPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Rapor",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Uyum Raporları/ })).toBeInTheDocument();
    await expect(canvas.getByText("14/15")).toBeInTheDocument();
    await expect(canvas.getByRole("meter", { name: "Zamanında Bildirim Oranı" })).toBeInTheDocument();
    // Picking a notice on the calendar opens its letter.
    const envelope = canvas.getByRole("button", { name: /Tahliye İhtarı, Tuz Sokak/ });
    await userEvent.click(envelope);
    await expect(envelope).toHaveAttribute("aria-pressed", "true");
    await expect(within(canvas.getByRole("article", { name: "Seçili Bildirim" })).getByText("Tuz Sokak 8, 2A")).toBeInTheDocument();
    // Sending it counts everywhere: the type's rate and the sidebar.
    await userEvent.click(canvas.getByRole("button", { name: /Kira Artış Bildirimi, Çınarlı/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Gönder" }));
    await expect(await canvas.findByText("15/16")).toBeInTheDocument();
    await expect(canvas.queryByRole("region", { name: "Bildirim Uyarısı" })).toBeNull();
  }),
};

export const Period: Story = {
  tags: ["!autodocs"],
  name: "Dönem Değişir",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: /Son 30 Gün/ }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("radio", { name: "Son 90 Gün" }));
    await waitFor(() => expect(canvas.getByText("41/45")).toBeInTheDocument());

    await userEvent.click(canvas.getByRole("button", { name: "Listeyi Aç" }));
    await userEvent.click(await body.findByRole("button", { name: "Tuz Sokak 8, 5C için Tescil Et" }));
    await waitFor(() => expect(canvas.getByText("6 boşluk hâlâ açık")).toBeInTheDocument());
  },
};

export const Notice: Story = {
  tags: ["!autodocs"],
  name: "Süre Uyarısı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = await canvas.findByRole("region", { name: "Bildirim Uyarısı" });
    await expect(within(region).getByText("Bildirim Cuma Günü Doluyor")).toBeInTheDocument();
    await userEvent.click(within(region).getByRole("button", { name: /kapat/ }));
    await waitFor(() => expect(canvas.queryByRole("region", { name: "Bildirim Uyarısı" })).toBeNull());
  },
};
