import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BookOpen, CalendarDays, Inbox, ListChecks, Newspaper, Sparkles } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MorphNav, MorphNavGrid } from "@/components/ui/morph-nav";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Gezinme/Dönüşen Menü",
  id: "morph-nav",
  component: MorphNav,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "480px" },
      description: {
        component:
          "Hap menüde bir başlığın üzerine gelince altında TEK bir kabuk açılır; başlıklar arasında gezerken aynı kabuk yeni panelin boyuna esner, içerik buğulanarak yön yön geçer, başlıkların arkasında vurgu karosu kayar. Menü rolü yok: `nav` + `aria-expanded`; ↓ panele iner, Esc kapatır ve odağı başlığa döndürür, kapalı paneller `inert`. Telefonda menü butonu bütün grupları alt alta açar.",
      },
    },
  },
  args: {
    brand: <span className="text-read font-bold tracking-tight text-strong">Pusula</span>,
    items: [
      {
        label: "Ürün",
        content: (
          <MorphNavGrid
            links={[
              { href: "#gelen", title: "Gelen Kutusu", description: "Bütün talepler tek listede", icon: Inbox },
              { href: "#gorev", title: "Görevler", description: "Talepten doğan işler", icon: ListChecks },
              { href: "#takvim", title: "Takvim", description: "Toplantı ve teslim tarihleri", icon: CalendarDays },
              { href: "#asistan", title: "Asistan", description: "Özet ve taslak yanıt", icon: Sparkles },
            ]}
          />
        ),
      },
      {
        label: "Kaynaklar",
        content: (
          <MorphNavGrid
            links={[
              { href: "#rehber", title: "Rehber", description: "Kurulumdan ilk yanıta", icon: BookOpen },
              { href: "#gunluk", title: "Günlük", description: "Sürüm Notları", icon: Newspaper },
            ]}
            feature={
              <a href="#surum" className="grid h-full content-end gap-1 rounded-xl bg-surface p-4">
                <span className="text-small text-muted">Yeni</span>
                <span className="text-base font-semibold text-strong">Toplu Kurallar Geldi</span>
              </a>
            }
          />
        ),
      },
      { label: "Fiyat", href: "#fiyat" },
    ],
    action: <span className="inline-flex h-10 items-center rounded-full bg-cta px-4 text-base font-semibold text-on-brand shadow-cta">Başla</span>,
  },
  render: (args) => (
    <div className="min-h-[28rem] bg-page px-4 pt-6">
      <MorphNav {...args} />
      <Targets
        className="px-0 pt-80"
        items={[
          ["gelen", "Gelen Kutusu", "Bugün 14 yeni talep var; 3 tanesi yanıt bekliyor."],
          ["gorev", "Görevler", "Talepten açılan 8 iş sürüyor, 2 tanesi bu hafta teslim."],
          ["takvim", "Takvim", "Perşembe 14.00 müşteri görüşmesi, cuma sürüm günü."],
          ["asistan", "Asistan", "Uzun yazışmayı üç satıra indirir, yanıt taslağı çıkarır."],
          ["rehber", "Rehber", "Kurulumdan ilk yanıta altı adım, toplam on dakika."],
          ["gunluk", "Günlük", "Sürüm 2.4: panolarda çoklu seçim ve toplu taşıma."],
          ["surum", "Toplu Kurallar", "Seçtiğin taleplere etiket, sorumlu ve öncelik tek seferde yazılır."],
          ["fiyat", "Fiyat", "Üç kişiye kadar ücretsiz. Sonrası kişi başı aylık ₺189."],
        ]}
      />
    </div>
  ),
} satisfies Meta<typeof MorphNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Üzerine Gel",
  play: testOnly(async ({ canvasElement }) => {
    await expectLinksLand(canvasElement);
  }),
};

export const MobileMenu: Story = {
  name: "Telefon Menüsü",
  tags: ["!autodocs"],
  globals: { viewport: { value: "mobile2", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const openMenu = async () => {
      await userEvent.click(await canvas.findByRole("button", { name: "Menüyü Aç" }));
      return canvas.findByRole("link", { name: "Fiyat" });
    };
    // Escape: menü kapanır, odak menü butonuna döner.
    (await openMenu()).focus();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Menüyü Aç" })).toHaveFocus();
    // Sayfa içi bağlantı: menü kapanır (düz bağlantı ve grup içindeki). Gezinme durdurulur:
    // test çerçevesinin adresi değişirse koşucu bağlantısını kaybeder.
    const stay = (event: Event) => event.preventDefault();
    window.addEventListener("click", stay);
    await userEvent.click(await openMenu());
    await waitFor(() => expect(canvas.queryByRole("link", { name: "Fiyat" })).toBeNull());
    await openMenu();
    await userEvent.click(canvas.getByRole("link", { name: /^Rehber/ }));
    await waitFor(() => expect(canvas.queryByRole("link", { name: "Fiyat" })).toBeNull());
    window.removeEventListener("click", stay);
  },
};

/** The menu open, as a visitor meets it: every group and its links at once. */
export const OpenMenu: Story = {
  name: "Açık Menü",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.queryByRole("button", { name: "Menüyü Aç" }) ?? canvas.getByRole("button", { name: "Ürün" });
    // A DOM click leaves focus where it is: the gallery picture blurs the focused element, which would close the menu.
    trigger.click();
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
  },
};
