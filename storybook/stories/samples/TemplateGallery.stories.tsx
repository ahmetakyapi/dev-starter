import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { SablonGalerisiPage } from "./_template";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Ekranlar/Şablon Galerisi",
  id: "sample-templates",
  component: SablonGalerisiPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Hazır akış şablonları: öne çıkanlar, çip ve aramayla süzme, karta basınca adım adım ayrıntı.\n\nBileşenler: `app-shell`, `requirement-list`, `dialog`, `chip`, `search-field`, `select`, `badge`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof SablonGalerisiPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Varsayılan hikaye hiçbir süzgeç bırakmaz: "Hepsi" açık ve bütün şablonlar ızgarada. */
export const Gallery: Story = {
  name: "Galeri",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Şablonlar" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { pressed: true, name: /^Hepsi/ })).toBeInTheDocument();
    // The flow drawn on a card runs from its button, without opening the card.
    const play = canvas.getAllByRole("button", { name: "Akışı Oynat" })[0];
    await userEvent.click(play);
    await expect(play.parentElement!.querySelector("[data-run]")?.getAttribute("data-run")).not.toBe("0");
    await expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Akış Oluştur" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Akış Oluştur" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Akış Adı" }), "Stok Uyarısı");
    await userEvent.click(dialog.getByRole("button", { name: "Akışı Oluştur" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Akış Oluştur" })).toBeNull(), { timeout: 3000 });
    await userEvent.click(canvas.getByRole("link", { name: /Akışlar/ }));
    await expect(await canvas.findByRole("button", { name: /Stok Uyarısı/ })).toBeInTheDocument();
  }),
};

export const Filtered: Story = {
  tags: ["!autodocs"],
  name: "Kategori Süzülü",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { level: 1, name: "Şablonlar" });
    // Kategori süzgeci: Destek'te tek şablon.
    await userEvent.click(canvas.getByRole("button", { pressed: false, name: /^Destek/ }));
    await expect(canvas.getAllByRole("heading", { level: 3, name: /Destek Talebini Etiketle/ }).length).toBeGreaterThan(0);
    await expect(canvas.queryByRole("heading", { level: 3, name: /Toplantı Notlarından/ })).toBeNull();
  },
};

export const Detail: Story = {
  tags: ["!autodocs"],
  name: "Ayrıntı Penceresi",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { level: 1, name: "Şablonlar" });
    // Kartın başlık butonu kartın tamamını kaplar.
    await userEvent.click(canvas.getAllByRole("button", { name: /Faturayı Yakala/ })[0]);
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(within(dialog).getByText("Adımlar")).toBeInTheDocument();
    await expect(within(dialog).getByText(/hepsi bağlanınca şablon kullanılabilir/)).toBeInTheDocument();
    // Eksik varken asıl eylem bağlantıyı kurmaktır; "Şablonu Kullan" henüz yok.
    await expect(within(dialog).getByRole("button", { name: "Sohbet Bağlantısını Kur" })).toBeEnabled();
    await expect(within(dialog).queryByRole("button", { name: /Şablonu Kullan/ })).toBeNull();
    // Eksik bağlantı bağlanınca özet güncellenir, "Şablonu Kullan" açılır.
    await userEvent.click(within(dialog).getByRole("button", { name: /^Sohbet Uygulamasını Bağla$/ }));
    await waitFor(() => expect(within(dialog).getByText("Bütün bağlantılar hazır.")).toBeInTheDocument());
    await expect(within(dialog).getByRole("button", { name: /Şablonu Kullan/ })).toBeEnabled();
  },
};
