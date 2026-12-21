import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MovingGuide } from "./_moving";
import { TASKS } from "./_moving-data";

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
          "Kurgusal taşınma yardımcısı Eşik. Ekran tek soruya cevap verir: şimdi ne yapayım? Üstte sıradaki adım, neden şimdi olduğu, ne kadar sürdüğü ve işin adını taşıyan tek birincil buton; altta sakin görev listesi. Biten iş solar, başlanamayan iş neyi beklediğini söyler, atlanan iş kaybolmaz. Uzun iş ekran başına tek soruluk akışa açılır, göndermeden önce kontrol ekranı gelir. Evden eve giden yol ilerlemeyi yüzdeyle değil yerle anlatır. Kararların gerekçesi `designer-eye` skill'inde. 21 Aralık 2026; kişi ve adres örnek.",
      },
    },
  },
} satisfies Meta<typeof MovingGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  name: "Etkileşimli",
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Sonra Yap: kart sıradakine geçer, atlanan listede durur; geri gelince yine açılır.
    await expect(await c.findByRole("heading", { level: 2, name: "İnterneti Yeni Adrese Taşı" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Sonra Yap" }));
    const power = await c.findByRole("heading", { level: 2, name: "Elektriği Üzerine Al" }, SLOW);
    await waitFor(() => expect(power).toHaveFocus());
    await expect(c.getByText("Sonraya bırakıldı")).toBeInTheDocument();

    // Bitirince geri alınabilir; geri alınca aynı iş yeniden sıradaki olur.
    await userEvent.click(c.getByRole("button", { name: "Aboneliği Aldım" }));
    await expect(await c.findByText("Elektrik tamam.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Geri Al" }));
    await expect(await c.findByRole("button", { name: "Aboneliği Aldım" }, SLOW)).toBeInTheDocument();
    await settle();
  },
};

export const InternetQuestions: Story = {
  name: "Tek Soruluk Akış",
  parameters: { docs: { description: { story: "Gün, saat, kontrol, gönder. Kontrol ekranındaki Değiştir, düzeltmeden sonra yine kontrol ekranına döner." } } },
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
    await userEvent.click(c.getByRole("radio", { name: /4 Ocak Pazartesi/ }));
    await userEvent.click(c.getByRole("button", { name: "Değişikliği Kaydet" }));
    await c.findByRole("heading", { level: 1, name: "Bilgileri Kontrol Et" }, SLOW);

    await userEvent.click(c.getByRole("button", { name: "Talebi Gönder" }));
    await c.findByRole("heading", { level: 1, name: "Nakil Talebin Alındı" }, SLOW);
    await expect(c.getByText(/Teknisyen 4 Ocak Pazartesi günü/)).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Sıradaki Adıma Geç" }));
    await expect(await c.findByRole("heading", { level: 2, name: "Elektriği Üzerine Al" }, SLOW)).toBeInTheDocument();
    await settle();
  },
};

export const Review: Story = {
  name: "Göndermeden Önce Kontrol",
  args: { internetStep: 2 },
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
    await settle();
  },
};
