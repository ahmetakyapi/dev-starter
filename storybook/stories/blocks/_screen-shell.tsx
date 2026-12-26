"use client";

import { LogOut, Paperclip, X } from "lucide-react";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";

import { LiveShell, type SideRow, type SideView } from "../samples/_live-shell";
import { BRAND, NAV, ROUTES, SignOutButton, USER } from "./_shared";

/**
 * The shell of the product screens: every sidebar place opens a page, search
 * works and signing out asks first. Names and numbers are invented.
 */

const row = (id: string, title: string, detail: string, value: string, status: string, tone: SideRow["tone"], facts: SideRow["facts"], open = false): SideRow => ({ id, title, detail, value, status, tone, facts, open });

const PLACES: Readonly<Record<string, SideView>> = {
  [ROUTES.pano]: {
    title: "Pano",
    note: "Destek ekibinin bugünkü durumu.",
    rows: [
      row("p1", "Açık Talep", "Bugün 09:00'dan beri", "41", "Artıyor", "warning", [["Dün", "34"]]),
      row("p2", "İlk Yanıt Süresi", "Son 24 saat", "18 dk", "İyi", "success", [["Hedef", "30 dk"]]),
      row("p3", "Memnuniyet", "Son 7 gün", "%94", "İyi", "success", [["Yanıtlayan", "212"]]),
    ],
  },
  [ROUTES.gelen]: {
    title: "Gelen Kutusu",
    note: "Yanıt bekleyen talepler.",
    action: { label: "Çözüldü İşaretle", done: "Çözüldü" },
    rows: [
      row("g1", "Siparişim 6 gündür aynı şubede", "Mert Aksoy · T-4821", "09:12", "Açık", "warning", [["Konu", "Kargo"]], true),
      row("g2", "Faturada eski adres görünüyor", "Elif Yıldız · T-4819", "08:47", "Açık", "warning", [["Konu", "Fatura"]], true),
      row("g3", "Ürün kutusu hasarlı geldi", "Emre Koç · T-4802", "Dün", "Açık", "warning", [["Konu", "Kargo"]], true),
    ],
  },
  [ROUTES.asistan]: {
    title: "Asistan",
    note: "Son sohbetler.",
    rows: [
      row("s1", "Destek Talepleri Özeti", "Bugün 14:20", "12 ileti", "Tamamlandı", "success", [["Model", "Fable 5"]]),
      row("s2", "İade Metni Taslağı", "Dün", "6 ileti", "Tamamlandı", "success", [["Model", "Fable 5"]]),
      row("s3", "Kargo Gecikme Nedenleri", "22 Aralık", "9 ileti", "Tamamlandı", "success", [["Model", "Fable 5"]]),
    ],
  },
  [ROUTES.ekip]: {
    title: "Ajan Ekibi",
    note: "Ajanların onayını bekleyen işler.",
    action: { label: "Onayla", done: "Onaylandı" },
    rows: [
      row("e1", "12 siparişe iade", "Rapor Asistanı", "₺8.420", "Onay Bekliyor", "warning", [["Kanıt", "12 talep"]], true),
      row("e2", "Kargo gecikme bildirimi", "Yazar Ajan", "214 kişi", "Onay Bekliyor", "warning", [["Kanal", "E-posta"]], true),
      row("e3", "Yardım makalesi güncellemesi", "Araştırmacı Ajan", "1 makale", "Onay Bekliyor", "warning", [["Makale", "İade süresi"]], true),
    ],
  },
  [ROUTES.raporlar]: {
    title: "Raporlar",
    note: "Hazır destek raporları.",
    rows: [
      row("r1", "Haftalık Destek Raporu", "15-21 Aralık", "PDF", "Hazır", "success", [["Talep", "286"]]),
      row("r2", "En Sık Üç Sorun", "Aralık", "PDF", "Hazır", "success", [["Kaynak", "1.284 talep"]]),
      row("r3", "İade Nedenleri", "Kasım", "PDF", "Hazır", "success", [["Kaynak", "96 iade"]]),
    ],
  },
  [ROUTES.ajanlar]: {
    title: "Ajanlar",
    note: "Çalışma alanındaki ajanlar.",
    action: { label: "Ajanı Başlat", done: "Çalışıyor" },
    rows: [
      row("a1", "Planlama Ajanı", "İşi adımlara böler", "41 iş", "Çalışıyor", "success", [["Onay ister", "Hayır"]]),
      row("a2", "Araştırmacı Ajan", "Kayıtları tarar", "28 iş", "Çalışıyor", "success", [["Onay ister", "Hayır"]]),
      row("a3", "Yazar Ajan", "Yanıt taslağı yazar", "Durdu", "Durduruldu", "neutral", [["Onay ister", "Evet"]], true),
    ],
  },
  [ROUTES.ayarlar]: {
    kind: "settings",
    title: "Ayarlar",
    note: "Çalışma alanı tercihleri.",
    groups: [{ title: "Bildirimler", items: [{ label: "Yeni talep atanınca", on: true }, { label: "Ajan onay isteyince", on: true }, { label: "Haftalık özet", on: false }] }],
  },
};

export function ScreenShell({
  current,
  groups = NAV,
  commands,
  signedOut,
  onSignedOut,
  children,
  ...shell
}: {
  current: string;
  groups?: ComponentProps<typeof LiveShell>["groups"];
  commands?: ComponentProps<typeof LiveShell>["commands"];
  /** Lets the page end the session itself (account deletion). */
  signedOut?: string;
  onSignedOut?: (message: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [own, setOwn] = useState("");
  const gone = signedOut || own;
  const views = { ...PLACES };
  delete views[current];
  if (gone) {
    return (
      <div className="grid min-h-dvh place-items-center bg-page p-6">
        <EmptyState
          titleAs="h1"
          icon={<LogOut />}
          title="Oturum Kapatıldı"
          hint={gone}
          action={
            <Button
              variant="brand"
              onClick={() => {
                setOwn("");
                onSignedOut?.("");
              }}
            >
              Yeniden Giriş Yap
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <>
      <LiveShell {...shell} brand={BRAND} groups={groups} current={current} views={views} commands={commands} user={USER} userAction={<SignOutButton onClick={() => setAsking(true)} />}>
        {children}
      </LiveShell>
      <Dialog
        open={asking}
        onOpenChange={setAsking}
        size="sm"
        title="Çıkış Yapılsın mı?"
        description="Kaydedilmemiş yanıt taslakları silinir."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAsking(false)}>
              Vazgeç
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setAsking(false);
                setOwn(`${USER.name} hesabından çıkış yapıldı.`);
              }}
            >
              Çıkış Yap
            </Button>
          </>
        }
      />
    </>
  );
}

/** The composer's "Dosya Ekle": a real file picker and a removable chip. */
export function useAttachment() {
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const node = (
    <>
      <input
        ref={input}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-label="Eklenecek Dosya"
        onChange={(event) => {
          setName(event.target.files?.[0]?.name ?? "");
          event.target.value = "";
        }}
      />
      {name ? (
        <p role="status" className="mb-2 flex w-fit max-w-full items-center gap-2 rounded-md bg-surface py-1 ps-3 pe-1 text-small text-strong">
          <Paperclip aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{name}</span>
          <button type="button" onClick={() => setName("")} aria-label="Eki Kaldır" className="inline-grid size-9 shrink-0 place-items-center rounded-sm text-muted hover:bg-surface-raised hover:text-strong">
            <X aria-hidden className="size-3.5" />
          </button>
        </p>
      ) : null}
    </>
  );
  return { node, attach: () => input.current?.click(), clear: () => setName("") };
}
