import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BellRing, CloudUpload, FolderSync, ScanLine, ShieldCheck, Users } from "lucide-react";
import { expect, within } from "storybook/test";
import { DeviceFrame } from "@/components/ui/device-frame";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { CardListScreen } from "./_screens";

const LEFT = (
  <>
    <FlankCard icon={<ScanLine />} title="Tek Dokunuşla Tarama">
      Kartı kameraya tut; ad, unvan ve telefon kendi alanına yerleşir.
    </FlankCard>
    <FlankCard icon={<FolderSync />} title="Rehberle Eşitleme">
      Okunan kişi telefon rehberine ve iş takvimine aynı anda düşer.
    </FlankCard>
    <FlankCard icon={<BellRing />} title="Takip Hatırlatması">
      Fuardan üç gün sonra, kiminle konuşacağını sen sormadan söyler.
    </FlankCard>
  </>
);

const RIGHT = (
  <>
    <FlankCard icon={<Users />} title="Ekip Kartlığı">
      Satış ekibi aynı listeyi görür; kimin kimle tanıştığı karışmaz.
    </FlankCard>
    <FlankCard icon={<CloudUpload />} title="Dışa Aktarma">
      Liste tek dosya olarak tabloya ya da müşteri sistemine geçer.
    </FlankCard>
    <FlankCard icon={<ShieldCheck />} title="Cihazda Okuma">
      Kart görüntüsü telefondan çıkmaz; okuma cihazın kendisinde yapılır.
    </FlankCard>
  </>
);

function Section({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="flank-baslik" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <h2 id="flank-baslik" className="mx-auto mb-12 max-w-2xl text-center text-display font-semibold tracking-tight text-balance text-strong">
        Kartvizit Çantada Kalmasın
      </h2>
      {children}
    </section>
  );
}

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Kanatlı Vitrin",
  id: "flank-showcase",
  component: FlankShowcase,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Hizmet ya da özellik bölümü: ortada tek bir görsel (telefon maketi, ürün çizimi), iki yanında üst üste dizilmiş özellik kartları (tipik 3 + 3). Kart yumuşak köşeli yüzey, kıl halka, soluk ikon, başlık ve iki üç satırlık açıklama; ağır gölge yok. `md` altında görsel üste çıkar, kartlar tek ya da iki sütun. İki `ul`, kart `li`; görsel `mediaLabel` yoksa süs. `glow` görselin arkasına birincil renkten yumuşak ışık. Sunucu bileşeni. Işıltı turundan (yalnız dil ve davranış).",
      },
    },
  },
  args: {
    label: "Kartlık Özellikleri",
    left: LEFT,
    right: RIGHT,
    glow: true,
    media: (
      <DeviceFrame size={260}>
        <CardListScreen />
      </DeviceFrame>
    ),
  },
  render: (args) => (
    <Section>
      <FlankShowcase {...args} />
    </Section>
  ),
} satisfies Meta<typeof FlankShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Telefon Ortada",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Kartlık Özellikleri" });
    const lists = within(group).getAllByRole("list");
    await expect(lists).toHaveLength(2);
    await expect(within(lists[0]).getAllByRole("listitem")).toHaveLength(3);
    await expect(within(lists[1]).getAllByRole("listitem")).toHaveLength(3);
    await expect(within(group).getAllByRole("heading", { level: 3 })).toHaveLength(6);
    // Görsel adsızsa süs: ağaçta yok.
    await expect(group.querySelector(".ui-device")?.closest("[aria-hidden]")).not.toBeNull();
  },
};

export const Labeled: Story = {
  name: "Adlı Görsel ve Işıksız",
  args: { glow: false, mediaLabel: "Kartlık uygulaması, kayıtlı kartlar listesi" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("figure", { name: "Kartlık uygulaması, kayıtlı kartlar listesi" })).toBeInTheDocument();
    await expect(canvasElement.querySelector(".ui-flank-glow")).toBeNull();
  },
};

export const Short: Story = {
  name: "İki Artı İki",
  args: {
    left: (
      <>
        <FlankCard icon={<ScanLine />} title="Tek Dokunuşla Tarama">Kartı kameraya tut; alanlar kendiliğinden dolar.</FlankCard>
        <FlankCard icon={<BellRing />} title="Takip Hatırlatması">Kiminle konuşacağını üç gün sonra söyler.</FlankCard>
      </>
    ),
    right: (
      <>
        <FlankCard icon={<Users />} title="Ekip Kartlığı">Satış ekibi aynı listeyi görür.</FlankCard>
        <FlankCard icon={<ShieldCheck />} title="Cihazda Okuma">Kart görüntüsü telefondan çıkmaz.</FlankCard>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("listitem")).toHaveLength(4);
  },
};
