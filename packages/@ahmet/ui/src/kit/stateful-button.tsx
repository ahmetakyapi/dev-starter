// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Spinner } from "./spinner";
import { cn } from "../utils";

/**
 * Durumlu buton: tek buton bir isteğin bütün ömrünü kendi yüzünde gösterir.
 * Bekliyor → yükleniyor (spinner) → başarı (onay işareti çizilir) ya da hata
 * (buton bir kez sallanır, yüzü "Yeniden Dene" olur) → `resetMs` sonra başa
 * döner. Sonuç için ayrı bir bildirim ya da satır açmaya gerek kalmaz.
 *
 * NE ZAMAN: sonucu butonun yanında okunması yeten kısa istek (Kaydet,
 * Gönder, Davet Et, Bağlantıyı Sına). NE ZAMAN DEĞİL: hata nedeninin
 * okunması gereken form (alan altında satır içi hata), saniyelerce süren iş
 * (`progress`), sonucu başka yere götüren eylem (yönlendirme varsa başarı
 * yüzü görünmeden kaybolur), panoya kopyalama (`copy-button`).
 *
 * NASIL ÇALIŞIR: `onAction` bir Promise döndürür; buton durumu KENDİSİ
 * yürütür (çözülürse başarı, reddederse hata). Yüklenirken ve başarı
 * yüzündeyken tıklama YUTULUR (çift gönderim yok); hata yüzünde tıklama
 * yeniden dener. Buton `disabled` yapılmaz, `aria-disabled` alır: odak
 * kaybolmaz, klavye kullanıcısı sonucu aynı yerde duyar. `status` verilirse
 * durum DIŞARIDAN sürülür (ör. `useActionState` ile); o zaman başa dönüş de
 * çağıranın işidir.
 *
 * GENİŞLİK: etiket değişir, genişlik DEĞİŞMEZ (decisions.md → "açık
 * kararlar kapandı" #3). Dört yüz de aynı ızgara hücresinde üst üste durur;
 * etkin olmayanlar `invisible` + `aria-hidden`, en genişi butonun boyunu
 * belirler. Genişlik anime edilmez: zıplayan buton komşuları ve tıklama
 * hedefini kaydırırdı. `fluid` ile buton kabı doldurur (form altı, telefon).
 *
 * ERİŞİLEBİLİRLİK: yüklenirken `aria-busy`; sonuç ayrı bir
 * `aria-live="polite"` bölgesinde okunur ("Kaydedildi", "İşlem
 * tamamlanamadı"). Buton içindeki spinner sessizdir (aynı cümle iki kez
 * okunmaz). Hata yalnız renkle değil ikon ve metinle de söylenir. 44 px.
 * Hareketi azaltanda sallanma ve çizilme yok, spinner durağan yay olur.
 * Devre dışıyken imleç `default` (yasak işareti hata gibi okunur).
 *
 * Kaynak: Canlı Karo turu (yalnız davranış ve yapı).
 *
 *   <StatefulButton onAction={() => saveProfile(form)} successLabel="Kaydedildi">Kaydet</StatefulButton>
 */

const CSS = `
@keyframes ui-stateful-draw { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
@keyframes ui-stateful-shake { 0%, 100% { translate: 0 0; } 20% { translate: -5px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 3px 0; } }
.ui-stateful-check path { stroke-dasharray: 24; animation: ui-stateful-draw 320ms var(--ease-brand) 60ms both; }
.ui-stateful[data-status="error"] { animation: ui-stateful-shake 360ms var(--ease-brand) both; }
@media (prefers-reduced-motion: reduce) {
  .ui-stateful-check path, .ui-stateful[data-status="error"] { animation: none; }
}`;

export type StatefulButtonStatus = "idle" | "loading" | "success" | "error";

const TONES = {
  primary: "bg-cta text-on-brand shadow-cta",
  neutral: "bg-overlay text-strong shadow-raised",
} as const;

