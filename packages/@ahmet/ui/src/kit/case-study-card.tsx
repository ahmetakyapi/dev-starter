// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Children, type CSSProperties, type ReactNode } from "react";
import { Star } from "lucide-react";
import { cn } from "../utils";

/**
 * Vaka kartı: uygulama ya da ürün portfolyosunda tek bir işin büyük kartı.
 * Sol sütunda uygulama simgesi, ürün adı, tek kalın sonuç cümlesi, kısa
 * açıklama, ince dikey çizgilerle ayrılmış ölçüm satırı (indirme, puan,
 * süre) ve eylem; sağ sütunda ekran görüntüleri (`FannedShots`). Işıltı
 * turu (10 Aralık 2026).
 *
 * NE ZAMAN: "Yaptığımız İşler" bölümü; 2-4 kart alt alta, ikide bir
 * `reverse` ile yön değiştirerek. Her kart tek ürün.
 *
 * NE ZAMAN DEĞİL: onlarca işin ızgarası (küçük karo kullan), müşteri sözü
 * (`story-card`), tek büyük sayı (`stat-strip`).
 *
 * VERİ DÜRÜSTLÜĞÜ (`guides/08`): indirme, puan ve sonuç cümlesi gerçek ve
 * kaynaklı olmalı (mağaza sayfası, analitik). Doğrulanamayan sayı yazılmaz;
 * geliştirme sırasında örnek veri `sample` ile "ÖRNEK" künyesi taşır ve
 * yayından önce kalkar.
 *
 * NASIL ÇALIŞIR: `lg` üstünde iki sütun, `reverse` görseli sola alır;
 * altında tek sütun, görsel üstte (yalnız görsel sıra; DOM sırası metin,
 * görsel). Ölçümler telefonda 2 × 2 ızgara, çizgisiz; `sm` üstünde tek
 * satır, aralarında kıl çizgi. En çok dört ölçüm. `stars` 0-5 arası
 * kesirli puan: beş yıldız, her biri kendi payı kadar dolar. Sunucu
 * bileşeni.
 *
 * `FannedShots`: 2-3 ekranı üst üste, hafif kaydırılmış ve döndürülmüş bir
 * deste gibi dizer; İLK çocuk önde ve en büyük. Saf CSS, hareket yok.
 *
 * ERİŞİLEBİLİRLİK: kök `article`, ürün adı başlık (varsayılan `h3`, `as`
 * ile değişir). Ölçümler liste; yıldızlar tek bir `role="img"` ve
 * `aria-label="5 üzerinden 4,6"` (tr-TR biçimi), tek tek ikonlar gizli.
 * Görsel süstür: `mediaLabel` yoksa `aria-hidden` + `inert`.
 *
 *   <CaseStudyCard
 *     name="Kartlık"
 *     result="İlk Ayda 12.400 İndirme"
 *     description="Kartvizitleri tek dokunuşla rehbere aktaran uygulama."
 *     metrics={[
 *       { value: "12.400", label: "İndirme" },
 *       { value: "4,6", stars: 4.6, label: "Mağaza Puanı" },
 *     ]}
 *     action={<a href="/isler/kartlik">Vakayı Oku</a>}
 *     media={
 *       <FannedShots>
 *         <img src="/isler/kartlik-liste.png" alt="" />
 *         <img src="/isler/kartlik-kart.png" alt="" />
 *       </FannedShots>
 *     }
 *     sample
 *   />
 */

export type CaseMetric = {
  /** Değerin altındaki etiket ("Mağaza Puanı"). */
  label?: ReactNode;
  /** Büyük değer ("12.400", "4,6"). */
  value: ReactNode;
  /** 0-5 arası puan; verilirse beş yıldız çizilir. */
  stars?: number;
  /** Değerin yanındaki kısa not ("Son 90 Gün"). */
  caption?: ReactNode;
};

const RATING = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

