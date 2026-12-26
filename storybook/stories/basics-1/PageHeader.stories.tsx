import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Plus } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

/** The one action of the header adds a report to the page under it. @live PageHeader */
function Live(args: ComponentProps<typeof PageHeader>) {
  const [reports, setReports] = useState(["Eylül Satış Özeti", "Eylül Tahsilat Özeti"]);
  return (
    <Frame width="xl">
      <PageHeader
        {...args}
        action={
          <Button variant="primary" onClick={() => setReports((list) => [`Taslak Rapor ${list.length - 1}`, ...list])}>
            <Plus aria-hidden />
            Yeni Rapor
          </Button>
        }
      />
      <ul aria-live="polite" className="mt-5 divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {reports.map((report) => (
          <li key={report} className="py-3 text-base text-strong">
            {report}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

const meta = {
  title: "Bileşenler/Temel/Sayfa Başlığı",
  id: "page-header",
  component: PageHeader,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Sayfanın tek h1'i: künye, başlık, tek cümlelik açıklama ve sağda ekranın tek denetimi; sırası her ekranda aynı. `ink` başlığı degrade mürekkeple çizer, yalnızca bir-üç kelimelik başlıkta kullanılır.",
      },
    },
  },
  render: (args) => (
    <Frame width="xl">
      <PageHeader {...args} />
    </Frame>
  ),
  argTypes: { action: { control: false } },
  args: {
    eyebrow: "Ekim 2026",
    title: "Raporlar",
    description: "Satış, tahsilat ve müşteri hareketlerinin aylık özeti.",
    ink: false,
    action: (
      <Button variant="primary">
        <Plus aria-hidden />
        Yeni Rapor
      </Button>
    ),
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => <Live {...args} />,
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yeni Rapor" }));
    await expect(canvas.getByText("Taslak Rapor 1")).toBeVisible();
  }),
};

export const GradientTitle: Story = {
  name: "Degrade Başlık",
  args: { title: "Fiyatlar", eyebrow: "Şeffaf Plan", ink: true, description: "Ekip büyüdükçe ödeyin; gizli ücret yok.", action: undefined },
};

export const Plain: Story = {
  name: "Yalın (Yalnızca Başlık)",
  args: { eyebrow: undefined, description: undefined, action: undefined, title: "Ayarlar" },
};

export const LongTitle: Story = {
  name: "Uzun Başlık",
  args: {
    title: "Müşteri Sözleşmeleri ve Yenileme Takvimi",
    description: "Önümüzdeki 90 gün içinde süresi dolacak sözleşmeler, sorumlu kişi ve son görüşme tarihiyle.",
    action: <ButtonLink href="/sozlesmeler/arsiv">Arşiv</ButtonLink>,
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        <Cell label="Künye + Açıklama + Eylem" className="block">
          <article aria-label="Künye + açıklama + eylem">
            <PageHeader eyebrow="Ekim 2026" title="Raporlar" description="Aylık satış ve tahsilat özeti." action={<Button>Yeni Rapor</Button>} />
          </article>
        </Cell>
        <Cell label="Mürekkepli Kısa Başlık" className="block">
          <article aria-label="Mürekkepli kısa başlık">
            <PageHeader title="Fiyatlar" ink description="Ekip büyüdükçe ödeyin." />
          </article>
        </Cell>
        <Cell label="Yalnızca Başlık" className="block">
          <article aria-label="Yalnızca başlık">
            <PageHeader title="Ayarlar" />
          </article>
        </Cell>
        <Cell label="Bağlantı Eylemi" className="block">
          <article aria-label="Bağlantı eylemi">
            <PageHeader eyebrow="Destek" title="Yardım Merkezi" action={<ButtonLink href="/iletisim">İletişim</ButtonLink>} />
          </article>
        </Cell>
      </Gallery>
    </div>
  ),
};
