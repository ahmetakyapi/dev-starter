import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Building2 } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DetailPanel, DetailSection } from "@/components/ui/detail-panel";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { Stamp } from "@/components/ui/stamp";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const OFFERS = [
  { value: 43370, label: "Onaylandı", tone: "success", date: "27 Eylül" },
  { value: 38900, label: "Reddedildi", tone: "danger", date: "12 Eylül" },
  { value: 12450, label: "Bekliyor", tone: "warning", date: "2 Ekim" },
] as const;

function Live(args: ComponentProps<typeof DetailPanel>) {
  const [all, setAll] = useState(false);
  return (
    <DetailPanel {...args}>
      <DetailSection
        title="Teklif"
        action={
          <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? "Daha Az Göster" : "Tümünü Gör"}
          </button>
        }
      >
        {OFFERS.slice(0, all ? OFFERS.length : 1).map((offer) => (
          <div key={offer.date} className="flex items-center justify-between py-2">
            <Money value={offer.value} currency="TRY" className="text-heading" />
            <Stamp tone={offer.tone} label={offer.label} date={offer.date} size="sm" slam={false} />
          </div>
        ))}
      </DetailSection>
      <DetailSection title="Açık İş Emirleri" count={14}>
        <KeyValueList
          items={[
            { label: "Kazan basınç kaybı", value: "Sürüyor" },
            { label: "3C'de radyatör soğuk", value: "Yeni" },
            { label: "Yangın kapısı, 2. kat", value: "Planlandı" },
          ]}
        />
      </DetailSection>
    </DetailPanel>
  );
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Ayrıntı Paneli",
  id: "detail-panel",
  component: DetailPanel,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Listenin yanında duran ana-ayrıntı yüzeyi: başlık (ikon, ad, alt satır, eylem) ve başlıklı bölümler (`DetailSection`: sayaç + \"Tümünü Gör\"). İçerik serbest: `key-value-list`, `factor-list`, `insight-callout`, `bar-list` buraya konur. Kayıt seçili değilse `emptyText`. Örnek kayıtlar KURGUDUR.",
      },
    },
  },
  args: { title: "Çınar Apartmanı", subtitle: "Atatürk Cad. 14, Çankaya", icon: <Building2 /> },
  render: (args) => (
    <Frame width="sm">
      <Live {...args} />
    </Frame>
  ),
} satisfies Meta<typeof DetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("complementary", { name: "Çınar Apartmanı" })).toBeInTheDocument();
    await expect(canvas.getByRole("heading", { name: /Açık İş Emirleri/ })).toHaveTextContent("14");
    await expect(canvas.getByText("ONAYLANDI")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Tümünü Gör" }));
    await expect(canvas.getByText("REDDEDİLDİ")).toBeInTheDocument();
  }),
};

export const NoSelection: Story = {
  name: "Kayıt Seçili Değil",
  tags: ["!autodocs"],
  render: () => (
    <Frame width="sm">
      <DetailPanel title="Ayrıntı" emptyText="Ayrıntı için listeden bir kayıt seç." />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Ayrıntı için listeden bir kayıt seç.")).toBeInTheDocument();
  },
};
