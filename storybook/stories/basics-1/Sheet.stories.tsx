import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { useLocalArgs } from "../_lib/useLocalArgs";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Dialog } from "@/components/ui/dialog";
import { Sheet } from "@/components/ui/sheet";
import { settle } from "./_settle";
import { Frame } from "../_lib/Frame";

const STATUSES = ["Açık", "Beklemede", "Kapandı"] as const;

function FilterBody() {
  return (
    <div className="grid gap-5">
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-small font-semibold text-strong">Durum</legend>
        {STATUSES.map((status, i) => (
          <label key={status} className="flex min-h-11 items-center gap-3 rounded-md px-1 text-base text-body">
            <input type="checkbox" defaultChecked={i === 0} className="size-4 accent-(--primary)" />
            {status}
          </label>
        ))}
      </fieldset>
      <Field label="Müşteri" name="musteri" placeholder="Ata Lojistik" />
      <Field label="En Az Tutar (₺)" name="tutar" type="number" inputMode="numeric" placeholder="5.000" />
    </div>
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
    const [live, updateArgs] = useLocalArgs(args);
    const setOpen = (open: boolean) => {
      updateArgs({ open });
      args.onOpenChange(open);
    };
    return (
      <Frame width="sm" className="min-h-80">
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Filtreler
          </Button>
        </div>
        <Sheet
          {...live}
          onOpenChange={setOpen}
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Temizle
              </Button>
              <Button onClick={() => setOpen(false)}>Sonuçları Göster</Button>
            </>
          }
        >
          <FilterBody />
        </Sheet>
      </Frame>
    );
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan (Kapalı)" };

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
  render: (args) => {
    const [live, update] = useLocalArgs(args);
    return (
      <Sheet
        {...live}
        onOpenChange={(open) => update({ open })}
        icon={<Truck />}
        status={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-wash px-2.5 py-0.5 text-small font-medium text-success">
            <span aria-hidden className="size-1.5 rounded-full bg-success" />
            Bağlı
          </span>
        }
        footerStart={
          <Button variant="ghost" className="text-danger hover:bg-danger-wash hover:text-danger">
            Bağlantıyı Kes
          </Button>
        }
        footer={
          <>
            <Button variant="secondary">Anahtarı Yenile</Button>
            <Button>Değişiklikleri Kaydet</Button>
          </>
        }
      >
        <p className="text-base text-body">
          Başlıkta kimlik karosu ve durum hapı, bandın altında saç çizgisi; alt çubukta yıkıcı eylem onay butonlarının karşı kenarında.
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

/** Uzun içerik: gövde kayar, başlık ve alt çubuk sabit; her açılışta en üstten başlar. */
export const LongContent: Story = {
  name: "Uzun İçerik (Gövde Kayar)",
  tags: ["!autodocs"],
  args: { open: true, side: "right", title: "Okuma Geçmişi", description: "Kaydırırken başlık ve eylem çubuğu yerinde kalır." },
  render: function Render(args) {
    return (
      <Frame width="sm" className="min-h-80">
        <Sheet {...args} footer={<Button>Dışa Aktar</Button>}>
          <ul className="grid gap-3 text-base text-body">
            {LONG_ROWS.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ul>
        </Sheet>
      </Frame>
    );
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
