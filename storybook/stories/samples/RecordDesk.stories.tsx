import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { KayitMasasiPage } from "./_record-desk";

const meta = {
  title: "Ekranlar/Kayıt Masası",
  id: "sample-record-desk",
  component: KayitMasasiPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "720px" },
      description: {
        component:
          "Nötr Masa yönü: yönetim paneli ve CRM için yoğun, sakin altı ekran (liste, kayıt, komut, yan panel, tema, giriş).\n\nBileşenler: `app-shell`, `workspace-switcher`, `breadcrumb`, `segmented-control`, `stat`, `data-table`, `key-value-list`, `tabs`, `detail-panel`, `timeline`, `command-palette`, `sheet`, `dialog`, `palette-switcher`, `switch`, `checkbox`, `badge`, `avatar`, `input`.",
      },
    },
  },
  args: { screen: "list", overlay: "none" },
  argTypes: {
    screen: { control: "inline-radio", options: ["list", "record", "signin"] },
    overlay: { control: "inline-radio", options: ["none", "command", "panel", "theme"] },
  },
} satisfies Meta<typeof KayitMasasiPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  name: "Liste",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Sözleşmeler" })).toBeInTheDocument();
  },
};

export const RecordDetail: Story = {
  name: "Kayıt Ayrıntısı",
  args: { screen: "record" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Yelkovan Lojistik" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki Kayıt" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Kırlangıç Yazılım" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Önceki Kayıt" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Yelkovan Lojistik" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Önceki Kayıt" })).toBeDisabled();
  },
};

export const CommandWindow: Story = {
  name: "Komut Penceresi",
  args: { overlay: "command" },
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Komut Penceresi" });
    const options = within(dialog).getAllByRole("option");
    await expect(options.length).toBe(11);
    await userEvent.click(within(dialog).getByRole("button", { name: "Müşteriler" }));
    await waitFor(() => expect(within(dialog).getAllByRole("option").length).toBe(3));
    await userEvent.click(within(dialog).getByRole("button", { name: "Tümü" }));
    await waitFor(() => expect(within(dialog).getAllByRole("option").length).toBe(11));
  },
};

export const SidePanel: Story = {
  name: "Yan Panel",
  args: { overlay: "panel" },
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Görünüm Ayarları" });
    await expect(within(dialog).getByRole("radio", { name: "Tam" })).toBeChecked();
    // Ayarlar listeyi gerçekten değiştirir: anahtar kapanınca sütun gider, açılınca geri gelir.
    const owner = within(dialog).getByRole("switch", { name: /Sorumlu Sütunu/ });
    await expect(screen.getByRole("columnheader", { name: "Sorumlu", hidden: true })).toBeInTheDocument();
    await userEvent.click(owner);
    await waitFor(() => expect(screen.queryByRole("columnheader", { name: "Sorumlu", hidden: true })).toBeNull());
    await userEvent.click(owner);
    await expect(await screen.findByRole("columnheader", { name: "Sorumlu", hidden: true })).toBeInTheDocument();
  },
};

export const ThemeWindow: Story = {
  name: "Tema Penceresi",
  args: { overlay: "theme" },
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Tema" });
    await expect(within(dialog).getByRole("radiogroup", { name: "Vurgu Rengi" })).toBeInTheDocument();
    await expect(within(dialog).getByRole("button", { name: "Bitti" })).toBeInTheDocument();
  },
};

export const SignIn: Story = {
  name: "Giriş",
  args: { screen: "signin" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Çalışma Alanına Giriş Yap" })).toBeInTheDocument();
    await expect(canvas.getByLabelText("E-posta")).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Sözleşmeler" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: /Riskli/ }));
    await expect(canvas.getByRole("button", { name: /Poyraz Enerji/ })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /Kırlangıç Yazılım/ })).toBeNull();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Seç: Poyraz Enerji" }));
    await expect(canvas.getByText("1 seçili")).toBeInTheDocument();
    // Hikaye ilk haline döner: açan kişi bütün listeyi görür.
    await userEvent.click(canvas.getByRole("checkbox", { name: "Seç: Poyraz Enerji" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Tümü/ }));
    await expect(canvas.getByRole("button", { name: /Kırlangıç Yazılım/ })).toBeInTheDocument();
  },
};
