import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileText, MapPinOff, SearchX } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { SpotArt } from "@/components/ui/spot-art";
import { Cell, Frame, Gallery } from "../_lib/Frame";

/* Sahne yuvası: tek kalemden çizim (`spot-art`, pen-illustration skill'inin üreticisinden). */
function SearchScene() {
  return <SpotArt name="search" className="mx-auto w-44 text-muted" />;
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Boş Durum",
  id: "empty-state",
  component: EmptyState,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Üç biçim: `icon` panel içinde ikonlu kuyu, `scene` sayfa düzeyinde çizimli boşluk (arama sonucu yok, ilk kurulum), `inline` küçük listeler için tek satır. Başlık Title Case; `hint` bir sonraki adımı söyler, suçlamaz. Panel içine sahne konmaz. Sayfanın tek içeriğiyse (404) `titleAs=\"h1\"` ver.",
      },
    },
  },
  args: {
    variant: "icon",
    icon: <FileText />,
    title: "Henüz Fatura Yok",
    hint: "İlk siparişin tamamlandığında faturası burada listelenecek.",
    action: <Button size="sm">Fatura Oluştur</Button>,
    titleAs: "p",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["icon", "scene", "inline"] },
    titleAs: { control: "inline-radio", options: ["p", "h1", "h2", "h3"] },
    icon: { control: false },
    action: { control: false },
    scene: { control: false },
  },
  decorators: [
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : (
      <Frame width="md">
        <Story />
      </Frame>
    ),
  ],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Illustrated: Story = {
  name: "Sahneli",
  args: {
    variant: "scene",
    scene: <SearchScene />,
    icon: undefined,
    title: "Sonuç Bulunamadı",
    hint: "“Kayseri şubesi” için eşleşen kayıt yok. Yazımı kontrol et ya da filtreleri temizle.",
    action: (
      <Button variant="secondary" size="sm">
        Filtreleri Temizle
      </Button>
    ),
  },
};

export const Inline: Story = {
  name: "Satır İçi",
  args: { variant: "inline", icon: undefined, title: "Bu Hafta Etkinlik Yok", hint: undefined, action: undefined },
};

export const NotFound: Story = {
  name: "Sayfa Bulunamadı",
  args: {
    title: "Sayfa Bulunamadı",
    titleAs: "h1",
    hint: "Aradığın sayfa taşınmış ya da kaldırılmış olabilir.",
    icon: <MapPinOff />,
    action: <ButtonLink href="/" size="sm">Ana Sayfaya Dön</ButtonLink>,
  },
};

export const TitleOnly: Story = { name: "Yalnız Başlık", args: { hint: undefined, action: undefined, icon: <SearchX /> } };

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { bare: true },
  render: () => (
    <Gallery cols={3}>
      <Cell label="icon: Panel İçi" className="place-items-stretch">
        <EmptyState icon={<FileText />} title="Henüz Fatura Yok" hint="İlk siparişin tamamlandığında burada listelenecek." action={<Button size="sm">Fatura Oluştur</Button>} />
      </Cell>
      <Cell label="scene: Sayfa Düzeyi" className="place-items-stretch">
        <EmptyState variant="scene" scene={<SearchScene />} title="Sonuç Bulunamadı" hint="Yazımı kontrol et ya da filtreleri temizle." />
      </Cell>
      <Cell label="inline: Küçük Liste">
        <EmptyState variant="inline" title="Bu Hafta Etkinlik Yok" />
      </Cell>
    </Gallery>
  ),
};
