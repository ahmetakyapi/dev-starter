import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { RandevuFlow } from "./_booking";

/* Pano iframe'de çoğu zaman izinsiz: kopyalama sonucu bilinen bir taklitle sınanır. */
function mockClipboard() {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } });
  return () => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  };
}

/** Hareket azaltmada giriş 150 ms: a11y ölçümü yarı saydam anda yapılmasın. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));

const meta = {
  title: "Ekranlar/Randevu Kurulumu",
  id: "sample-booking-setup",
  component: RandevuFlow,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: {
      description: {
        component:
          "Kurgusal randevu ürünü Uğrak'ın sekiz adımlı kurulumu ve ana sayfası. Solda adım, sağda soldaki her seçimi canlı gösteren önizleme; telefonda önizleme içeriğin altına iner, çubuk ekranın altına yapışır. Geçiş `step-flow`: birincil buton bekleyince spinner, bütün ekran 176 ms'de buğulanıp gider, yeni adımın parçaları 50 ms kademeyle buğudan çıkar, başlık aynı yerde çapraz geçer. Bağlantı kopyalanınca ve misafir saat seçince `success-bloom` dalgası. Randevu Akışı turu, 19 Aralık 2026; kişiler ve adres örnek.",
      },
    },
  },
} satisfies Meta<typeof RandevuFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Her Görüşme için Tek Bağlantı" })).toBeInTheDocument();
    await settle();
  },
};

export const AutoPlay: Story = {
  name: "Otomatik Oynat",
  tags: ["!test"],
  args: { autoplay: true },
  beforeEach: mockClipboard,
  parameters: {
    docs: {
      description: {
        story: "Akış kendi kendine yürür: sohbet oynar, ad harf harf yazılır, seçimler değişir, bağlantı kopyalanır, misafir saat seçer, ana sayfadan sonra baştan başlar. Sahte imleç yok; butonlara gerçekten basılır. Odak çalınmaz.",
      },
    },
  },
};

export const PageLive: Story = {
  name: "Sayfan Yayında",
  args: { initialStep: 6, initial: { slug: "aysedemir" } },
  beforeEach: mockClipboard,
  parameters: { docs: { description: { story: "Kopyala → buton yeşile döner ve başarı dalgası; telefonda bir saate basınca saat yeşil olur, dalga ve rezervasyon ekranı." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Sayfan Yayında" })).toBeInTheDocument();
    const copy = canvas.getByRole("button", { name: /Bağlantıyı Kopyala/ });
    await userEvent.click(copy);
    await waitFor(() => expect(canvas.getAllByRole("status").some((el) => el.textContent === "Kopyalandı")).toBe(true));
    await expect(copy.className).toContain("bg-success");

    // Misafir 10.30'u seçer: saat başarı rengine döner, sonra rezervasyon ekranı.
    const slot = canvas.getByRole("button", { name: "10.30" });
    await userEvent.click(slot);
    await expect(slot).toHaveAttribute("aria-pressed", "true");
    await expect(await canvas.findByRole("heading", { level: 1, name: "Ali İlk Görüşmeni Ayarladı" }, { timeout: 3000 })).toBeInTheDocument();
    await settle();
  },
};

export const Home: Story = {
  name: "Ana Sayfa",
  args: { initialStep: 8, initial: { slug: "aysedemir", booked: "10.30" } },
  beforeEach: mockClipboard,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Günaydın Ayşe" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Ana Sayfa" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("button", { name: "Aç" }));
    await expect(canvas.queryByRole("button", { name: "Aç" })).toBeNull();
    await settle();
  },
};

export const Hours: Story = {
  name: "Açık Saatler",
  args: { initialStep: 4, initial: { slug: "aysedemir" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Açık Saatlerini Kontrol Et" })).toBeInTheDocument();
    const preview = within(canvas.getByRole("complementary", { name: "Önizleme" }));
    const before = preview.getByText(/Açık Saat$/).textContent;
    await userEvent.click(canvas.getByRole("radio", { name: "1 Saat" }));
    await waitFor(() => expect(preview.getByText(/Açık Saat$/).textContent).not.toBe(before));
    await settle();
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Her Görüşme için Tek Bağlantı" })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Google ile Devam Et" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Bağlantını Seç" }, { timeout: 3000 })).toBeInTheDocument();
    await waitFor(() => expect(canvasElement.querySelector("[data-step-announce]")).toHaveTextContent("Adım 2 / 8"));
    await waitFor(() => expect(canvas.getByRole("heading", { level: 1, name: "Bağlantını Seç" })).toHaveFocus());

    // Yazdıkça önizleme ve "Uygun" rozeti değişir; birincil buton ancak o zaman çalışır.
    const field = canvas.getByLabelText("Bağlantı Adresi");
    await userEvent.type(field, "Ayşe Demir");
    await expect(field).toHaveValue("ayse-demir");
    const preview = within(canvas.getByRole("complementary", { name: "Önizleme" }));
    await waitFor(() => expect(preview.getByText("ayse-demir")).toBeInTheDocument());
    await expect(canvas.getByText("Uygun")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Bağlantımı Al" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Takvimini Bağla" }, { timeout: 3000 })).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole("heading", { level: 1, name: "Takvimini Bağla" })).toHaveFocus());

    // Geri: önceki adım yazılanı korur.
    await userEvent.click(canvas.getByRole("button", { name: "Geri" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Bağlantını Seç" }, { timeout: 3000 })).toBeInTheDocument();
    await expect(canvas.getByLabelText("Bağlantı Adresi")).toHaveValue("ayse-demir");
    await settle();
  },
};
