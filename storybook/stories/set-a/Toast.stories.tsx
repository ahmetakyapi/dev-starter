import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Toaster, toast } from "@/components/ui/toast";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { settle } from "./_settle";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { testOnly } from "../_lib/testOnly";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const body = () => within(document.body);

function fireAll() {
  toast.info("Rapor Hazırlanıyor", { description: "Hazır olunca e-posta da gelecek." });
  toast.warning("Depolama %90 Dolu", { description: "Eski yedekleri silmeyi düşün." });
  toast.error("Ödeme Alınamadı", { description: "Kart limiti yetersiz; başka kart dene." });
  toast.success("Fatura Gönderildi", { description: "FTR-2026-0148 · Özdemir Zeytincilik" });
}

/** Tetikleyici butonlar: her biri bir tür. */
function Triggers() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="secondary" size="sm" onClick={() => toast.success("Taslak Kaydedildi")}>
        Başarı
      </Button>
      <Button variant="secondary" size="sm" onClick={() => toast.error("Ödeme Alınamadı", { description: "Kart limiti yetersiz; başka kart dene." })}>
        Hata
      </Button>
      <Button variant="secondary" size="sm" onClick={() => toast.warning("Oturum 5 Dakika İçinde Kapanacak")}>
        Uyarı
      </Button>
      <Button variant="secondary" size="sm" onClick={() => toast.info("Yeni Sürüm Yüklendi", { description: "Sayfayı yenileyince geçerli olur." })}>
        Bilgi
      </Button>
      <Button variant="secondary" size="sm" onClick={() => toast.undo("3 dosya silindi", () => toast.info("Dosyalar Geri Yüklendi"))}>
        Geri Al
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          void toast
            .promise(wait(1600).then(() => 12), {
              loading: "Fiyatlar güncelleniyor",
              success: (count) => `${count} ürünün fiyatı güncellendi`,
              error: "Fiyatlar güncellenemedi",
            })
            .catch(() => undefined)
        }
      >
        Promise
      </Button>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Anlık Bildirim (Toast)",
  id: "toast",
  component: Toaster,
  tags: ["autodocs"],
  beforeEach: () => {
    toast.dismiss();
  },
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "Bir eylemin sonucu, kısa süre: `<Toaster />` sayfada bir kez, `toast.success/error/warning/info/undo/promise` her yerden (bileşen dışından da). Hata assertive okunur ve kendiliğinden kapanmaz; en çok 3 görünür, fazlası \"+N bildirim daha\" hapında; sağa ya da aşağı kaydırınca kapanır. Aynı mesaj tekrar gelirse tek karoda \"×N\" sayacı olur; `toast.undo(..., { commit })` yıkıcı işi bildirim geri alınmadan kapanınca yapar (⌘Z geri alır). Karar gerekiyorsa diyalog, kalıcı durum için banner-alert.",
      },
    },
  },
  args: { timeout: 5000, limit: 3 },
  render: (args) => (
    <Frame width="lg">
      <Toaster {...args} />
      <Triggers />
    </Frame>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Başarı" }));
    await expect(await body().findByText("Taslak Kaydedildi")).toBeInTheDocument();
    await expect(body().getByRole("region", { name: /Bildirimler/ })).toBeInTheDocument();
  }),
};

export const ErrorToast: Story = {
  tags: ["!autodocs"],
  name: "Hata",
  // Base UI'ın bilinçli deseni: yüksek öncelikli bildirimin görünen karosu
  // odak dışarıdayken `aria-hidden`, ekran okuyucu onun gizli `role="alert"`
  // kopyasını okur (iki kez okunmasın diye). Karo `tabindex=0` taşıdığı için
  // axe bunu "aria-hidden-focus" sayar; odak bölgeye girince (Tab, F6)
  // `aria-hidden` kalkar. Yalnız bu kural, yalnız bu hikayede susar.
  parameters: { a11y: { config: { rules: [{ id: "aria-hidden-focus", enabled: false }] } } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Hata" }));
    // Hata iki yerde: görünen karo ve Base UI'ın gizli `role="alert"` kopyası.
    await expect((await body().findAllByText("Ödeme Alınamadı")).length).toBeGreaterThan(0);
    // Hata kendiliğinden kapanmaz; kapat butonu var. Base UI butonu yığın
    // kapalıyken ekran okuyucudan gizler (odak girince açılır), adla aranamaz.
    await expect(document.querySelector('[data-type="error"] button[aria-label="Bildirimi Kapat"]')).not.toBeNull();
  },
};

export const Undo: Story = {
  tags: ["!autodocs"],
  name: "Geri Al",
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Geri Al" }));
    await body().findByText("3 dosya silindi");
    // Bildirimdeki "Geri Al" tuvalin dışında (portal).
    const undo = body()
      .getAllByRole("button", { name: "Geri Al" })
      .find((button) => !canvasElement.contains(button));
    await expect(undo).toBeTruthy();
    await userEvent.click(undo!);
    await expect(await body().findByText("Dosyalar Geri Yüklendi")).toBeInTheDocument();
  },
};

export const PromiseFlow: Story = {
  tags: ["!autodocs"],
  name: "Yükleniyor → Sonuç",
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Promise" }));
    await expect(await body().findByText("Fiyatlar güncelleniyor")).toBeInTheDocument();
    await waitFor(() => expect(body().getByText("12 ürünün fiyatı güncellendi")).toBeInTheDocument(), { timeout: 4000 });
  },
};

