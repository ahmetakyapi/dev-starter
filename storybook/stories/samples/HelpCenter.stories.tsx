import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { YardimMerkeziPage } from "./_help";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Ekranlar/Yardım Merkezi",
  id: "sample-help-center",
  component: YardimMerkeziPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Yardım merkezi: yazdıkça süzen arama, kategori kartları, popüler makaleler ve sistem durumu.\n\nBileşenler: `category-card`, `status-list`, `search-field`, `chip`, `badge`, `app-shell`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof YardimMerkeziPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  name: "Ana Sayfa",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Yardım Merkezi" })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Başlarken" })).toHaveAttribute("href", "#kategori-baslangic");
    await expect(canvas.getAllByText("Tüm Sistemler Çalışıyor").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: /Alan Adın için DKIM/ }));
    const article = within(await screen.findByRole("dialog", { name: /DKIM/ }));
    await userEvent.click(article.getByRole("button", { name: "Hayır" }));
    await userEvent.click(article.getByRole("button", { name: "Destekle Konuş" }));
    const chat = within(await screen.findByRole("dialog", { name: "Canlı Sohbet" }));
    await userEvent.type(chat.getByRole("textbox", { name: "Mesajın" }), "DNS kaydı görünmüyor{Enter}");
    await userEvent.click(chat.getByRole("button", { name: "Mesajı Gönder" }));
    // The first send fails; the retry succeeds.
    await userEvent.click(await chat.findByRole("button", { name: "Yeniden Dene" }, { timeout: 3000 }));
    await expect(await chat.findByText(/Talep numaran/, {}, { timeout: 3000 })).toBeInTheDocument();
  }),
};

export const Search: Story = {
  tags: ["!autodocs"],
  name: "Arama Süzer",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("searchbox", { name: "Yardım Ara" });
    await userEvent.type(box, "dkim");
    await waitFor(() => expect(canvas.getByRole("heading", { level: 2, name: "1 Sonuç" })).toBeInTheDocument());
    // The answer itself appears under the search box, before any click.
    await expect(canvas.getByRole("article", { name: "Hızlı Yanıt" })).toHaveTextContent("DNS");
    // Arama sürerken kategori kartları gizlenir.
    await expect(canvas.queryByRole("link", { name: "Başlarken" })).toBeNull();
  },
};
