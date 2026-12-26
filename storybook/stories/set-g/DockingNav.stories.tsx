import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {  } from "storybook/test";
import { DockingNav } from "@/components/ui/docking-nav";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Gezinme/Yapışan Menü",
  id: "docking-nav",
  component: DockingNav,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "520px" },
      description: {
        component:
          "Sayfanın başında üstten boşluklu tam yuvarlak hap; kaydırınca üst kenara yapışır, üst köşeleri düzleşir, gölgesi derinleşir. Opak: görsel zeminli kahramanda okunurluk bozulmaz. Durum `useSyncExternalStore` ile boole okunur, yalnız eşikte yeniden çizilir. Telefonda bağlantılar açılan panelde; Esc kapatır, odak butona döner.",
      },
    },
  },
  args: {
    brand: <span className="text-read font-bold tracking-tight text-strong">Şerit</span>,
    links: [
      { href: "#demo", label: "Demo" },
      { href: "#fiyat", label: "Fiyat" },
      { href: "#kisayol", label: "Kısayollar" },
      { href: "#sss", label: "SSS" },
    ],
    action: <span className="inline-flex min-h-9 items-center rounded-full bg-cta px-4 text-small font-medium text-on-brand shadow-cta">İndir</span>,
  },
  render: (args) => (
    <div className="min-h-[220vh] bg-page">
      <DockingNav {...args} />
      <div className="h-72 bg-primary" />
      <p className="mx-auto max-w-xl px-4 pt-10 text-read text-soft">Aşağı kaydır: menü yukarı kayıp üst kenara oturur.</p>
      <Targets
        className="max-w-xl sm:grid-cols-1 [&>section]:min-h-72"
        items={[
          ["demo", "Demo", "Üç dakikalık turda bir listeyi içe aktarıp ilk hatırlatmayı kuruyorsun."],
          ["fiyat", "Fiyat", "Kişisel kullanım ücretsiz. Ekip planı kişi başı aylık ₺129."],
          ["kisayol", "Kısayollar", "N yeni kayıt, / arama, E arşiv. Hepsi ? ile listelenir."],
          ["sss", "SSS", "Verilerini istediğin an CSV olarak indirebilir, hesabını tek adımda silebilirsin."],
        ]}
      />
    </div>
  ),
} satisfies Meta<typeof DockingNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Kaydırarak Dene",
  play: testOnly(async ({ canvasElement }) => {
    await expectLinksLand(canvasElement);
  }),
};
