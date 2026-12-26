import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { OtomasyonlarPage } from "./_automations";

const meta = {
  title: "Ekranlar/Otomasyonlar",
  id: "sample-automations",
  component: OtomasyonlarPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Otomasyon panosu: kredi kullanımı, sıradaki çalışmalar ve otomasyon tablosu; dönem seçimi hepsini değiştirir.\n\nBileşenler: `stacked-bar-chart`, `schedule-list`, `meter`, `tick-meter`, `data-table`.",
      },
    },
  },
  args: { initialPeriod: "7", initialFilter: "all" },
  argTypes: {
    initialPeriod: { control: "inline-radio", options: ["7", "30", "90"] },
    initialFilter: { control: "inline-radio", options: ["all", "active", "paused"] },
  },
} satisfies Meta<typeof OtomasyonlarPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Otomasyonlar/ })).toBeInTheDocument();
  },
};

export const Paused: Story = {
  name: "Duraklatılmışlar Süzülü",
  args: { initialFilter: "paused" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Masaüstünde tablo, telefonda kayıt listesi: hangisi görünüyorsa onda yalnız iki satır kalır.
    const table = canvas.queryByRole("table", { name: "Bütün Otomasyonlar" });
    const list = canvas.queryByRole("list", { name: "Bütün Otomasyonlar" });
    if (table) await expect(within(table).getAllByRole("row")).toHaveLength(3);
    else await expect(within(list!).getAllByRole("listitem")).toHaveLength(2);
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Otomasyonlar/ })).toBeInTheDocument();
    // Dönem değişince grafiğin alt notu döner; sonunda varsayılana dönülür (hikaye "Hepsi" ve 7 günle açık kalır).
    await userEvent.click(canvas.getByRole("radio", { name: "30 Gün" }));
    await expect(canvas.getByText("Son 30 gün, otomasyona göre")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "7 Gün" }));

    await userEvent.click(canvas.getByRole("button", { name: "Yeni Otomasyon" }));
    const dialog = within(await within(canvasElement.ownerDocument.body).findByRole("dialog"));
    await userEvent.type(dialog.getByLabelText("Otomasyon Adı"), "Satış Özeti");
    await userEvent.click(dialog.getByRole("button", { name: "Oluştur" }));
    await waitFor(() => expect(canvas.getByText("6 etkin, 2 duraklatılmış")).toBeInTheDocument());
    // The dialog promises the first result here, so the new run is in the queue.
    await expect(within(canvas.getByRole("list", { name: "Sıradaki Çalışmalar" })).getByText("Satış Özeti")).toBeInTheDocument();
  },
};
