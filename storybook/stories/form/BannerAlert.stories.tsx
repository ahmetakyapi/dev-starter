import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RefreshCw } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { settle } from "./_a11y";

/** Closing hides the banner; one button brings it back. */
function Closable({ onDismiss, ...props }: ComponentProps<typeof BannerAlert>) {
  const [open, setOpen] = useState(true);
  return open ? (
    <BannerAlert
      {...props}
      onDismiss={() => {
        setOpen(false);
        onDismiss?.();
      }}
    />
  ) : (
    <div className="flex justify-center">
      <Button variant="secondary" size="sm" autoFocus onClick={() => setOpen(true)}>
        Uyarıyı Geri Getir
      </Button>
    </div>
  );
}

/** A banner that is solved by its action turns into the success it asked for. */
function Solved({ title, onReset }: { title: string; onReset: () => void }) {
  return (
    <div className="grid justify-items-start gap-3">
      <div className="w-full">
        <BannerAlert tone="success" title={title} announce />
      </div>
      <Button variant="ghost" size="sm" onClick={onReset}>
        Örneği Sıfırla
      </Button>
    </div>
  );
}

/** The first try fails, the second one connects. */
function Reconnect(props: ComponentProps<typeof BannerAlert>) {
  const [tries, setTries] = useState(0);
  const { busy, run } = useTask();
  if (tries >= 2) return <Solved title="Banka Bağlantısı Yenilendi, İşlemler Geliyor" onReset={() => setTries(0)} />;
  return (
    <BannerAlert
      {...props}
      announce={tries > 0}
      description={tries ? "Banka yanıt vermedi. Bir kez daha deneyin." : props.description}
      actions={
        <Button variant="secondary" size="sm" aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={() => run("bank", () => setTries((n) => n + 1))}>
          <RefreshCw aria-hidden /> {busy ? "Bağlanıyor" : tries ? "Tekrar Dene" : "Yeniden Bağla"}
        </Button>
      }
    />
  );
}

function Upload(props: ComponentProps<typeof BannerAlert>) {
  const [done, setDone] = useState(false);
  const { busy, run } = useTask();
  if (done) return <Solved title="Bildirgeler Yüklendi, Ödeme Sıraya Alındı" onReset={() => setDone(false)} />;
  return (
    <Closable
      {...props}
      actions={
        <Button variant="secondary" size="sm" aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={() => run("upload", () => setDone(true))}>
          {busy ? "Yükleniyor" : "Bildirge Yükle"}
        </Button>
      }
    />
  );
}

function DismissDemo() {
  const [plans, setPlans] = useState(false);
  const [chosen, setChosen] = useState("");
  if (chosen) return <Solved title={`${chosen} Plan Seçildi, Düzenleme Açık Kalacak`} onReset={() => setChosen("")} />;
  const actions: ReactNode = plans ? (
    <>
      <Button size="sm" onClick={() => setChosen("Yıllık")}>
        Yıllık, ₺1.200
      </Button>
      <Button variant="secondary" size="sm" onClick={() => setChosen("Aylık")}>
        Aylık, ₺120
      </Button>
    </>
  ) : (
    <Button variant="secondary" size="sm" onClick={() => setPlans(true)}>
      Plan Seç
    </Button>
  );
  return <Closable tone="warning" title="Deneme Süreniz 4 Gün Sonra Bitiyor" description="Panolarınız silinmez; yalnızca düzenleme kapanır." actions={actions} />;
}

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Uyarı Bandı (Banner)",
  id: "banner-alert",
  component: BannerAlert,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "Bir bölümün kalıcı durumunu bildirir (ödeme bilgisi eksik, eşitleme başarısız). Geçici sonuç için toast, kullanıcıyı durduran soru için diyalog kullanın. Ton tek kenar şeridiyle değil wash zemin ve ikonla kurulur; sonradan beliren satıra `announce` verin.",
      },
    },
  },
  args: {
    tone: "info",
    title: "Kur Bilgisi TCMB'den 15.30'da Güncellenir",
    description: "Gün içindeki dövizli işlemler önceki günün kuruyla gösterilir.",
    announce: false,
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["info", "success", "warning", "danger"] },
  },
  render: (args) => (
    <Frame width="lg">
      <Closable {...args} />
    </Frame>
  ),
} satisfies Meta<typeof BannerAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
};

