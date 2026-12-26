import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Check } from "lucide-react";
import { DockingNav } from "@/components/ui/docking-nav";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { testOnly } from "../_lib/testOnly";

const TASKS = [
  ["09.00", "Teklifi gönder", true],
  ["11.30", "Kapak fotoğrafını seç", false],
  ["15.00", "Fiyat listesini onayla", false],
] as const;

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
      <div className="bg-primary-wash px-4 pt-24 pb-8 text-center">
        <p className="text-heading font-semibold tracking-tight text-strong">Günün İşi Tek Şeritte</p>
        <ul className="mx-auto mt-5 grid max-w-sm gap-2 text-left">
          {TASKS.map(([time, task, done]) => (
            <li key={task} className="flex items-center gap-3 rounded-lg bg-overlay px-3 py-2.5 text-base shadow-raised">
              <span className="w-11 text-small text-muted tabular-nums">{time}</span>
              <span className={done ? "flex-1 text-muted line-through" : "flex-1 text-strong"}>{task}</span>
              {done ? <Check aria-label="Bitti" className="size-4 text-success" /> : null}
            </li>
          ))}
        </ul>
      </div>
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
