import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { EntegrasyonlarPage } from "./_integration";
import { testOnly } from "../_lib/testOnly";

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
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Entegrasyonlar" })).toBeInTheDocument();
    await expect(canvas.getByRole("tab", { name: "Bağlı 5" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Entegrasyon İste" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Entegrasyon İste" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Uygulama Adı" }), "Harita");
    await userEvent.click(dialog.getByRole("button", { name: "İsteği Gönder" }));
    await expect(await canvas.findByText(/İstediğin uygulamalar: Harita/, {}, { timeout: 3000 })).toBeInTheDocument();
  }),
};

export const Connect: Story = {
  tags: ["!autodocs"],
  name: "Bağlama Akışı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Entegrasyonlar" })).toBeInTheDocument();
    // The flow map says what an app carries, and opens the same connect dialog.
    await userEvent.click(canvas.getByRole("button", { name: "Akışta Kargo: bağla" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(within(dialog).getByText("Sipariş ve alıcıları okur")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Kargo ile Bağlan" }));
    // Kart bağlı olur: "Kargo Uygulamasını Bağla" butonu kalkar, bildirim çıkar.
    await waitFor(() => expect(canvas.queryByRole("button", { name: "Kargo Uygulamasını Bağla" })).toBeNull());
    await expect(await within(canvasElement.ownerDocument.body).findByText("Kargo Bağlandı")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Akışta Kargo: ayrıntıları aç" })).toBeInTheDocument();
    // Badge, time line and message follow the sync switch.
    const card = within(canvas.getByRole("heading", { name: "Kargo" }).closest("article")!);
    await userEvent.click(card.getByRole("switch", { name: "Kargo: Eşitleme" }));
    await expect(card.getByText("Duraklatıldı")).toBeInTheDocument();
    await expect(card.getByText("Eşitleme kapalı")).toBeInTheDocument();
    await expect(await within(canvasElement.ownerDocument.body).findByText("Kargo Eşitlemesi Duraklatıldı")).toBeInTheDocument();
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