export const FourTones: Story = {
  name: "Dört Ton",
  render: () => (
    <Frame width="lg">
      <div className="grid gap-3">
        <BannerAlert tone="info" title="Kur Bilgisi TCMB'den 15.30'da Güncellenir" />
        <BannerAlert tone="success" title="Eylül Kapanışı Tamamlandı" description="214 işlem eşleşti, fark yok." />
        <BannerAlert tone="warning" title="Fatura Adresi Eksik" description="Kasım faturası adres girilene kadar kesilmeyecek." />
        <BannerAlert tone="danger" title="Banka Eşitlemesi Başarısız" description="Banka bağlantısının süresi doldu." />
      </div>
    </Frame>
  ),
};

export const WithAction: Story = {
  name: "Eylemli",
  args: {
    tone: "danger",
    title: "Banka Eşitlemesi Başarısız",
    description: "Banka bağlantısının süresi doldu; son işlemler 28 Ekim'den beri gelmiyor.",
    actions: (
      <Button variant="secondary" size="sm">
        <RefreshCw aria-hidden /> Yeniden Bağla
      </Button>
    ),
  },
  render: (args) => (
    <Frame width="lg">
      <Reconnect {...args} />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yeniden Bağla" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Tekrar Dene" }, { timeout: 3000 }));
    await expect(await canvas.findByText("Banka Bağlantısı Yenilendi, İşlemler Geliyor", undefined, { timeout: 3000 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Örneği Sıfırla" }));
  },
};

export const Dismissible: Story = {
  name: "Kapatılabilir",
  render: () => (
    <Frame width="lg">
      <DismissDemo />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Uyarıyı Kapat" }));
    await expect(canvas.queryByText("Deneme Süreniz 4 Gün Sonra Bitiyor")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Uyarıyı Geri Getir" }));
    await expect(canvas.getByText("Deneme Süreniz 4 Gün Sonra Bitiyor")).toBeInTheDocument();
  },
};

export const OnDismiss: Story = {
  name: "Kapatılınca Haber Verir",
  args: { tone: "success", title: "Profil Güncellendi", description: undefined, onDismiss: fn() },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Uyarıyı Kapat" }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

export const LongText: Story = {
  name: "Uzun Metin",
  args: {
    tone: "warning",
    title: "Kasım Bordrosunda Üç Çalışanın SGK Bildirgesi Eksik Olduğu için Toplu Ödeme Bekletiliyor",
    description:
      "Ayşe Yılmaz, Mert Kaya ve Zeynep Demir için işe giriş bildirgesi yüklenmedi. Bildirgeler 15 Kasım'a kadar yüklenmezse ödeme bir sonraki döneme kayar ve gecikme cezası doğabilir.",
    onDismiss: fn(),
  },
  render: (args) => (
    <Frame width="lg">
      <Upload {...args} />
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        <Cell label="Bilgi, Yalnız Başlık" className="place-items-stretch">
          <BannerAlert tone="info" title="Kur Bilgisi TCMB'den 15.30'da Güncellenir" />
        </Cell>
        <Cell label="Başarı, Açıklamalı" className="place-items-stretch">
          <BannerAlert tone="success" title="Eylül Kapanışı Tamamlandı" description="214 işlem eşleşti, fark yok." />
        </Cell>
        <Cell label="Uyarı, Kapatılabilir" className="place-items-stretch">
          <BannerAlert tone="warning" title="Deneme Süreniz 4 Gün Sonra Bitiyor" description="Düzenleme kapanır, veriler kalır." onDismiss={() => {}} />
        </Cell>
        <Cell label="Hata, Eylemli" className="place-items-stretch">
          <BannerAlert
            tone="danger"
            title="Banka Eşitlemesi Başarısız"
            description="Bağlantının süresi doldu."
            actions={
              <Button variant="secondary" size="sm">
                <RefreshCw aria-hidden /> Yeniden Bağla
              </Button>
            }
          />
        </Cell>
      </Gallery>
    </div>
  ),
};
