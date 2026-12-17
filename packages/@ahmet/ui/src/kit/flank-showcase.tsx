// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Kanatlı vitrin: hizmet ya da özellik bölümü. Ortada TEK bir görsel
 * (elde telefon, ürün çizimi, `DeviceFrame`), iki yanında üst üste dizilmiş
 * özellik kartları (tipik 3 + 3). Göz önce ortadaki ürünü görür, sonra
 * kartları iki yandan okur: "bu uygulama şunları yapar" bölümü. Işıltı
 * turu (10 Aralık 2026), yalnız dil ve davranış.
 *
 * NE ZAMAN: tek ürünün 4-6 yeteneği, her biri bir başlık + iki üç satırlık
 * açıklama. Ortadaki görsel ürünün kendisi.
 *
 * NE ZAMAN DEĞİL: ikiden az ya da sekizden çok özellik (bento ya da liste
 * kullan); karşılaştırma, fiyat (onlar tabloda); her kart ayrı bir sayfaya
 * gidiyorsa (kart bağlantı değildir, bağlantılı ızgara kur).
 *
 * NASIL ÇALIŞIR: `md` üstünde üç sütun (`1fr auto 1fr`): sol liste, görsel,
 * sağ liste; kartlar dikeyde ortalanır. `md` altında görsel ÜSTE çıkar
 * (yalnız görsel sıra; DOM sırası sol kartlar, görsel, sağ kartlar), kartlar
 * telefonda tek, `sm`de iki sütun (tek kalan son kart iki sütunu kaplar).
 * Kart: `rounded-2xl bg-surface` + kıl halka, ağır gölge yok; üstte soluk
 * ikon (kare kutu YOK), başlık `text-lead`, açıklama `text-base text-muted`.
 * `glow`: görselin arkasına birincil renkten yumuşak radyal ışık. Sunucu
 * bileşeni.
 *
 * ERİŞİLEBİLİRLİK: iki `ul`, her kart `li`; `label` verilirse kök bir grup
 * olur ve adını taşır (iki liste tek bölüm olarak duyulur). Görsel süstür:
 * `mediaLabel` yoksa `aria-hidden` + `inert`; varsa `figure` + görünmez
 * `figcaption`. Kart başlığı varsayılan `h3` (bölüm başlığı `h2` ise);
 * `as` ile değişir. İkon `aria-hidden`.
 *
 *   <FlankShowcase
 *     label="Uygulamanın Özellikleri"
 *     media={<DeviceFrame size={260}>…</DeviceFrame>}
 *     left={<><FlankCard icon={<Bell />} title="Akıllı Hatırlatma">Ödeme günü yaklaşınca haber verir.</FlankCard>…</>}
 *     right={<>…</>}
 *     glow
 *   />
 */

const CSS = `
.ui-flank-glow { position: absolute; inset: -18% -40%; z-index: -1; pointer-events: none;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--primary) 22%, transparent), transparent); }
@media (max-width: 640px) { .ui-flank-glow { inset: -10% 0; } }`;

export type FlankShowcaseProps = {
  /** Sol sütunun kartları (`FlankCard`). */
  left: ReactNode;
  /** Sağ sütunun kartları (`FlankCard`). */
  right: ReactNode;
  /** Ortadaki tek görsel. */
  media: ReactNode;
  /** Verilirse kök `role="group"` + bu ad. */
  label?: string;
  /** Görselin erişilebilir adı; yoksa görsel süstür. */
  mediaLabel?: string;
  /** Görselin arkasında yumuşak radyal ışık. */
  glow?: boolean;
  className?: string;
};

const LIST = "grid min-w-0 gap-4 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2 md:grid-cols-1 md:gap-5 md:[&>li:last-child:nth-child(odd)]:col-span-1";

export function FlankShowcase({ left, right, media, label, mediaLabel, glow = false, className }: FlankShowcaseProps) {
  const Media = mediaLabel ? "figure" : "div";
  return (
    <div
      role={label ? "group" : undefined}
      aria-label={label}
      className={cn("grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-8 lg:gap-12", className)}
    >
      {glow ? (
        <style href="ui-flank-showcase" precedence="default">
          {CSS}
        </style>
      ) : null}
      <ul role="list" className={LIST}>
        {left}
      </ul>
      <Media
        aria-label={mediaLabel}
        aria-hidden={mediaLabel ? undefined : true}
        inert={mediaLabel ? undefined : true}
        className="relative isolate m-0 flex justify-center max-md:order-first"
      >
        {glow ? <span aria-hidden className="ui-flank-glow" /> : null}
        {media}
        {mediaLabel ? <figcaption className="sr-only">{mediaLabel}</figcaption> : null}
      </Media>
      <ul role="list" className={LIST}>
        {right}
      </ul>
    </div>
  );
}

export type FlankCardProps = {
  /** Soluk ikon (lucide); kutusuz, üstte ortalı. */
  icon?: ReactNode;
  title: ReactNode;
  /** İki üç satırlık açıklama. */
  children?: ReactNode;
  /** Başlık düzeyi; bölüm başlığı `h2` ise varsayılan doğru. */
  as?: "h3" | "h4";
  className?: string;
};

export function FlankCard({ icon, title, children, as: Heading = "h3", className }: FlankCardProps) {
  return (
    <li className={cn("flex min-w-0 flex-col items-center gap-3 rounded-2xl bg-surface p-6 text-center ring-1 ring-line-soft sm:p-7", className)}>
      {icon ? (
        <span aria-hidden className="text-muted [&_svg]:size-6">
          {icon}
        </span>
      ) : null}
      <Heading className="text-lead font-medium text-balance text-strong">{title}</Heading>
      {children ? <p className="max-w-xs text-base text-pretty text-muted">{children}</p> : null}
    </li>
  );
}
