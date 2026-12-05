// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, RotateCw } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Spinner } from "./spinner";
import { SPRING } from "../variants";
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
 * GENİŞLİK: etiket değişince buton zıplamaz; içerik ölçülür ve genişlik
 * yayla izlenir. Bu, düzeni etkileyen tek harekettir ve yalnız durum
 * değişiminde, tek öğede çalışır. `fluid` ile buton kabı doldurur ve
 * genişlik hiç oynamaz (form altı, telefon).
 *
 * ERİŞİLEBİLİRLİK: yüklenirken `aria-busy`; sonuç ayrı bir
 * `aria-live="polite"` bölgesinde okunur ("Kaydedildi", "İşlem
 * tamamlanamadı"). Buton içindeki spinner sessizdir (aynı cümle iki kez
 * okunmaz). Hata yalnız renkle değil ikon ve metinle de söylenir. 44 px.
 * Hareketi azaltanda sallanma ve çizilme yok, genişlik anında değişir,
 * spinner durağan yay olur.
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
  const reduce = useReducedMotion();
  const [own, setOwn] = useState<StatefulButtonStatus>("idle");
  const [width, setWidth] = useState<number | null>(null);
  const content = useRef<HTMLSpanElement>(null);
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

  // İçerik (etiket, yazı tipi, kap) değiştikçe hedef genişlik yeniden ölçülür.
  useLayoutEffect(() => {
    const node = content.current;
    if (!node || fluid) return;
    const measure = () => setWidth(Math.ceil(node.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [fluid]);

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

  const face =
    status === "loading" ? (
      <>
        <Spinner size="sm" tone="current" label={null} />
        {loadingLabel}
      </>
    ) : status === "success" ? (
      <>
        <Check aria-hidden className="ui-stateful-check size-4" strokeWidth={2.5} />
        {successLabel}
      </>
    ) : status === "error" ? (
      <>
        <RotateCw aria-hidden className="size-4" />
        {retryLabel}
      </>
    ) : (
      children
    );

  const inert = status === "loading" || status === "success";

  return (
    <>
      <style href="ui-stateful-button" precedence="default">
        {CSS}
      </style>
      <m.button
        type={type}
        data-status={status}
        aria-busy={status === "loading" || undefined}
        aria-disabled={disabled || inert || undefined}
        onClick={(event) => {
          // Gönder butonu olarak da yüklenirken ikinci gönderimi yutar.
          if (disabled || inert) event.preventDefault();
          onClick();
        }}
        initial={false}
        animate={fluid || width === null ? undefined : { width }}
        transition={reduce ? { duration: 0 } : SPRING.snappy}
        className={cn(
          "ui-stateful inline-flex min-h-11 items-center justify-center overflow-hidden rounded-md text-base font-semibold whitespace-nowrap",
          "transition-[background-color,color,opacity] duration-200",
          status === "error" ? "bg-danger-wash text-danger" : TONES[tone],
          fluid && "w-full",
          disabled ? "cursor-not-allowed opacity-50" : status === "loading" ? "cursor-progress" : status === "success" ? "cursor-default" : "active:opacity-90",
          className,
        )}
      >
        <span ref={content} className="inline-flex shrink-0 items-center justify-center gap-2 px-4">
          {face}
        </span>
      </m.button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "success" ? successLabel : status === "error" ? errorMessage : ""}
      </span>
    </>
  );
}
