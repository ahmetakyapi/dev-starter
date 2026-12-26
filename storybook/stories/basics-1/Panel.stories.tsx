import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

const INVOICES = [
  { id: "FTR-2026-1184", customer: "Ata Lojistik", amount: "₺18.420,00", status: "Ödendi" },
  { id: "FTR-2026-1183", customer: "Deniz Yazılım", amount: "₺6.250,00", status: "Bekliyor" },
  { id: "FTR-2026-1179", customer: "Sedir Mimarlık", amount: "₺12.900,00", status: "Ödendi" },
];

const OLDER = [
  { id: "FTR-2026-1176", customer: "Ufuk Gıda", amount: "₺4.780,00", status: "Ödendi" },
  { id: "FTR-2026-1171", customer: "Kıyı Turizm", amount: "₺9.310,00", status: "Ödendi" },
  { id: "FTR-2026-1168", customer: "Ata Lojistik", amount: "₺15.040,00", status: "Ödendi" },
];

function InvoiceList({ rows = INVOICES }: { rows?: typeof INVOICES }) {
  return (
    <ul className="divide-y divide-line-soft">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-base font-medium text-strong">{row.customer}</p>
            <p className="font-mono text-small text-muted">{row.id}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-base font-semibold text-strong tabular-nums">{row.amount}</p>
            <p className="text-small text-muted">{row.status}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** "Tümü" opens the older invoices in place. */
function Invoices() {
  const [all, setAll] = useState(false);
  return (
    <Panel>
      <PanelHeader
        title="Son Faturalar"
        meta={all ? "Ekim 2026 · 6 Kayıt" : "Ekim 2026 · Son 3 Kayıt"}
        action={
          <Button variant="ghost" size="sm" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? "Daha Az" : "Tümü"}
            <ArrowUpRight aria-hidden />
          </Button>
        }
      />
      <InvoiceList rows={all ? [...INVOICES, ...OLDER] : INVOICES} />
    </Panel>
  );
}

function Exportable() {
  const { busy, run } = useTask();
  const [done, setDone] = useState(false);
  return (
    <Panel>
      <PanelHeader
        title="Bölgelere Göre Üçüncü Çeyrek Satış ve Tahsilat Özeti"
        meta="Son Güncelleme 2 Saat Önce · Muhasebe Ekibi"
        action={
          <Button
            variant="secondary"
            size="sm"
            aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
            onClick={() => {
              setDone(false);
              run("export", () => setDone(true));
            }}
          >
            {busy ? "Hazırlanıyor" : "Dışa Aktar"}
          </Button>
        }
      />
      <InvoiceList />
      <p role="status" className="mt-2 min-h-5 text-small text-muted">
        {done ? "ucuncu-ceyrek.csv hazır: 3 kayıt." : ""}
      </p>
    </Panel>
  );
}

const meta = {
  title: "Bileşenler/Temel/Panel",
  id: "panel",
  component: Panel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Sayfanın temel yüzeyi: derinlik gölgeyle değil ton farkı ve tek piksellik çizgiyle kurulur. Her panelin bir `PanelHeader` başlığı (h2) olur; başlıksız panelin nerede başladığını ekran okuyucu anlamaz.",
      },
    },
  },
  render: (args) => (
    <Frame width="lg">
      <Panel {...args} />
    </Frame>
  ),
  args: { children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: () => (
    <Frame width="lg">
      <Invoices />
    </Frame>
  ),
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Tümü" }));
    await expect(canvas.getByText("Ufuk Gıda")).toBeVisible();
  }),
};

export const TitleOnly: Story = {
  name: "Yalnızca Başlık",
  args: {
    children: (
      <>
        <PanelHeader title="Ekip Notları" />
        <p className="text-base text-body">Cuma toplantısında kasım bütçesi ve yeni müşteri sözleşmeleri konuşulacak.</p>
      </>
    ),
  },
};

export const LongTitle: Story = {
  name: "Uzun Başlık ve Eylem",
  render: () => (
    <Frame width="lg">
      <Exportable />
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        <Cell label="Başlık + Künye + Eylem" className="block">
          <Panel>
            <PanelHeader title="Son Faturalar" meta="Ekim 2026" action={<Button variant="ghost" size="sm">Tümü</Button>} />
            <InvoiceList />
          </Panel>
        </Cell>
        <Cell label="Yalnızca Başlık" className="block">
          <Panel>
            <PanelHeader title="Ekip Notları" />
            <p className="text-base text-body">Cuma toplantısında kasım bütçesi konuşulacak.</p>
          </Panel>
        </Cell>
        <Cell label="Sayı Kartı" className="block">
          <Panel>
            <PanelHeader title="Aylık Gelir" meta="Geçen Aya Göre" />
            <p className="text-display font-bold text-strong tabular-nums">₺284.150</p>
            <p className="mt-1 text-small text-success">%12,4 artış</p>
          </Panel>
        </Cell>
        <Cell label="Cam Yüzey (glass)" className="block">
          <Panel className="glass">
            <PanelHeader title="Canlı Ziyaretçi" meta="Son 5 Dakika" />
            <p className="text-display font-bold text-strong tabular-nums">142</p>
          </Panel>
        </Cell>
      </Gallery>
    </div>
  ),
};
