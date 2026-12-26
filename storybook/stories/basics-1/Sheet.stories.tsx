import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { useLocalArgs } from "../_lib/useLocalArgs";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Dialog } from "@/components/ui/dialog";
import { Sheet } from "@/components/ui/sheet";
import { settle } from "./_settle";
import { Frame } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

const STATUSES = ["Açık", "Beklemede", "Kapandı"] as const;

const INVOICES = [
  { id: "FTR-2026-1184", customer: "Ata Lojistik", amount: 18420, status: "Açık" },
  { id: "FTR-2026-1183", customer: "Deniz Yazılım", amount: 6250, status: "Beklemede" },
  { id: "FTR-2026-1179", customer: "Sedir Mimarlık", amount: 12900, status: "Kapandı" },
  { id: "FTR-2026-1176", customer: "Ufuk Gıda", amount: 4780, status: "Açık" },
];

const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const fold = (text: string) => text.trim().toLocaleLowerCase("tr-TR");

type Filters = { status: readonly string[]; customer: string; least: string };
const NO_FILTERS: Filters = { status: [], customer: "", least: "" };

function FilterBody({ value, onChange }: { value: Filters; onChange: (next: Filters) => void }) {
  return (
    <div className="grid gap-5">
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-small font-semibold text-strong">Durum</legend>
        {STATUSES.map((status) => (
          <label key={status} className="flex min-h-11 items-center gap-3 rounded-md px-1 text-base text-body">
            <input type="checkbox" checked={value.status.includes(status)} onChange={() => onChange({ ...value, status: value.status.includes(status) ? value.status.filter((s) => s !== status) : [...value.status, status] })} className="size-4 accent-(--primary)" />
            {status}
          </label>
        ))}
      </fieldset>
      <Field label="Müşteri" name="musteri" placeholder="Ata Lojistik" value={value.customer} onChange={(event) => onChange({ ...value, customer: event.target.value })} />
      <Field label="En Az Tutar (₺)" name="tutar" type="number" inputMode="numeric" placeholder="5.000" value={value.least} onChange={(event) => onChange({ ...value, least: event.target.value })} />
    </div>
  );
}

/** The sheet filters the invoices behind it. */
function Invoices(args: ComponentProps<typeof Sheet>) {
  const [live, updateArgs] = useLocalArgs(args);
  const [filters, setFilters] = useState<Filters>({ ...NO_FILTERS, status: ["Açık"] });
  const setOpen = (open: boolean) => {
    updateArgs({ open });
    args.onOpenChange(open);
  };
  const rows = INVOICES.filter((row) => (!filters.status.length || filters.status.includes(row.status)) && fold(row.customer).includes(fold(filters.customer)) && row.amount >= Number(filters.least));
  return (
    <Frame width="sm" className="min-h-80">
      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="text-small text-muted">
            {rows.length} fatura listeleniyor.
          </p>
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Filtreler
          </Button>
        </div>
        <ul className="divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
          {rows.length ? null : <li className="py-3 text-base text-muted">Bu süzgeçle eşleşen fatura yok.</li>}
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block truncate text-base font-medium text-strong">{row.customer}</span>
                <span className="block text-small text-muted">
                  {row.status} · {row.id}
                </span>
              </span>
              <span className="shrink-0 text-base font-semibold text-strong tabular-nums">{lira.format(row.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
      <Sheet
        {...live}
        onOpenChange={setOpen}
        footer={
          <>
            <Button variant="ghost" onClick={() => setFilters(NO_FILTERS)}>
              Temizle
            </Button>
            <Button onClick={() => setOpen(false)}>Sonuçları Göster</Button>
          </>
        }
      >
        <FilterBody value={filters} onChange={setFilters} />
      </Sheet>
    </Frame>
  );
}

const LONG_ROWS = Array.from({ length: 24 }, (_, i) => `Satır ${i + 1}: Sayaç okuma kaydı, saha ekibi dönüşü bekliyor`);

const meta = {
  title: "Bileşenler/Menü ve Pencereler/Yan Panel (Sheet)",
  id: "sheet",
  component: Sheet,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Telefonda alttan, istenirse yandan açılan katman: filtreler, ayrıntı, kısa form. Diyalogla aynı temel (yerel `<dialog>`); alttan açılanda tutamaçtan aşağı sürüklemek kapatır, ama Kapat butonu ve Escape her zaman var. Alt dolgu güvenli alanı hesaba katar.",
      },
    },
  },
  argTypes: { side: { control: "inline-radio", options: ["bottom", "right"] } },
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Filtreler",
    description: "Faturaları duruma, müşteriye ve tutara göre filtreleyin.",
    side: "bottom",
  },
  render: function Render(args) {
    return <Invoices {...args} />;
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan (Kapalı)",
  play: testOnly(async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("2 fatura listeleniyor.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Filtreler" }));
    const sheet = await screen.findByRole("dialog", { name: "Filtreler" });
    await userEvent.click(within(sheet).getByRole("checkbox", { name: "Beklemede" }));
    await userEvent.click(within(sheet).getByRole("button", { name: "Sonuçları Göster" }));
    await expect(await canvas.findByText("3 fatura listeleniyor.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Filtreler" }));
    await userEvent.type(within(sheet).getByRole("spinbutton", { name: "En Az Tutar (₺)" }), "6000");
    await waitFor(() => expect(canvas.getByRole("status", { hidden: true })).toHaveTextContent("2 fatura listeleniyor."));
    await userEvent.type(within(sheet).getByRole("textbox", { name: "Müşteri" }), "ata");
    await waitFor(() => expect(canvas.getByRole("status", { hidden: true })).toHaveTextContent("1 fatura listeleniyor."));
    await userEvent.click(within(sheet).getByRole("button", { name: "Sonuçları Göster" }));
    await settle(globals);
  }),
};

