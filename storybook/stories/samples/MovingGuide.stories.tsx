import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MovingGuide } from "./_moving";
import { TASKS } from "./_moving-data";
import { IN_TEST_RUNNER } from "../_lib/testOnly";

/** Hareket azaltmada giriş 150 ms: a11y ölçümü yarı saydam anda yapılmasın. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));
const SLOW = { timeout: 3000 } as const;

const meta = {
  title: "Ekranlar/Taşınma Rehberi",
  id: "sample-moving-guide",
  component: MovingGuide,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Kurgusal taşınma yardımcısı Eşik. Ekran tek soruya cevap verir: şimdi ne yapayım? Üstte sıradaki adım, neden şimdi olduğu, ne kadar sürdüğü ve işin adını taşıyan tek birincil buton; altta sakin görev listesi. Biten iş solar, başlanamayan iş neyi beklediğini söyler, atlanan iş kaybolmaz. Uzun iş ekran başına tek soruluk akışa açılır, göndermeden önce kontrol ekranı gelir. Evden eve giden yol ilerlemeyi yüzdeyle değil yerle anlatır. Kişi ve adres örnektir.",
      },
    },
  },
} satisfies Meta<typeof MovingGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 2, name: "İnterneti Yeni Adrese Taşı" })).toBeInTheDocument();
    // The road lights one stop for each ticked task.
    await expect(canvasElement.querySelectorAll('[data-lit="true"]')).toHaveLength(2);
    await settle();
  },
};

export const InternetQuestions: Story = {
  name: "Tek Soruluk Akış",
  parameters: { docs: { description: { story: "Gün, saat, kontrol. Kontrol ekranındaki Değiştir soruya geri götürür; hikaye o soruda durur." } } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: "Nakli Başlat" }));
    await expect(await c.findByRole("heading", { level: 1, name: "İnternet Hangi Gün Bağlansın?" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Saati Seç" }));
    await c.findByRole("heading", { level: 1, name: "Hangi Saat Aralığı Uygun?" }, SLOW);
    await userEvent.click(c.getByRole("button", { name: "Bilgileri Kontrol Et" }));
    await c.findByRole("heading", { level: 1, name: "Bilgileri Kontrol Et" }, SLOW);

    await userEvent.click(c.getByRole("button", { name: "Değiştir: Gün" }));
    await c.findByRole("heading", { level: 1, name: "İnternet Hangi Gün Bağlansın?" }, SLOW);
    await expect(c.getByRole("button", { name: "Değişikliği Kaydet" })).toBeInTheDocument();
    await settle();
  },
};

export const Review: Story = {
  name: "Göndermeden Önce Kontrol",
  args: { internetStep: 2 },
};

export const RequestReceived: Story = {
  name: "Talep Alındı",
  args: { internetStep: 2 },
  parameters: { docs: { description: { story: "Günü değiştirip kaydedince yine kontrol ekranına dönülür; gönderilen talep yeni günü söyler." } } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: "Değiştir: Gün" }));
    await c.findByRole("heading", { level: 1, name: "İnternet Hangi Gün Bağlansın?" }, SLOW);
    await userEvent.click(c.getByRole("radio", { name: /4 Ocak Pazartesi/ }));
    await userEvent.click(c.getByRole("button", { name: "Değişikliği Kaydet" }));
    await c.findByRole("heading", { level: 1, name: "Bilgileri Kontrol Et" }, SLOW);

    await userEvent.click(c.getByRole("button", { name: "Talebi Gönder" }));
    await c.findByRole("heading", { level: 1, name: "Nakil Talebin Alındı" }, SLOW);
    await expect(c.getByText(/Teknisyen 4 Ocak Pazartesi günü/)).toBeInTheDocument();
    await settle();
  },
};

export const Finished: Story = {
  name: "Bitiş",
  args: { initialDone: TASKS.slice(0, -1).map((t) => t.id) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: "Kaydı Güncelledim" }));
    const heading = await c.findByRole("heading", { level: 2, name: "Yeni Evine Hoş Geldin" }, SLOW);
    await waitFor(() => expect(heading).toHaveFocus());
    await expect(c.getByText("7 iş tamam, 0 iş kaldı")).toBeInTheDocument();
    if (!IN_TEST_RUNNER) return; // A visitor stops at the state the story is named after.
    await settle();
    const [takvim] = within(canvasElement).getAllByRole("button", { name: "Takvim" });
    await userEvent.click(takvim);
    await expect(await within(canvasElement).findByRole("heading", { level: 1, name: "Takvim" })).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  args: { internetStep: 3 },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Finishing the internet flow returns to the list with the next task on the card.
    await userEvent.click(await c.findByRole("button", { name: "Sıradaki Adıma Geç" }));
    const power = await c.findByRole("heading", { level: 2, name: "Elektriği Üzerine Al" }, SLOW);
    await waitFor(() => expect(power).toHaveFocus());

    // Postponing moves the card on; the skipped task stays in the list.
    await userEvent.click(c.getByRole("button", { name: "Sonra Yap" }));
    const meters = await c.findByRole("heading", { level: 2, name: "Eski Evin Sayaçlarını Fotoğrafla" }, SLOW);
    await waitFor(() => expect(meters).toHaveFocus());
    await expect(c.getByText("Sonraya bırakıldı")).toBeInTheDocument();

    // A finished task can be undone and becomes the current one again.
    await userEvent.click(c.getByRole("button", { name: "Fotoğrafları Çektim" }));
    await expect(await c.findByText("Sayaçlar tamam.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Geri Al" }));
    await expect(await c.findByRole("button", { name: "Fotoğrafları Çektim" }, SLOW)).toBeInTheDocument();
    await settle();
  },
};