type StatefulButtonProps = {
  /** Bekleme yüzü: eylemin adı ("Kaydet"). */
  children: ReactNode;
  /** İstek. Çözülürse başarı, reddederse hata yüzü. */
  onAction?: () => Promise<unknown>;
  /** Dışarıdan sür: verilirse iç durum yok sayılır. */
  status?: StatefulButtonStatus;
  loadingLabel?: string;
  successLabel?: string;
  /** Hata yüzündeki buton metni; tıklama yeniden dener. */
  retryLabel?: string;
  /** Hata olduğunda ekran okuyucuya okunan cümle. */
  errorMessage?: string;
  /** Sonuç yüzü kaç ms sonra başa döner (yalnız `onAction` ile). */
  resetMs?: number;
  tone?: keyof typeof TONES;
  /** Kabı doldur; genişlik durumla değişmez. */
  fluid?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
};

export function StatefulButton({
  children,
  onAction,
  status: controlled,
  loadingLabel = "Kaydediliyor",
  successLabel = "Kaydedildi",
  retryLabel = "Yeniden Dene",
  errorMessage = "İşlem tamamlanamadı",
  resetMs = 2400,
  tone = "primary",
  fluid = false,
  disabled = false,
  type = "button",
  className,
}: StatefulButtonProps) {
  const [own, setOwn] = useState<StatefulButtonStatus>("idle");
  const timer = useRef<number | undefined>(undefined);
  const run = useRef(0);
  const status = controlled ?? own;

  useEffect(
    () => () => {
      run.current += 1; // sökülen butonun bekleyen isteği durum yazmasın
      window.clearTimeout(timer.current);
    },
    [],
  );

  function onClick() {
    if (disabled || status === "loading" || status === "success" || !onAction) return;
    const mine = ++run.current;
    window.clearTimeout(timer.current);
    setOwn("loading");
    const finish = (next: StatefulButtonStatus) => {
      if (mine !== run.current) return;
      setOwn(next);
      timer.current = window.setTimeout(() => {
        if (mine === run.current) setOwn("idle");
      }, resetMs);
    };
    let result: Promise<unknown>;
    try {
      result = Promise.resolve(onAction());
    } catch (error) {
      result = Promise.reject(error);
    }
    result.then(
      () => finish("success"),
      () => finish("error"),
    );
  }

  // Dört yüz hep çizilir, yalnız biri görünür: en geniş yüz hücreyi, hücre butonu boyar.
  const faces: Record<StatefulButtonStatus, ReactNode> = {
    idle: children,
    loading: (
      <>
        {status === "loading" ? <Spinner size="sm" tone="current" label={null} /> : <span aria-hidden className="size-4" />}
        {loadingLabel}
      </>
    ),
    success: (
      <>
        {/* Çizilme sınıfı yalnız başarı yüzü açıkken: sınıf eklenince animasyon o an başlar. */}
        <Check aria-hidden className={cn("size-4", status === "success" && "ui-stateful-check")} strokeWidth={2.5} />
        {successLabel}
      </>
    ),
    error: (
      <>
        <RotateCw aria-hidden className="size-4" />
        {retryLabel}
      </>
    ),
  };

  const inert = status === "loading" || status === "success";

  return (
    <>
      <style href="ui-stateful-button" precedence="default">
        {CSS}
      </style>
      <button
        type={type}
        data-status={status}
        aria-busy={status === "loading" || undefined}
        aria-disabled={disabled || inert || undefined}
        onClick={(event) => {
          // Gönder butonu olarak da yüklenirken ikinci gönderimi yutar.
          if (disabled || inert) event.preventDefault();
          onClick();
        }}
        className={cn(
          "ui-stateful inline-grid min-h-11 place-items-center rounded-md px-4 text-base font-semibold whitespace-nowrap",
          "transition-[background-color,color,opacity,scale] duration-200",
          status === "error" ? "bg-danger-wash text-danger" : TONES[tone],
          fluid && "w-full",
          disabled ? "cursor-default opacity-50" : status === "loading" ? "cursor-progress" : status === "success" ? "cursor-default" : "active:scale-[0.97]",
          className,
        )}
      >
        {(Object.keys(faces) as StatefulButtonStatus[]).map((key) => (
          <span
            key={key}
            aria-hidden={key === status ? undefined : true}
            className={cn("inline-flex items-center justify-center gap-2 [grid-area:1/1]", key !== status && "invisible")}
          >
            {faces[key]}
          </span>
        ))}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "success" ? successLabel : status === "error" ? errorMessage : ""}
      </span>
    </>
  );
}
