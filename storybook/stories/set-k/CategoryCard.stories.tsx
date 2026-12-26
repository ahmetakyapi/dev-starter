import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CreditCard, Mail, Rocket, ShieldCheck, Users, Zap } from "lucide-react";
import { expect, within } from "storybook/test";
import { CategoryCard, CategoryGrid } from "@/components/ui/category-card";

// What each tile leads to, on the same page.
const ARTICLES = [
  ["baslangic", "Başlangıç", ["Çalışma alanını kurma", "Ekibi davet etme", "İlk talebi yanıtlama"]],
  ["eposta", "E-posta ve Teslimat", ["Alan adını doğrulama", "Gelen kutusunu eşleştirme", "Geri dönen iletiler"]],
  ["ekip", "Ekip ve Yetkiler", ["Rolleri anlama", "Daveti yeniden gönderme", "Erişimi kaldırma"]],
  ["odeme", "Ödeme ve Faturalar", ["Planı değiştirme", "Faturayı indirme", "Vergi bilgileri"]],
  ["otomasyon", "Otomasyonlar", ["İlk tetikleyici", "Koşul ekleme", "Çalışma günlüğü"]],
  ["guvenlik", "Hesap ve Güvenlik", ["İki adımlı doğrulama", "Açık oturumlar", "Verileri dışa aktarma"]],
] as const;

const meta = {
  title: "Bileşenler/Gezinme/Kategori Kartı",
  id: "category-card",
  component: CategoryCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Yardım merkezi ve kaynak kütüphanesi konu karosu: yumuşak renkli ikon karosu, başlık, açıklama, \"12 makale →\". Kartın tamamı tek bağlantıdır (gerilmiş bağlantı); ekran okuyucu bağlantı adını \"Başlangıç\", açıklamasını \"12 makale\" diye okur.",
      },
    },
  },
  args: { href: "#", title: "Başlangıç", description: "İlk kurulum", meta: "12 makale", icon: <Rocket />, tone: "chart-3" },
  render: () => (
    <div className="w-[min(100vw-2rem,56rem)]">
      <CategoryGrid>
        <CategoryCard href="#baslangic" title="Başlangıç" description="Çalışma alanını kur, ekibi ekle ve ilk talebi yanıtla." meta="12 makale" icon={<Rocket />} tone="chart-3" />
        <CategoryCard href="#eposta" title="E-posta ve Teslimat" description="Alan adı, doğrulama ve gelen kutusu eşleştirme." meta="18 makale" icon={<Mail />} tone="chart-2" />
        <CategoryCard href="#ekip" title="Ekip ve Yetkiler" description="Rol, davet ve erişim ayarları." meta="14 makale" icon={<Users />} tone="success" />
        <CategoryCard href="#odeme" title="Ödeme ve Faturalar" description="Planlar, faturalar ve vergi bilgileri." meta="11 makale" icon={<CreditCard />} tone="warning" />
        <CategoryCard href="#otomasyon" title="Otomasyonlar" description="Tetikleyici ve koşullarla tekrarlayan işleri devret." meta="9 makale" icon={<Zap />} tone="primary" />
        <CategoryCard href="#guvenlik" title="Hesap ve Güvenlik" description="Oturum, iki adımlı doğrulama ve veri dışa aktarma." meta="10 makale" icon={<ShieldCheck />} tone="danger" />
      </CategoryGrid>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map(([id, title, articles]) => (
          <section key={id} id={id} className="scroll-mt-4 rounded-xl bg-overlay p-4 shadow-raised target:ring-2 target:ring-primary">
            <h2 className="text-base font-semibold text-strong">{title}</h2>
            <ul className="mt-2 grid gap-1.5 text-small text-muted">
              {articles.map((article) => (
                <li key={article}>{article}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  ),
} satisfies Meta<typeof CategoryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Yardım Kategorileri",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Başlangıç" });
    await expect(link).toHaveAttribute("href", "#baslangic");
    await expect(link).toHaveAccessibleDescription("12 makale");
    await expect(canvas.getAllByRole("link")).toHaveLength(6);
    await expect(canvasElement.querySelector("#baslangic")).toHaveTextContent("Ekibi davet etme");
  },
};
