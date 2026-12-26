import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, Download, Plus, Trash2 } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { BUTTON_SIZES, BUTTON_VARIANTS, Button, ButtonLink, type ButtonVariant } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/spinner";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

const VARIANTS = Object.keys(BUTTON_VARIANTS) as ButtonVariant[];

const VARIANT_NOTES: Record<ButtonVariant, string> = {
  brand: "brand · Ekranın Tek Birincil Eylemi",
  primary: "primary · Öteki Vurgulu Eylemler",
  secondary: "secondary · Beyaz Karo, İnce Çizgisi",
  soft: "soft · Renkli ama İkinci Derece",
  ghost: "ghost · Araç Çubuğu, Satır İçi",
  danger: "danger · Yıkıcı Eylem",
  calm: "calm · Sakin Akış Birincil Eylemi (Koyu Hap)",
};

const VARIANT_LABELS: Record<ButtonVariant, string> = {
  brand: "Ücretsiz Başla",
  primary: "Kaydet",
  secondary: "Dışa Aktar",
  soft: "Taslak Olarak Kaydet",
  ghost: "Vazgeç",
  danger: "Sil",
  calm: "Görüşme Planla",
};

/** One button doing real work: a short wait, then the result under it. @live Button -done */
function LiveButton({ done, onClick, children, ...props }: ComponentProps<typeof Button> & { done: string }) {
  const { busy, run } = useTask();
  const [result, setResult] = useState("");
  return (
    <div className="grid justify-items-center gap-3">
      <Button
        {...props}
        aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
        onClick={(event) => {
          if (busy) return;
          onClick?.(event);
          setResult("");
          run("button", () => setResult(done));
        }}
      >
        {busy ? <Spinner size="sm" tone="current" label={null} /> : null}
        {children}
      </Button>
      <p role="status" className="min-h-5 text-center text-small text-muted">
        {busy ? "İşleniyor" : result}
      </p>
    </div>
  );
}

const REPORTS = ["Ekim Satış Raporu", "Eylül Tahsilat Raporu", "Ağustos Müşteri Raporu", "Temmuz Stok Raporu"];

/** The icon buttons on the one list they all act on. */
function ReportActions(args: ComponentProps<typeof Button>) {
  const [reports, setReports] = useState(REPORTS);
  const [all, setAll] = useState(false);
  const [removed, setRemoved] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const { busy, run } = useTask();
  const add = () => {
    setReports((list) => [`Yeni Rapor ${list.filter((r) => r.startsWith("Yeni")).length + 1}`, ...list]);
    setNote("Rapor taslağı listenin başına eklendi.");
    setRemoved(null);
  };
  const shown = all ? reports : reports.slice(0, 2);
  return (
    <Frame width="lg">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button {...args} variant="primary" onClick={add}>
          <Plus aria-hidden />
          Yeni Rapor
        </Button>
        <Button
          {...args}
          variant="secondary"
          aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
          onClick={() => {
            setRemoved(null);
            setNote("Dışa aktarılıyor");
            run("export", () => setNote(`raporlar.csv hazır: ${reports.length} rapor.`));
          }}
        >
          {busy ? <Spinner size="sm" tone="current" label={null} /> : <Download aria-hidden />}
          Dışa Aktar
        </Button>
        <Button {...args} variant="ghost" aria-expanded={all} onClick={() => setAll((v) => !v)}>
          {all ? "Daha Az Göster" : "Tümünü Gör"}
          <ArrowRight aria-hidden />
        </Button>
        <Button
          {...args}
          variant="danger"
          aria-disabled={reports.length === 0 || undefined}
          onClick={() => {
            const [first, ...rest] = reports;
            if (!first) return;
            setReports(rest);
            setRemoved(first);
            setNote(`${first} silindi.`);
          }}
        >
          <Trash2 aria-hidden />
          Sil
        </Button>
        <Button {...args} variant="secondary" size="icon" aria-label="Yeni Rapor Ekle" onClick={add}>
          <Plus aria-hidden />
        </Button>
      </div>
      <ul className="mt-5 divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {shown.map((report) => (
          <li key={report} className="py-3 text-base text-strong">
            {report}
          </li>
        ))}
        {reports.length === 0 ? <li className="py-3 text-base text-muted">Rapor kalmadı. Yeni Rapor ile başlayın.</li> : null}
      </ul>
      <div className="mt-3 flex min-h-11 flex-wrap items-center justify-center gap-3">
        <p role="status" className="text-small text-muted">
          {note}
        </p>
        {removed ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setReports((list) => [removed, ...list]);
              setNote(`${removed} geri alındı.`);
              setRemoved(null);
            }}
          >
            Geri Al
          </Button>
        ) : null}
      </div>
    </Frame>
  );
}