function Stars({ value }: { value: number }) {
  const rating = Math.min(5, Math.max(0, value));
  return (
    <span role="img" aria-label={`5 üzerinden ${RATING.format(rating)}`} className="inline-flex items-center gap-0.5 text-warning">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.min(1, Math.max(0, rating - i));
        return (
          <span key={i} aria-hidden className="relative inline-flex size-4">
            <Star className="size-4 text-line-strong" strokeWidth={1.75} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="size-4 fill-current" strokeWidth={1.75} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export type CaseStudyCardProps = {
  /** Uygulama simgesi (karo içinde kırpılır). */
  icon?: ReactNode;
  /** Ürün adı; başlık. */
  name: ReactNode;
  /** Tek kalın sonuç cümlesi. */
  result?: ReactNode;
  /** 2-4 satırlık açıklama. */
  description?: ReactNode;
  metrics?: readonly CaseMetric[];
  /** Eylem yuvası (bağlantı ya da buton). */
  action?: ReactNode;
  /** Sağ sütun: `FannedShots`, ekran görüntüsü, çizim. */
  media?: ReactNode;
  /** Görselin erişilebilir adı; yoksa görsel süstür. */
  mediaLabel?: string;
  /** Görseli sola alır (`lg` üstünde). */
  reverse?: boolean;
  /** Örnek veri: "ÖRNEK" künyesi. */
  sample?: boolean;
  /** Ad başlığının düzeyi. */
  as?: "h2" | "h3";
  className?: string;
};

export function CaseStudyCard({
  icon,
  name,
  result,
  description,
  metrics = [],
  action,
  media,
  mediaLabel,
  reverse = false,
  sample = false,
  as: Heading = "h3",
  className,
}: CaseStudyCardProps) {
  const Media = mediaLabel ? "figure" : "div";
  return (
    <article
      className={cn(
        "grid min-w-0 overflow-hidden rounded-[2rem] bg-surface ring-1 ring-line-soft lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]",
        className,
      )}
    >
      <div className={cn("flex min-w-0 flex-col gap-6 p-6 sm:p-10 lg:p-12", reverse && "lg:order-last")}>
        {icon || sample ? (
          <div className="flex items-start justify-between gap-4">
            {icon ? <div className="size-16 shrink-0 overflow-hidden rounded-2xl shadow-raised [&>*]:size-full">{icon}</div> : <span />}
            {sample ? (
              <span className="rounded-full bg-overlay px-3 py-1 text-base font-medium text-warning ring-1 ring-warning/30">ÖRNEK</span>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <Heading className="text-display font-semibold tracking-tight text-balance text-strong">{name}</Heading>
          {result ? <p className="text-title font-semibold text-balance text-strong">{result}</p> : null}
          {description ? <p className="max-w-prose text-read text-pretty text-body">{description}</p> : null}
        </div>

        {metrics.length > 0 ? (
          <ul
            role="list"
            className={cn(
              "grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line-soft pt-6",
              "sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none sm:gap-x-0",
              "sm:[&>li]:px-5 sm:[&>li:first-child]:pl-0 sm:[&>li:last-child]:pr-0 sm:[&>li+li]:border-l sm:[&>li+li]:border-line",
            )}
          >
            {metrics.slice(0, 4).map((m, i) => (
              <li key={i} className="flex min-w-0 flex-col gap-1.5">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-title font-semibold tabular-nums text-strong [overflow-wrap:anywhere]">{m.value}</span>
                  {typeof m.stars === "number" ? <Stars value={m.stars} /> : null}
                </span>
                {m.caption ? <span className="text-base text-body">{m.caption}</span> : null}
                {m.label ? <span className="text-base text-balance text-muted">{m.label}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}

        {action ? <div className="mt-auto flex flex-wrap gap-3 pt-2">{action}</div> : null}
      </div>

      {media ? (
        <Media
          aria-label={mediaLabel}
          aria-hidden={mediaLabel ? undefined : true}
          inert={mediaLabel ? undefined : true}
          className="relative m-0 flex min-h-80 min-w-0 items-center justify-center overflow-hidden bg-surface-sunken px-6 py-10 max-lg:order-first sm:px-10"
        >
          {media}
          {mediaLabel ? <figcaption className="sr-only">{mediaLabel}</figcaption> : null}
        </Media>
      ) : null}
    </article>
  );
}

/** Arka ekranların konumu: [kaydırma, dönüş] (önce sol, sonra sağ). */
const FAN: Record<number, readonly [string, string][]> = {
  2: [["24%", "6deg"]],
  3: [
    ["-40%", "-8deg"],
    ["40%", "8deg"],
  ],
};

export function FannedShots({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  const items = Children.toArray(children).slice(0, 3);
  const backs = FAN[items.length] ?? [];
  const Root = label ? "figure" : "div";
  return (
    <Root
      aria-label={label}
      className={cn("m-0 grid place-items-center [&>*]:[grid-area:1/1]", items.length === 2 ? "pr-[18%]" : "px-[26%]", className)}
    >
      {items.map((child, i) => {
        const back = i === 0 ? null : backs[i - 1];
        return (
          <div
            key={i}
            className={cn("relative min-w-0", back ? "z-0 scale-[0.86]" : "z-10")}
            style={back ? ({ translate: `${back[0]} 3%`, rotate: back[1] } as CSSProperties) : undefined}
          >
            {child}
          </div>
        );
      })}
      {label ? <figcaption className="sr-only">{label}</figcaption> : null}
    </Root>
  );
}
