import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { QuoteWall } from "./_quote-wall";

const meta = {
  title: "Ekranlar/Görüş Duvarı",
  id: "sample-quote-wall",
  component: QuoteWall,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <main className="min-h-dvh bg-page text-body">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Serbest yükseklikte üç sütun; sütunlar aynı çizgide biter. Telefonda ilk beş görüş ve devamı butonla. Görüşler örnektir.\n\nBileşenler: `avatar`, `Button`." } },
  },
} satisfies Meta<typeof QuoteWall>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

const short = (id: string, text: string, name: string) => ({ id, text, name, role: "Örnek İşletme" });

export const Few: Story = {
  name: "İki Görüş",
  args: { quotes: [short("1", "Randevular artık karışmıyor.", "Derya Aksoy"), short("2", "Kurulumu öğle arasında bitirdim.", "Onur Şahin")] },
};

export const Three: Story = {
  name: "Üç Görüş",
  args: {
    quotes: [
      short("1", "Tamam.", "Derya Aksoy"),
      short("2", "Müşteri boş saati kendisi görüyor, telefon daha az çalıyor ve gün içinde işim bölünmüyor.", "Onur Şahin"),
      short("3", "Hatırlatma mesajı işe yarıyor.", "Elif Yıldırım"),
    ],
  },
};

export const Empty: Story = { name: "Görüş Yok", args: { quotes: [] } };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const before = canvas.getAllByRole("figure").length;
    await userEvent.click(canvas.getByRole("button", { name: "Daha Fazla Göster" }));
    await waitFor(() => expect(canvas.getAllByRole("figure")).toHaveLength(11));
    await expect(before).toBeLessThan(11);
    await userEvent.click(canvas.getByRole("button", { name: "Servis" }));
    await waitFor(() => expect(canvas.getAllByRole("figure")).toHaveLength(2));
  },
};