const meta = {
  title: "Bileşenler/Temel/Buton",
  id: "button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Şablonun butonu: altı varyant, dört boy. `brand` marka degradesini taşır ve bir ekranda en fazla bir kez kullanılır; öteki vurgulu eylemler `primary`. Bağlantı görünümlü buton için `ButtonLink`, başka bir öğeye aynı görünüş için `buttonClass()`; dokunmatikte her boy en az 44 piksel.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "inline-radio", options: Object.keys(BUTTON_SIZES) },
    children: { control: "text" },
  },
  args: { children: "Kaydet", variant: "primary", size: "md", disabled: false, onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => <LiveButton {...args} done="Değişiklikler kaydedildi." />,
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Kaydet" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(await canvas.findByText("Değişiklikler kaydedildi.", undefined, { timeout: 3000 })).toBeVisible();
  }),
};

export const Brand: Story = {
  name: "Marka (Birincil Eylem)",
  args: { variant: "brand", size: "lg", children: "Ücretsiz Başla" },
  render: (args) => <LiveButton {...args} done="Hesabınız açıldı. Onay e-postası yolda." />,
};

export const WithIcon: Story = {
  name: "İkonlu",
  render: (args) => <ReportActions {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Sil" }));
    await expect(canvas.getByText("Ekim Satış Raporu silindi.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(canvas.getByText("Ekim Satış Raporu")).toBeVisible();
  },
};

export const Loading: Story = {
  name: "Yükleniyor",
  render: (args) => (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button {...args} variant="primary" disabled aria-busy="true">
        <Spinner size="sm" tone="current" label={null} />
        Kaydediliyor
      </Button>
      <Button {...args} variant="secondary" disabled aria-busy="true">
        <Spinner size="sm" tone="current" label={null} />
        Dışa Aktarılıyor
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true, children: "Yayınla" },
};

export const AsLink: Story = {
  name: "Bağlantı Butonu",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ButtonLink href="/fiyatlar">Fiyatları İncele</ButtonLink>
      <ButtonLink href="/kayit" variant="primary">
        Hesap Oluştur
        <ArrowRight aria-hidden />
      </ButtonLink>
      <ButtonLink href="/belgeler" variant="ghost">
        Belgeler
      </ButtonLink>
    </div>
  ),
};

export const LongText: Story = {
  name: "Uzun Metin",
  args: { children: "Değişiklikleri Kaydet ve Ekibe Bildirim Gönder", variant: "secondary" },
  render: (args) => (
    <Frame width="sm">
      <LiveButton {...args} done="Değişiklikler kaydedildi, ekibe bildirim gitti." />
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        {VARIANTS.map((variant) => (
          <Cell key={variant} label={VARIANT_NOTES[variant]}>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant={variant} size="sm">
                {VARIANT_LABELS[variant]}
              </Button>
              <Button variant={variant} size="md">
                {VARIANT_LABELS[variant]}
              </Button>
              <Button variant={variant} size="lg">
                {VARIANT_LABELS[variant]}
              </Button>
              <Button variant={variant} size="icon" aria-label={`${VARIANT_LABELS[variant]} (ikon)`}>
                <Plus aria-hidden />
              </Button>
            </div>
          </Cell>
        ))}
      </Gallery>
    </div>
  ),
};
