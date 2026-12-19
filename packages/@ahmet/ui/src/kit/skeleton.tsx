// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { cn } from "../utils";

/**
 * Yükleme iskeleti, gelecek içeriğin ŞEKLİNDE: satır satır metin, avatar +
 * iki satır + sağda değer, başlıklı kart. Yer tuttuğu için içerik geldiğinde
 * sayfa zıplamaz. Genel bir dönen halka yerine bunu kullan.
 *
 * Şablonun `components/ui/Skeleton.tsx`ünün genişletilmiş hali; ikisi aynı
 * `.skeleton` yardımcısını (app/globals.css) kullanır. Hareketi azaltan
 * kullanıcıda nabız durur (globals.css'teki genel kural).
 *
 * PARILTI ("board" dili, 2026-11; tek parıltı 2026-12): nabız yerine soldan
 * sağa geçen bir ışık şeridi. Şerit bir RENK degradesi değil, zemin
 * tonunun saydamdan saydama açılıp kapanan bir parlaklığı; degrade
 * disiplinine (globals.css başı) girmez.
 *
 * UZAYDA TEK PARILTI: şerit her blokta ayrı ayrı değil, EKRAN boyunca tek
 * bir ışık olarak geçer. Degrade `background-attachment: fixed` ile görüntü
 * alanına sabitlenir; her blok o tek ışığın kendi altına düşen parçasını
 * gösterir. Saat de tek: animasyon blokta değil sayfa kökünde
 * (`:root:has(.ui-shimmer)`) kayıtlı bir CSS değişkenini (`@property`)
 * sürer, bloklar onu miras alır; sonradan takılan blok aynı ışığa aynı anda
 * katılır, ayrı saatle başlamaz. Kök animasyonu yalnız ekranda iskelet
 * varken koşar. Satır satır dalga ya da her
 * çubukta ayrı kayan şerit ekranda kıpırtı yapar; tek ışık sakin okunur.
 * Dönüştürülmüş (`transform`) bir atanın içinde tarayıcı sabit eki yerel
 * sayar: şerit yine geçer, yalnız bloklar arası eşzamanlılık gevşer.
 * Hareketi azaltan kullanıcıda şerit HİÇ çizilmez (`no-preference`
 * sorgusu), blok durağan kalır; globals.css'in nabzı da zaten durur.
 *
 * Ekran okuyucuya gizli. "Yükleniyor" bilgisini KAP verir:
 *   <section aria-busy="true"> … <SkeletonCard /> … </section>
 */

const SHIMMER = `
@property --ui-shimmer-x { syntax: "<length>"; inherits: true; initial-value: 0px; }
@media (prefers-reduced-motion: no-preference) {
  /* Tek saat: animasyon sayfa kökünde ve yalnız ekranda iskelet varken
     koşar; bloklar konumu miras alır. */
  :root:has(.ui-shimmer) { animation: ui-shimmer 1.8s ease-in-out infinite; }
  .ui-shimmer {
    --ui-shimmer-light: color-mix(in srgb, var(--page-bg) 60%, transparent);
    animation: none;
    background-image: linear-gradient(90deg, transparent 45%, var(--ui-shimmer-light) 50%, transparent 55%);
    background-size: 300vw 100%;
    background-repeat: no-repeat;
    background-attachment: fixed;
    background-position: var(--ui-shimmer-x) 0;
  }
  /* Koyuda sayfa zemini bloktan KOYU: şerit sönük bir gölgeye dönerdi.
     Orada ışığı yükselmiş yüzey tonu taşır (beyazın %7'si). */
  :root[data-theme="dark"] .ui-shimmer { --ui-shimmer-light: var(--surface-raised); }
}
/* Işık görüntünün ortasında (150vw): ekranın solunun dışından (-110vw)
   sağının dışına (110vw) geçer. */
@keyframes ui-shimmer { from { --ui-shimmer-x: -260vw; } to { --ui-shimmer-x: -40vw; } }
`;

export function Skeleton({ className }: { className?: string }) {
  return (
    <>
      <style href="ui-skeleton" precedence="default">
        {SHIMMER}
      </style>
      <span aria-hidden className={cn("skeleton ui-shimmer block rounded-sm", className)} />
    </>
  );
}

/** Paragraf: son satır kısa, gerçek metin gibi biter. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("block space-y-2.5", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-3.5", i === lines - 1 && lines > 1 ? "w-3/5" : "w-full")} />
      ))}
    </span>
  );
}

/**
 * Liste satırı: avatar, iki satır, sağda sayı. `DataTable` ya da liste
 * yüklenirken satır sayısı kadar bas; satır yüksekliği gerçeğiyle aynı.
 */
export function SkeletonRow({ avatar = true, value = true, className }: { avatar?: boolean; value?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("flex min-h-14 items-center gap-3 py-2", className)}>
      {avatar ? <Skeleton className="size-9 shrink-0 rounded-full" /> : null}
      <span className="block min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
      </span>
      {value ? <Skeleton className="h-4 w-14 shrink-0" /> : null}
    </span>
  );
}

/** Panel kartı: başlık, künye, metin ve altta buton yeri. Gri kuyu, kenarlıksız. */
export function SkeletonCard({ lines = 3, action = true, className }: { lines?: number; action?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("block rounded-xl bg-surface p-5 sm:p-6", className)}>
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="mt-2 h-3 w-1/4" />
      <SkeletonText lines={lines} className="mt-5" />
      {action ? <Skeleton className="mt-6 h-11 w-28 rounded-md" /> : null}
    </span>
  );
}
