import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import VitrinBlocks from "../../../snippets/ui/demos/blocks";
import VitrinCharts from "../../../snippets/ui/demos/charts";
import VitrinFeedback from "../../../snippets/ui/demos/feedback";
import VitrinForm from "../../../snippets/ui/demos/form";
import VitrinIndex from "../../../snippets/ui/demos/index";
import VitrinPolish from "../../../snippets/ui/demos/polish";

/**
 * `snippets/ui/demos/` sayfaları olduğu gibi: projede `app/vitrin/**` altına
 * kopyalanan sayfaların aynısı. Burada metin ya da veri uydurulmaz.
 */
const meta = {
  title: "Her Şey Bir Arada",
  id: "gallery",
  component: VitrinIndex,
  // autodocs YOK (26 Kasım 2026): belge sayfası giriş sayfasını iki kez ve beş grubu alt alta
  // tam boy basıyordu (~17.000 px). "Vitrin"e tıklayınca doğrudan giriş sayfası açılır; kartlar gruplara götürür.
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Bileşen vitrini: giriş sayfası ve beş grup. Her sayfa bir bileşenin doğru kullanımını gerçekçi Türkçe veriyle gösterir; bileşeni projeye almadan önce buradaki prop ve etiketlere bak. Kurulum `snippets/ui/demos/README.md`.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="min-h-dvh bg-page text-body">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VitrinIndex>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = { name: "Bütün Vitrinler" };
export const CoreLibrary: Story = { name: "Temel Vitrini", render: () => <VitrinPolish /> };
export const FormInputs: Story = { name: "Form Vitrini", render: () => <VitrinForm /> };
export const OverlaysAndFeedback: Story = { name: "Pencere ve Durum Vitrini", render: () => <VitrinFeedback /> };
export const Charts: Story = { name: "Grafik Vitrini", render: () => <VitrinCharts /> };
export const Blocks: Story = { name: "Blok Vitrini", render: () => <VitrinBlocks /> };
