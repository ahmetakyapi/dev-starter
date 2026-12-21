import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/spinner";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Yükleniyor Simgesi (Spinner)",
  id: "spinner",
  component: Spinner,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Küçük, satır içi bekleme işareti: buton içi, tek hücre, kısa istek. Sayfa ya da panel düzeyinde iskelet (`Skeleton`) kullan. Butonun metni zaten bir şey söylüyorsa `label={null}` ver; buton içinde `tone=\"current\"` metin rengini alır.",
      },
    },
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: { control: "inline-radio", options: ["primary", "current", "muted"] },
  },
  args: { size: "md", tone: "primary", label: "Yükleniyor" },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const InButton: Story = {
  name: "Buton İçinde",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="brand" disabled aria-busy="true">
        <Spinner size="sm" tone="current" label={null} />
        Hesap Oluşturuluyor
      </Button>
      <Button variant="secondary" disabled aria-busy="true">
        <Spinner size="sm" tone="current" label={null} />
        Yükleniyor
      </Button>
    </div>
  ),
};

export const InRow: Story = {
  name: "Satır İçinde",
  render: () => (
    <Frame width="sm">
      <p className="flex items-center gap-2 text-base text-body">
        <Spinner size="sm" tone="muted" label={null} />
        Döviz kurları güncelleniyor
      </p>
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Boylar: sm · md · lg">
        <div className="flex items-center gap-6">
          <Spinner size="sm" label="Küçük yükleniyor" />
          <Spinner size="md" label="Orta yükleniyor" />
          <Spinner size="lg" label="Büyük yükleniyor" />
        </div>
      </Cell>
      <Cell label="Tonlar: primary · muted">
        <div className="flex items-center gap-6">
          <Spinner tone="primary" label="Vurgu tonunda yükleniyor" />
          <Spinner tone="muted" label="Sönük tonda yükleniyor" />
        </div>
      </Cell>
      <Cell label="current: Butonun Metin Rengi">
        <Button variant="primary" disabled aria-busy="true">
          <Spinner size="sm" tone="current" label={null} />
          Kaydediliyor
        </Button>
      </Cell>
    </Gallery>
  ),
};