export const Stacked: Story = {
  tags: ["!autodocs"],
  name: "Yığın ve Sayaç",
  play: async () => {
    fireAll();
    toast.info("Yedek Tamamlandı", { description: "Dün 23:00 · 1,2 GB" });
    await waitFor(() => expect(body().getByText("+2 bildirim daha")).toBeInTheDocument(), { timeout: 2000 });
  },
};

export const Dedupe: Story = {
  tags: ["!autodocs"],
  name: "Tekrar Birleşir",
  play: async () => {
    // Aynı tür + aynı başlık üç kez: üç karo değil, tek karo + "×3".
    toast.info("Bağlantı Yeniden Kuruldu");
    toast.info("Bağlantı Yeniden Kuruldu");
    toast.info("Bağlantı Yeniden Kuruldu");
    await waitFor(() => expect(document.querySelector("[data-toast-count]")?.textContent).toBe("×3 kez"));
    await expect(body().getAllByText("Bağlantı Yeniden Kuruldu")).toHaveLength(1);
  },
};

export const CommitLate: Story = {
  tags: ["!autodocs"],
  name: "Geç İşleyen Geri Al",
  play: async ({ canvasElement }) => {
    const log: string[] = [];
    // Kapatılan (geri alınmayan) bildirim işi ŞİMDİ yapar.
    const first = toast.undo("Kayıt arşivlendi", () => log.push("geri"), { commit: () => log.push("arşiv") });
    await body().findByText("Kayıt arşivlendi");
    await expect(log).toEqual([]);
    toast.dismiss(first);
    await waitFor(() => expect(log).toEqual(["arşiv"]));
    // Geri alınan bildirim işi hiç yapmaz.
    toast.undo("Fatura silindi", () => log.push("geri"), { commit: () => log.push("sil") });
    await body().findByText("Fatura silindi");
    // Bildirimdeki "Geri Al" tuvalin dışında (portal); tuvalde aynı adlı tetikleyici var.
    const undo = body()
      .getAllByRole("button", { name: "Geri Al" })
      .find((button) => !canvasElement.contains(button));
    await userEvent.click(undo!);
    await waitFor(() => expect(log).toEqual(["arşiv", "geri"]));
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: (args) => (
    <Gallery cols={2}>
      <Toaster {...args} />
      <Cell label="Dört tür: önde başarı, arkada hata, uyarı, bilgi (fare gelince yığın açılır)">
        <Button variant="secondary" onClick={fireAll}>
          Dördünü Göster
        </Button>
      </Cell>
      <Cell label="Eylem ve promise">
        <Triggers />
      </Cell>
    </Gallery>
  ),
  play: async () => {
    fireAll();
    await expect(await body().findByText("Fatura Gönderildi")).toBeInTheDocument();
  },
};

export const UpdateProgress: Story = {
  tags: ["!autodocs"],
  name: "İlerleme Güncellemesi",
  // Kısa varsayılan süre: yükleniyor sayılmayan bildirim beklerken kapanırdı.
  args: { timeout: 300 },
  play: async () => {
    const id = toast.loading("Dosya yükleniyor", { description: "rapor.pdf" });
    await body().findByText("Dosya yükleniyor");
    toast.update(id, "Dosya yükleniyor: %60");
    await expect(await body().findByText("Dosya yükleniyor: %60")).toBeInTheDocument();
    await wait(900);
    await expect(body().getByText("Dosya yükleniyor: %60").closest("[data-type]")).toHaveAttribute("data-type", "loading");
    await expect(body().getByText("rapor.pdf")).toBeInTheDocument();
    // Tür verilince yeni durum: sonuç bildirimi okuma süresiyle kapanır.
    toast.update(id, "Dosya yüklendi", { type: "success", timeout: 400 });
    await expect((await body().findByText("Dosya yüklendi")).closest("[data-type]")).toHaveAttribute("data-type", "success");
    await waitFor(() => expect(body().queryByText("Dosya yüklendi")).toBeNull(), { timeout: 3000 });
  },
};

function Moment() {
  const [files, setFiles] = useState(["Eylül Faturaları.pdf", "Sevkiyat Listesi.xlsx"]);
  const remove = () => {
    setFiles([]);
    toast.undo("2 Dosya Silindi", () => setFiles(["Eylül Faturaları.pdf", "Sevkiyat Listesi.xlsx"]), { id: "moment", timeout: 0 });
  };
  useEffect(() => {
    toast.success("Fatura Gönderildi", { id: "moment-sent", description: "FTR-2026-0148 · Özdemir Zeytincilik", timeout: 0 });
  }, []);
  return (
    <>
      <Toaster />
      {/* Right above the toasts, so action and result are one glance. */}
      <div className="fixed right-4 bottom-32 grid w-[min(100vw-2rem,22.5rem)] gap-2 rounded-2xl bg-surface p-4 sm:right-6">
        {files.length ? (
          files.map((name) => (
            <p key={name} className="flex items-center gap-2 text-base text-strong">
              <FileText aria-hidden className="size-4 text-muted" /> {name}
            </p>
          ))
        ) : (
          <p className="text-base text-muted">Klasör boş.</p>
        )}
        <Button variant="secondary" size="sm" className="justify-self-start" disabled={!files.length} onClick={remove}>
          Dosyaları Sil
        </Button>
      </div>
    </>
  );
}

export const AfterAction: Story = {
  name: "Bildirim Anı",
  tags: ["!autodocs"],
  render: () => <Moment />,
};
