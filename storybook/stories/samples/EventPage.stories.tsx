import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { EventPage } from "./_event-page";

const meta = {
  title: "Ekranlar/Etkinlik Sayfası",
  id: "sample-event-page",
  component: EventPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Tek günlük konferans sayfası: önce tarih ve yer, saati seçtikçe ışığı değişen liman afişi, iki salondan \"Benim Günüm\" kurulan program, konuşmacılar, ulaşım, bilet seçimi ve sorular.\n\nBileşenler: `avatar`, `option-cards`, `input`, `accordion`, `Button`." } },
  },
} satisfies Meta<typeof EventPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const SoldOut: Story = { name: "Tükendi", args: { state: "soldOut" } };

export const Live: Story = { name: "Etkinlik Sürüyor", args: { state: "live" } };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  args: { state: "soldOut" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Bekleme Listesine Katıl" }));
    await expect(canvas.getByText("E-posta adresini ad@alan.example biçiminde yaz.")).toBeInTheDocument();
    await userEvent.type(canvas.getByRole("textbox", { name: "E-posta Adresin" }), "deniz@ornek.example");
    await userEvent.click(canvas.getByRole("button", { name: "Bekleme Listesine Katıl" }));
    await waitFor(() => expect(canvas.getByText(/Listedesin/)).toBeInTheDocument());
  },
};
