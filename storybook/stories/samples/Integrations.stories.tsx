import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { EntegrasyonlarPage } from "./_integration";

const meta = {
  title: "Ekranlar/Entegrasyonlar",
  id: "sample-integrations",
  component: EntegrasyonlarPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Entegrasyon sayfası: kart ızgarası, izinli bağlama penceresi, bağlı kartın ayrıntı paneli.\n\nBileşenler: `integration-card`, `permission-list`, `dialog`, `sheet`, `dropdown-menu`, `tabs`, `switch`, `select`, `toast`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof EntegrasyonlarPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Varsayılan hikaye hiçbir durumu değiştirmez: açılışta bildirim yok, "Bağlı 5" hep aynı. */
export const Grid: Story = {
  name: "Izgara",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Entegrasyonlar" })).toBeInTheDocument();
    await expect(canvas.getByRole("tab", { name: "Bağlı 5" })).toBeInTheDocument();
  },
};

export const Connect: Story = {
  tags: ["!autodocs"],
  name: "Bağlama Akışı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Entegrasyonlar" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Kargo Uygulamasını Bağla" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(within(dialog).getByText("Sipariş ve alıcıları okur")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Kargo ile Bağlan" }));
    // Kart bağlı olur: "Kargo Uygulamasını Bağla" butonu kalkar, bildirim çıkar.
    await waitFor(() => expect(canvas.queryByRole("button", { name: "Kargo Uygulamasını Bağla" })).toBeNull());
    await expect(await within(canvasElement.ownerDocument.body).findByText("Kargo Bağlandı")).toBeInTheDocument();
  },
};

export const Detail: Story = {
  name: "Ayrıntı Paneli",
  args: { initialDetail: "sohbet" },
  /* Açık yan panel `fixed`: satır içinde bütün belge sayfasını örterdi. */
  parameters: { docs: { story: { inline: false, height: "720px" } } },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const panel = await body.findByRole("dialog");
    await expect(within(panel).getByRole("button", { name: /Bağlantıyı Kes/ })).toBeInTheDocument();
    await userEvent.click(within(panel).getByRole("tab", { name: "Olaylar" }));
    await expect(within(panel).getByRole("switch", { name: /Yeni Ücretli Abone/ })).toBeChecked();
  },
};
