import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { useLocalArgs } from "../_lib/useLocalArgs";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Dialog } from "@/components/ui/dialog";
import { settle } from "./_settle";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

const LONG_ROWS = Array.from({ length: 24 }, (_, i) => `Satır ${i + 1}: Sayaç okuma kaydı, saha ekibi dönüşü bekliyor`);

/** The confirmation really deletes: the project card goes, the button waits while it works. */
function DeleteProject(args: ComponentProps<typeof Dialog>) {
  const [live, updateArgs] = useLocalArgs(args);
  const [deleted, setDeleted] = useState(false);
  const { busy, run } = useTask();
  const setOpen = (open: boolean) => {
    updateArgs({ open });
    args.onOpenChange(open);
  };
  return (
    <Frame width="sm" className="min-h-80">
      <div className="grid justify-items-center gap-4">
        {deleted ? (
          <>
            <p role="status" className="text-base text-body">
              “Kasım Kampanyası” silindi.
            </p>
            <Button variant="secondary" onClick={() => setDeleted(false)}>
              Örneği Sıfırla
            </Button>
          </>
        ) : (
          <>
            <div className="w-full rounded-xl bg-overlay p-4 text-center shadow-raised">
              <p className="text-read font-semibold text-strong">Kasım Kampanyası</p>
              <p className="text-small text-muted">14 Rapor</p>
            </div>
            <Button variant="danger" onClick={() => setOpen(true)}>
              Projeyi Sil
            </Button>
          </>
        )}
      </div>
      <Dialog
        {...live}
        onOpenChange={setOpen}
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setOpen(false)}>
              Vazgeç
            </Button>
            <Button
              variant="danger"
              aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
              onClick={() =>
                run("delete", () => {
                  setDeleted(true);
                  setOpen(false);
                })
              }
            >
              {busy ? "Siliniyor" : "Kalıcı Olarak Sil"}
            </Button>
          </>
        }
      />
    </Frame>
  );
}

