import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MulkYonetimiPage } from "./_property";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Ekranlar/Mülk ve Satıcı Yönetimi",
  id: "sample-properties",
  component: MulkYonetimiPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bina yönetimi: mülk sağlığı ve iş emirleri, satıcıların yanıt süresi ve puanı.\n\nBileşenler: `insight-callout`, `choice-chips`, `setup-card`, `track-bar-chart`, `segmented-control`, `select`, `dialog`, `badge`, `avatar`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof MulkYonetimiPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Mülkler",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Mülkler/ })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /Papatya Evleri/ })).toBeInTheDocument();
  },
};

export const AddProperty: Story = {
  name: "Mülk Ekle",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Mülk Ekle" }));
    const dialog = await body.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Mülk Adı"), "Gül Sitesi");
    await userEvent.type(within(dialog).getByLabelText("Adres"), "Gül Sokak 3");
    await userEvent.click(within(dialog).getByRole("button", { name: "Güneş Paneli" }));
    await expect(within(dialog).getByText(/güneş paneli kontrolü/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Mülk Ekle" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: /Gül Sitesi/ })).toBeInTheDocument());
  },
};

export const Vendors: Story = {
  tags: ["!autodocs"],
  name: "Satıcılar",
  args: { initialView: "saticilar" },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Satıcılar/ })).toBeInTheDocument();
    await expect(canvas.getByText("Olağan Dışı Maliyet: Limanlı Loftlar")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Satıcı Ekle" }));
    const dialog = within(await within(canvasElement.ownerDocument.body).findByRole("dialog"));
    await userEvent.type(dialog.getByLabelText("Satıcı Adı"), "Deniz Boya");
    await userEvent.click(dialog.getByRole("button", { name: "Satıcıyı Ekle" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: /Deniz Boya/, pressed: true })).toBeInTheDocument());
  }),
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Mülkler/ })).toBeInTheDocument();
    // A work order lights its place in the building, and a second press clears it.
    const pin = canvas.getByRole("button", { name: /1 numaralı iş emri/ });
    await userEvent.click(pin);
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: /^Kazan Basıncı Düşüyor/, pressed: true })).toBeInTheDocument();
    await userEvent.click(pin);
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(canvas.getByRole("radio", { name: /Riskli/ }));
    await expect(canvas.getByRole("button", { name: /Çınarlı Sitesi/ })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /Papatya Evleri/ })).toBeNull();
    // The side panel follows the filtered list.
    await userEvent.click(canvas.getByRole("radio", { name: /Sağlıklı/ }));
    await expect(canvas.queryByRole("heading", { name: "Çınarlı Sitesi" })).toBeNull();
    await expect(canvas.getByRole("heading", { name: "Dokuma Sıraevleri" })).toBeInTheDocument();
  },
};
