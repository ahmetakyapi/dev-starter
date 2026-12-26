import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { expect, userEvent, within } from "storybook/test";
import { SearchTrail, type SearchStep } from "@/components/ui/search-trail";
import { testOnly } from "../_lib/testOnly";

const STEPS: SearchStep[] = [
  {
    id: "1",
    where: "Web",
    query: "ekipler bileşen kütüphanesine ne kadar öder",
    count: 5,
    status: "done",
    sources: [
      { title: "Bileşen Kütüphanesi Fiyatları", domain: "fiyat.ornek.example", href: "#kaynak-fiyat" },
      { title: "Tasarım Sistemi Bütçesi", domain: "butce.ornek.example", href: "#kaynak-butce" },
      { title: "Lisans Türleri", domain: "lisans.ornek.example" },
      { title: "Ekip Planları Karşılaştırması", domain: "plan.ornek.example" },
      { title: "Açık Kaynak mı Ücretli mi", domain: "acik.ornek.example" },
      { title: "Satın Alma Notları", domain: "not.ornek.example" },
    ],
  },
  { id: "2", where: "Forum", query: "tasarım sistemi fiyatlandırması deneyimleri", count: 7, unit: "gönderi", status: "done" },
  { id: "3", where: "Belgeler", query: "React bileşen lisansı ticari kullanım", status: "running" },
];

const meta = {
  title: "Bileşenler/Yapay Zeka/Arama İzi",
  id: "search-trail",
  component: SearchTrail,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Araştıran ajanın nerelere baktığının kaydı: rayda sorgular, nerede arandığı çipi, sonuç sayısı ve o aramanın açtığı kaynakların üst üste binen site işaretleri. Süren sorgu parıldar, altta süre sayar; bitince toplam süre okunur. `tool-call` tek çağrıyı, `citations` yanıttaki kaynağı gösterir; bu bileşen aramanın kendisini.",
      },
    },
  },
  args: { steps: STEPS, status: "running", elapsed: 7.6 },
  // Sohbet sütunu genişliği: kayıt yanıtın içinde durur.
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
        <Targets
          className="px-0 sm:grid-cols-1"
          items={[
            ["kaynak-fiyat", "Bileşen Kütüphanesi Fiyatları", "Kişi başı yıllık lisans 79 ile 299 dolar arasında; ekip paketleri beş kişiden başlıyor."],
            ["kaynak-butce", "Tasarım Sistemi Bütçesi", "Küçük ekiplerde ilk yılın en büyük kalemi bakım: haftada yaklaşık bir gün."],
          ]}
        />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchTrail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {
  name: "Sürüyor",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Aranıyor" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("Aranıyor: React bileşen lisansı ticari kullanım");
    const sources = canvas.getByRole("button", { name: /Kaynaklar/ });
    await userEvent.click(sources);
    await expect(sources).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: "Bileşen Kütüphanesi Fiyatları" })).toBeVisible();
    await expectLinksLand(canvasElement);
  }),
};

export const Done: Story = {
  name: "Tamamlandı",
  args: {
    status: "done",
    elapsed: 9.2,
    steps: [...STEPS.slice(0, 2), { ...STEPS[2], status: "done", count: 4, unit: "sayfa" }],
  },
  // Test only: a visitor sees the state the story is named after.
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Tamamlandı, 9,2 saniye");
    const head = canvas.getByRole("button", { name: "3 arama yapıldı" });
    await userEvent.click(head);
    await expect(head).toHaveAttribute("aria-expanded", "false");
  }),
};

export const WithError: Story = {
  name: "Okuma ve Hata",
  args: {
    status: "done",
    elapsed: 4.1,
    steps: [
      { id: "1", kind: "read", query: "Fiyat sayfası (lisans koşulları)", status: "done" },
      { id: "2", where: "Web", query: "lisans iade politikası", status: "error" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "1 arama yapıldı" })).toBeVisible();
    await expect(canvas.getByText("Yanıt Alınamadı")).toBeVisible();
  },
};