const meta = {
  title: "Bileşenler/Menü ve Pencereler/Modal Pencere (Dialog)",
  id: "dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Yerel `<dialog>` + `showModal()`: odak tuzağı, Escape ve üst katman tarayıcıdan; arka plana tıklayınca kapanma, odağın açan butona dönmesi ve kaydırma kilidi bileşenden. Form doldurulan diyalogda `dismissible={false}` ver; yıkıcı onayda ilk odak `data-autofocus` ile “Vazgeç”te.",
      },
    },
  },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Projeyi Sil",
    description: "“Kasım Kampanyası” ve içindeki 14 rapor kalıcı olarak silinir. Bu işlem geri alınamaz.",
    size: "sm",
    dismissible: true,
  },
  render: function Render(args) {
    return <DeleteProject {...args} />;
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan (Kapalı)",
  play: testOnly(async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Projeyi Sil" }));
    const dialog = await screen.findByRole("dialog", { name: "Projeyi Sil" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Kalıcı Olarak Sil" }));
    await expect(await canvas.findByText("“Kasım Kampanyası” silindi.", undefined, { timeout: 3000 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Örneği Sıfırla" }));
    await settle(globals);
  }),
};

export const OpensOnClick: Story = {
  name: "Tıklayınca Açılır",
  tags: ["!autodocs"],
  play: async ({ args, canvasElement, globals }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Projeyi Sil" }));
    const dialog = await screen.findByRole("dialog", { name: "Projeyi Sil" });
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Vazgeç" })).toHaveFocus());
    await settle(globals);
  },
};

export const FocusReturns: Story = {
  name: "Kapanınca Odak Geri Döner",
  tags: ["!autodocs"],
  play: async ({ args, canvasElement, globals }) => {
    const trigger = within(canvasElement).getByRole("button", { name: "Projeyi Sil" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Projeyi Sil" });
    // A double click on the button opens the dialog once: its second press lands on the backdrop.
    dialog.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(within(dialog).getByRole("button", { name: "Kapat" }));
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(trigger).toHaveFocus());
    await settle(globals);
  },
};

export const Open: Story = {
  name: "Açık",
  tags: ["!autodocs"],
  args: { open: true },
  play: async ({ globals }) => {
    await settle(globals);
  },
};

function InviteDialog({ initialOpen }: { initialOpen: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [sentTo, setSentTo] = useState("");
  const [email, setEmail] = useState("");
  const { busy, run } = useTask();
  const send = () => {
    const to = email.trim() || "mert.aksoy@ozdemir.example";
    run("invite", () => {
      setSentTo(to);
      setOpen(false);
      setEmail("");
    });
  };
  return (
    <div className="grid justify-items-center gap-3">
      <Button onClick={() => setOpen(true)}>Üye Davet Et</Button>
      <p role="status" className="min-h-5 text-small text-muted">
        {sentTo ? `Davet ${sentTo} adresine gönderildi.` : ""}
      </p>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Üye Davet Et"
        description="Davet bağlantısı 7 gün geçerli olur."
        size="md"
        dismissible={false}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Vazgeç
            </Button>
            <Button aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={send}>
              {busy ? "Gönderiliyor" : "Davet Gönder"}
            </Button>
          </>
        }
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <Field label="E-posta" name="email" type="email" placeholder="mert.aksoy@ozdemir.example" value={email} onChange={(event) => setEmail(event.target.value)} data-autofocus />
          <Field label="Rol" name="rol" defaultValue="Düzenleyici" hint="Yönetici, Düzenleyici ya da Okuyucu." />
        </form>
      </Dialog>
    </div>
  );
}

export const WithFormOpen: Story = {
  name: "Formlu (Açık, Dışarı Tıklamayla Kapanmaz)",
  tags: ["!autodocs"],
  render: () => (
    <Frame width="sm" className="min-h-96">
      <div className="flex justify-center">
        <InviteDialog initialOpen />
      </div>
    </Frame>
  ),
  play: async ({ globals }) => {
    await settle(globals);
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="sm · Yıkıcı Onay">
        <SizedDialog size="sm" title="Kaydı Sil" body="Bu kayıt kalıcı olarak silinir." />
      </Cell>
      <Cell label="md · Form">
        <InviteDialog initialOpen={false} />
      </Cell>
      <Cell label="lg · Uzun İçerik, Kaydırılır">
        <SizedDialog
          size="lg"
          title="Kullanım Koşulları"
          body={Array.from({ length: 12 }, (_, i) => `${i + 1}. madde: Hizmet, Acme Yazılım A.Ş. tarafından sunulur ve hesabınızdaki veriler Türkiye'deki veri merkezlerinde saklanır.`).join(" ")}
        />
      </Cell>
    </Gallery>
  ),
};

function SizedDialog({ size, title, body }: { size: "sm" | "md" | "lg"; title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {title}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        size={size}
        footer={<Button onClick={() => setOpen(false)}>Tamam</Button>}
      >
        <p className="text-base text-body">{body}</p>
      </Dialog>
    </>
  );
}

function LongRecords(args: ComponentProps<typeof Dialog>) {
  const [open, setOpen] = useState(args.open);
  const [saved, setSaved] = useState(false);
  const { busy, run } = useTask();
  return (
    <Frame width="sm" className="min-h-80">
      <div className="grid justify-items-center gap-3">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Okuma Kaydını Aç
        </Button>
        <p role="status" className="text-small text-muted">
          {saved ? `${LONG_ROWS.length} satır kaydedildi.` : ""}
        </p>
      </div>
      <Dialog
        {...args}
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button
            aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined}
            onClick={() =>
              run("save", () => {
                setSaved(true);
                setOpen(false);
              })
            }
          >
            {busy ? "Kaydediliyor" : "Kaydet"}
          </Button>
        }
      >
        <ul className="grid gap-3 text-base text-body">
          {LONG_ROWS.map((row) => (
            <li key={row}>{row}</li>
          ))}
        </ul>
      </Dialog>
    </Frame>
  );
}

/** Uzun içerik: gövde kendi içinde kayar, başlık ve eylemler sabit, taşan yönde ince gölge, arka sayfa kilitli. */
export const LongContent: Story = {
  name: "Uzun İçerik (Gövde Kayar)",
  tags: ["!autodocs"],
  args: { open: true, size: "md", title: "Toplu Okuma Kaydı", description: "Kaydırırken başlık ve eylem çubuğu yerinde kalır." },
  render: function Render(args) {
    return <LongRecords {...args} />;
  },
  play: async ({ globals }) => {
    const dialog = await screen.findByRole("dialog", { name: "Toplu Okuma Kaydı" });
    const body = dialog.querySelector<HTMLElement>("[data-scroll-body]")!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await expect(getComputedStyle(body).overscrollBehaviorY).toBe("contain");
    await expect(getComputedStyle(body).overflowY).toBe("auto");
    body.scrollTo({ top: 120, behavior: "instant" });
    await settle(globals);
    await waitFor(() => expect(within(dialog).getByRole("heading", { name: "Toplu Okuma Kaydı" })).toBeVisible());
    await expect(within(dialog).getByRole("button", { name: "Kaydet" })).toBeVisible();
  },
};

function UploadDialog() {
  const [open, setOpen] = useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen} title="Fatura Yükle" footer={<Button onClick={() => setOpen(false)}>Faturayı Kaydet</Button>}>
      <div className="grid gap-4">
        <Field label="Açıklama" name="note" />
        <label className="grid gap-1 text-small text-body">
          Fatura dosyası
          <input type="file" className="text-base" />
        </label>
      </div>
    </Dialog>
  );
}

/** Dosya seçicide İptal: `<input type="file">`ın `cancel` olayı kabarcıklanır, diyalog açık ve yazılan yerinde kalır. */
export const FilePickerCancel: Story = {
  name: "Dosya Seçmekten Vazgeçince Açık Kalır",
  tags: ["!autodocs"],
  render: () => (
    <Frame width="sm" className="min-h-96">
      <UploadDialog />
    </Frame>
  ),
  play: async ({ globals }) => {
    const dialog = await screen.findByRole<HTMLDialogElement>("dialog", { name: "Fatura Yükle" });
    const note = within(dialog).getByLabelText("Açıklama");
    await userEvent.type(note, "Kasım kirası");
    within(dialog).getByLabelText("Fatura dosyası").dispatchEvent(new Event("cancel", { bubbles: true }));
    await settle(globals);
    await expect(dialog.open).toBe(true);
    await expect(note).toHaveValue("Kasım kirası");
    // Diyaloğun kendi `cancel`ı (Escape) hâlâ kapatır.
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await waitFor(() => expect(dialog.open).toBe(false));
  },
};
