import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight } from "lucide-react";
import { expect, within } from "storybook/test";
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { expectLinksLand, Targets } from "../_lib/Targets";
import { AppIcon, AppraiseScreen, CardListScreen, ICONS, RoutineScreen, ScanScreen } from "./_screens";

function Cta({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cta px-6 text-base font-medium text-on-brand shadow-cta">
      {children} <ArrowRight aria-hidden className="size-4" />
    </a>
  );
}

const CASES: Record<string, readonly [string, string]> = {
  "#kartlik": ["Kartlık Vakası", "Sorun: kartvizitler çekmecede kayboluyordu. Çözüm: tek dokunuşla tarama ve rehbere yazma. Altı haftada yayında."],
  "#cilt-defteri": ["Cilt Defteri Vakası", "Sorun: rutin ikinci haftada bırakılıyordu. Çözüm: sabah ve akşam iki adımlık liste, kaçan güne ceza yok."],
  "#antika-goz": ["Antika Göz Vakası", "Sorun: pazarda eşyanın dönemi bilinmiyordu. Çözüm: fotoğraftan dönem tahmini ve benzer satış kayıtları."],
};

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Vaka Çalışması Kartı",
  id: "case-study-card",
  component: CaseStudyCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Uygulama ya da ürün portfolyosunda tek işin büyük kartı: simge, ürün adı, kalın sonuç cümlesi, kısa açıklama, kıl çizgilerle ayrılmış ölçüm satırı (puan beş yıldızla, `aria-label=\"5 üzerinden 4,6\"`), eylem; yanında `FannedShots` ile üst üste dizilmiş ekranlar. `reverse` görseli sola alır. Telefonda görsel üstte, ölçümler 2 × 2 ve çizgisiz. Doğrulanamayan sayı `sample` ile \"ÖRNEK\" künyesi taşır (guides/08). Sunucu bileşeni. Işıltı turu.",
      },
    },
  },
  render: function Render(args) {
    const href = (args.action as { props?: { href?: string } } | undefined)?.props?.href ?? "";
    const [title, text] = CASES[href] ?? [];
    return (
      <>
        <CaseStudyCard {...args} />
        {title ? <Targets className="sm:grid-cols-1" items={[[href.slice(1), title, text]]} /> : null}
      </>
    );
  },
  args: {
    icon: <AppIcon>{ICONS.kartlik}</AppIcon>,
    name: "Kartlık",
    result: "İlk Ayda 12.400 İndirme",
    description: "Fuarda toplanan kartvizitleri tek dokunuşla rehbere aktaran uygulama. Okuma cihazda yapılır; kart görüntüsü telefondan çıkmaz.",
    metrics: [
      { value: "12.400", label: "İlk Ay İndirme" },
      { value: "4,6", stars: 4.6, label: "Mağaza Puanı" },
      { value: "6 Hafta", label: "Fikirden Yayına" },
    ],
    action: <Cta href="#kartlik">Vakayı Oku</Cta>,
    media: (
      <FannedShots>
        <DeviceFrame size={220}>
          <CardListScreen />
        </DeviceFrame>
        <DeviceFrame size={220} tone="dark">
          <ScanScreen />
        </DeviceFrame>
        <DeviceFrame size={220}>
          <ScanScreen />
        </DeviceFrame>
      </FannedShots>
    ),
    sample: true,
  },
} satisfies Meta<typeof CaseStudyCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Üç Ekranlı",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("article");
    await expect(within(card).getByRole("heading", { level: 3, name: "Kartlık" })).toBeVisible();
    await expect(within(card).getByRole("list").children).toHaveLength(3);
    await expect(within(card).getByRole("img", { name: "5 üzerinden 4,6" })).toBeInTheDocument();
    await expect(within(card).getByText("ÖRNEK")).toBeVisible();
    // Ekranlar süs: ağaçta yok.
    await expect(card.querySelector(".ui-device")?.closest("[aria-hidden]")).not.toBeNull();
    await expectLinksLand(canvasElement);
  },
};

export const Reverse: Story = {
  name: "Ters Yön ve Dört Ölçüm",
  args: {
    reverse: true,
    icon: <AppIcon>{ICONS.cilt}</AppIcon>,
    name: "Cilt Defteri",
    result: "Kullanıcıların Yarısı Rutinini 30 Gün Sürdürdü",
    description: "Sabah ve akşam bakımını adım adım işaretleten, hangi ürünün ne zaman bittiğini hatırlatan günlük.",
    metrics: [
      { value: "4,8", stars: 4.8, label: "Mağaza Puanı" },
      { value: "%52", label: "30 Gün Devam" },
      { value: "3.100", caption: "Aylık Aktif", label: "Kullanıcı" },
      { value: "2", label: "Platform" },
    ],
    action: <Cta href="#cilt-defteri">Vakayı Oku</Cta>,
    media: (
      <FannedShots>
        <DeviceFrame size={220} tone="dark">
          <RoutineScreen />
        </DeviceFrame>
        <DeviceFrame size={220}>
          <RoutineScreen />
        </DeviceFrame>
      </FannedShots>
    ),
  },
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole("article");
    await expect(within(card).getByRole("list").children).toHaveLength(4);
    await expect(within(card).getByRole("img", { name: "5 üzerinden 4,8" })).toBeInTheDocument();
    await expect(within(card).getByText("ÖRNEK")).toBeVisible();
  },
};

export const Labeled: Story = {
  name: "Adlı Görsel",
  args: {
    icon: <AppIcon>{ICONS.antika}</AppIcon>,
    name: "Antika Göz",
    result: "Fotoğraftan Döneme Üç Saniyede",
    description: "Eşyanın fotoğrafını çek; malzeme, tahmini dönem ve benzer satışlar tek ekranda gelir.",
    metrics: [
      { value: "4,3", stars: 4.3, label: "Mağaza Puanı" },
      { value: "860", label: "Haftalık Tarama" },
    ],
    action: <Cta href="#antika-goz">Vakayı Oku</Cta>,
    mediaLabel: "Antika Göz uygulaması, tarama sonucu ekranı",
    media: (
      <DeviceFrame size={240}>
        <AppraiseScreen />
      </DeviceFrame>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("figure", { name: "Antika Göz uygulaması, tarama sonucu ekranı" })).toBeInTheDocument();
    await expect(canvas.getByRole("img", { name: "5 üzerinden 4,3" })).toBeInTheDocument();
  },
};
