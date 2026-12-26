import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileText, MapPinOff, SearchX } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { SpotArt } from "@/components/ui/spot-art";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

/* Sahne yuvası: tek kalemden çizim (`spot-art`, pen-illustration skill'inin üreticisinden). */
function SearchScene() {
  return <SpotArt name="search" className="mx-auto w-44 text-muted" />;
}

/** A small list in place of the empty state, with the way back. */
function Filled({ title, rows, onReset }: { title: string; rows: readonly (readonly [string, string])[]; onReset: () => void }) {
  return (
    <div className="grid gap-3">
      <p role="status" className="text-base font-semibold text-strong">
        {title}
      </p>
      <ul className="divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {rows.map(([name, value]) => (
          <li key={name} className="flex justify-between gap-3 py-3 text-base">
            <span className="min-w-0 truncate text-strong">{name}</span>
            <span className="shrink-0 text-muted tabular-nums">{value}</span>
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" className="justify-self-start" onClick={onReset}>
        Örneği Sıfırla
      </Button>
    </div>
  );
}

function FirstInvoice(args: ComponentProps<typeof EmptyState>) {
  const [done, setDone] = useState(false);
  const { busy, run } = useTask();
  if (done) return <Filled title="Fatura oluşturuldu" rows={[["FTR-2026-1185 · Ata Lojistik", "₺4.200,00"]]} onReset={() => setDone(false)} />;
  return (
    <EmptyState
      {...args}
      action={
        <Button size="sm" aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={() => run("invoice", () => setDone(true))}>
          {busy ? "Oluşturuluyor" : "Fatura Oluştur"}
        </Button>
      }
    />
  );
}

function NoResult(args: ComponentProps<typeof EmptyState>) {
  const [cleared, setCleared] = useState(false);
  if (cleared)
    return (
      <Filled
        title="Filtreler temizlendi, 3 şube listeleniyor"
        rows={[["Ankara Şubesi", "₺84.200"], ["İzmir Şubesi", "₺61.750"], ["Konya Şubesi", "₺38.400"]]}
        onReset={() => setCleared(false)}
      />
    );
  return (
    <EmptyState
      {...args}
      action={
        <Button variant="secondary" size="sm" onClick={() => setCleared(true)}>
          Filtreleri Temizle
        </Button>
      }
    />
  );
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

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => <FirstInvoice {...args} />,
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Fatura Oluştur" }));
    await expect(await canvas.findByText("Fatura oluşturuldu", undefined, { timeout: 3000 })).toBeVisible();
  }),
};

export const Illustrated: Story = {
  name: "Sahneli",
  args: {
    variant: "scene",
    scene: <SearchScene />,
    icon: undefined,
    title: "Sonuç Bulunamadı",
    hint: "“Kayseri şubesi” için eşleşen kayıt yok. Yazımı kontrol et ya da filtreleri temizle.",
  },
  render: (args) => <NoResult {...args} />,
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
    <div data-specimen>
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
    </div>
  ),
};