export const OpensOnClick: Story = {
  name: "Tıklayınca Açılır",
  tags: ["!autodocs"],
  play: async ({ args, canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Filtreler" }));
    const sheet = await screen.findByRole("dialog", { name: "Filtreler" });
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await expect(within(sheet).getByRole("button", { name: "Sonuçları Göster" })).toBeVisible();
    await settle(globals);
  },
};

export const BottomOpen: Story = {
  name: "Alttan Açık",
  tags: ["!autodocs"],
  args: { open: true },
  play: async ({ globals }) => {
    await settle(globals);
  },
};

export const SideOpen: Story = {
  name: "Yandan Açık (Sağ Panel)",
  tags: ["!autodocs"],
  args: { open: true, side: "right", title: "Gelişmiş Filtreler", description: "Masaüstünde yan panel: liste arkada görünür kalır." },
  play: async ({ globals }) => {
    await settle(globals);
  },
};

/** Ayrıntı paneli anatomisi: kimlik karosu, durum hapı, saç çizgili başlık, solda ayrı eylem. */
export const DetailPanel: Story = {
  name: "Ayrıntı Paneli",
  tags: ["!autodocs"],
  args: {
    open: true,
    side: "right",
    size: "lg",
    title: "Kargo Entegrasyonu",
    description: "Lidya Tekstil ekibi · Deniz Akın bağladı, 12 Eyl",
  },
  render: function Render(args) {
    const [live, update] = useLocalArgs(args);
    const [connected, setConnected] = useState(true);
    const [note, setNote] = useState("");
    const { busy, run } = useTask();
    return (
      <Sheet
        {...live}
        onOpenChange={(open) => update({ open })}
        icon={<Truck />}
        status={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-small font-medium ${connected ? "bg-success-wash text-success" : "bg-surface-raised text-muted"}`}
          >
            <span aria-hidden className={`size-1.5 rounded-full ${connected ? "bg-success" : "bg-muted"}`} />
            {connected ? "Bağlı" : "Bağlı Değil"}
          </span>
        }
        footerStart={
          <Button variant="ghost" className={connected ? "text-danger hover:bg-danger-wash hover:text-danger" : undefined} onClick={() => setConnected((v) => !v)}>
            {connected ? "Bağlantıyı Kes" : "Yeniden Bağla"}
          </Button>
        }
        footer={
          <>
            <Button variant="secondary" aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={() => run("key", () => setNote("Yeni anahtar üretildi: •••• 7Q2K."))}>
              {busy ? "Yenileniyor" : "Anahtarı Yenile"}
            </Button>
            <Button onClick={() => update({ open: false })}>Değişiklikleri Kaydet</Button>
          </>
        }
      >
        <p className="text-base text-body">
          Başlıkta kimlik karosu ve durum hapı, bandın altında saç çizgisi; alt çubukta yıkıcı eylem onay butonlarının karşı kenarında.
        </p>
        <p role="status" className="mt-3 text-small text-muted">
          {note}
        </p>
      </Sheet>
    );
  },
  play: async ({ globals }) => {
    const sheet = await screen.findByRole("dialog", { name: "Kargo Entegrasyonu" });
    await expect(within(sheet).getByText("Bağlı")).toBeVisible();
    await expect(within(sheet).getByRole("button", { name: "Bağlantıyı Kes" })).toBeVisible();
    await settle(globals);
  },
};

function History(args: ComponentProps<typeof Sheet>) {
  const [open, setOpen] = useState(args.open);
  const [done, setDone] = useState(false);
  const { busy, run } = useTask();
  return (
    <Frame width="sm" className="min-h-80">
      <div className="flex justify-center">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Okuma Geçmişini Aç
        </Button>
      </div>
      <Sheet
        {...args}
        open={open}
        onOpenChange={setOpen}
        footer={
          <>
            <span role="status" className="text-small text-muted">
              {done ? "okuma-gecmisi.csv hazır." : ""}
            </span>
            <Button
              aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
              onClick={() => {
                setDone(false);
                run("export", () => setDone(true));
              }}
            >
              {busy ? "Hazırlanıyor" : "Dışa Aktar"}
            </Button>
          </>
        }
      >
        <ul className="grid gap-3 text-base text-body">
          {LONG_ROWS.map((row) => (
            <li key={row}>{row}</li>
          ))}
        </ul>
      </Sheet>
    </Frame>
  );
}

/** Uzun içerik: gövde kayar, başlık ve alt çubuk sabit; her açılışta en üstten başlar. */
export const LongContent: Story = {
  name: "Uzun İçerik (Gövde Kayar)",
  tags: ["!autodocs"],
  args: { open: true, side: "right", title: "Okuma Geçmişi", description: "Kaydırırken başlık ve eylem çubuğu yerinde kalır." },
  render: function Render(args) {
    return <History {...args} />;
  },
  play: async ({ globals }) => {
    const sheet = await screen.findByRole("dialog", { name: "Okuma Geçmişi" });
    const body = sheet.querySelector<HTMLElement>("[data-scroll-body]")!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await expect(getComputedStyle(body).overscrollBehaviorY).toBe("contain");
    body.scrollTo({ top: 120, behavior: "instant" });
    await expect(within(sheet).getByRole("button", { name: "Dışa Aktar" })).toBeVisible();
    await settle(globals);
  },
};

function StackedLayers() {
  const [sheet, setSheet] = useState(true);
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        side="right"
        title="Kayıt Ayrıntısı"
        footer={
          <Button variant="danger" onClick={() => setConfirm(true)}>
            Kaydı Sil
          </Button>
        }
      >
        <label className="grid gap-1 text-small text-body">
          Ek dosya
          <input type="file" className="text-base" />
        </label>
      </Sheet>
      <Dialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Kayıt Silinsin mi?"
        size="sm"
        footer={
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Vazgeç
          </Button>
        }
      />
    </>
  );
}

/** Panelin üstünde diyalog açılıp kapanınca arkadaki sayfa kilitli kalır; dosya seçmekten vazgeçmek paneli kapatmaz. */
export const DialogOnTop: Story = {
  name: "Üstünde Diyalog",
  tags: ["!autodocs"],
  render: () => <StackedLayers />,
  play: async ({ globals }) => {
    const root = document.documentElement;
    const sheet = await screen.findByRole<HTMLDialogElement>("dialog", { name: "Kayıt Ayrıntısı" });
    await expect(root.style.overflow).toBe("hidden");

    within(sheet).getByLabelText("Ek dosya").dispatchEvent(new Event("cancel", { bubbles: true }));
    await settle(globals);
    await expect(sheet.open).toBe(true);

    await userEvent.click(within(sheet).getByRole("button", { name: "Kaydı Sil" }));
    const dialog = await screen.findByRole<HTMLDialogElement>("dialog", { name: "Kayıt Silinsin mi?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Vazgeç" }));
    await waitFor(() => expect(dialog.open).toBe(false));
    await expect(sheet.open).toBe(true);
    await expect(root.style.overflow).toBe("hidden");

    await userEvent.click(within(sheet).getByRole("button", { name: "Kapat" }));
    await waitFor(() => expect(root.style.overflow).toBe(""));
    await settle(globals);
  },
};
