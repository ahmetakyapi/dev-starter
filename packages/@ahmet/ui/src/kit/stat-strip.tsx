// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * İstatistik şeridi: tanıtım sayfasında 3-4 büyük sayı, altında birer etiket,
 * aralarında ince dikey ayraç. Sunucu bileşeni,
 * sayı düz metin (yuvarlanan sayı için `digit-roll`/`animated-number`).
 *
 * KURAL (guides/08 veri dürüstlüğü): doğrulanamayan sayı yazma. "Mutlu
 * müşteri 50K+" gerçek bir kaynaktan çıkmıyorsa şeride girmez; örnek veri
 * gösteriyorsan çevresine "ÖRNEK VERİ" künyesi koy. En çok dört öğe; beşi
 * telefonda ve masaüstünde okunmaz.
 *
 * Yapı: `dl`; her öğe `dt` etiket + `dd` değer. Görsel sıra ters (değer
 * üstte), DOM sırası etiket-değer: ekran okuyucu "Aktif Kullanıcı, 50K+" der.
 *
 * Düzen KENDİ genişliğine bakar (`@container`), pencereye değil: dar kutuda iki
 * sütun (ayraçsız; 3 öğe 2+1 dizilir), 32rem üstünde tek satır ve `divided` ise kıl çizgili ayraç (yalnız satırın İLK öğesi hariç
 * her öğenin soluna). Uzun değer satır sonunda kırılır (`text-balance`). `tone="dark"` ters yüzey (`bg-strong`) üstü; renk `text-page`.
 * `numberClassName`: sayının fontu (varsayılan display; serif vurgu için
 * projenin vurgu font sınıfını ver).
 *
 *   <StatStrip
 *     divided
 *     items={[
 *       { value: "%99", label: "İşlem Başarı Oranı" },
 *       { value: "1.200", label: "Aktif Ekip" },
 *       { value: "4 dk", label: "Ortalama Kurulum" },
 *     ]}
 *   />
 */

export type StripItem = { value: ReactNode; label: ReactNode };

export function StatStrip({
  items,
  tone = "light",
  divided = true,
  numberClassName = "font-display",
  className,
}: {
  items: readonly StripItem[];
  tone?: "light" | "dark";
  divided?: boolean;
  numberClassName?: string;
  className?: string;
}) {
  const dark = tone === "dark";
  const perRow = items.length >= 4 ? 4 : items.length === 3 ? 3 : 2;
  const cols = perRow === 4 ? "@lg:grid-cols-4" : perRow === 3 ? "@lg:grid-cols-3" : "@lg:grid-cols-2";
  return (
    <div className={cn("@container w-full", className)}>
      <dl className={cn("grid grid-cols-2 gap-y-10", cols)}>
        {items.map((item, index) => (
          <div
            key={index}
            className={cn(
              // justify-end = top in a reversed column: the numbers share a line even if one label wraps.
              "flex min-w-0 flex-col-reverse items-center justify-end gap-2 px-3 text-center @3xl:px-4",
              divided && index % perRow !== 0 && (dark ? "@lg:border-l @lg:border-page/25" : "@lg:border-l @lg:border-line"),
            )}
          >
            <dt className={cn("text-base text-balance", dark ? "text-page/70" : "text-soft")}>{item.label}</dt>
            <dd className={cn("max-w-full text-heading tracking-tight [overflow-wrap:anywhere] @3xl:text-display", numberClassName, dark ? "text-page" : "text-strong")}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
