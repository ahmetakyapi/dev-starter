// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useId } from "react";
import { cn } from "../utils";

/**
 * Çift tonlu görsel: fotoğrafı ya da çizimi İKİ renge indirir. Koyu yerler
 * `shadow`, açık yerler `highlight` rengini alır; ara tonlar ikisinin
 * karışımı. Gravür / tek renk baskı havası: alt bilgi sahnesi, ekip
 * fotoğrafı, "hakkımızda" görseli, bülten kapağı. Farklı kaynaklardan gelen
 * fotoğraflar aynı iki tona inince tek bir set gibi durur.
 *
 * `halftone-image`tan farkı: o pikseli NOKTAYA çevirir (tuval, istemci);
 * bu, pikseli korur, yalnız rengini eşler (SVG filtresi, sunucu bileşeni,
 * JavaScript yok). `engrave` ince yatay tarama çizgisi ekler: gravür ya da
 * çelik baskı dokusu, koyu bölgede çizgiler belirir.
 *
 * RENK: `tone` hazır çiftlerden biri; ikisi de token. Görsel bir resimdir,
 * temayla dönmez (`wallpaper` ile aynı ilke): açık zeminli baskı koyu
 * temada da açık zeminli kalır. Kendi çiftin için `colors` (CSS rengi,
 * `var(--color-…)` ya da `color-mix(…)` yaz, hex yazma).
 *   - `ink`: birincil renk mürekkep, beyaz kağıt. Varsayılan.
 *   - `cream`: birincil mürekkep, sıcak krem kağıt (eski baskı).
 *   - `night`: koyu lacivert zemin, açık birincil ışık (gece gravürü).
 *   - `mono`: koyu mürekkep, beyaz kağıt; renksiz.
 *
 * NASIL: `feColorMatrix luminanceToAlpha` her pikselin parlaklığını saydamlığa
 * çevirir; `highlight` dolgusu bu saydamlıkla kesilir ve `shadow` dolgusunun
 * üstüne biner: sonuç = highlight × L + shadow × (1 − L). Dolgu renkleri
 * `style` ile verilir, bu yüzden CSS değişkeni okur ve palet değişince
 * görsel de değişir. `contrast` ışık eğrisini dikleştirir (1 = olduğu gibi).
 *
 * ERİŞİLEBİLİRLİK: `alt` zorunlu; süs görselde `alt=""`. Filtre görseli
 * yalnız boyar, `<img>` olduğu gibi kalır (tembel yükleme, `sizes`, `srcSet`).
 * Sunucu bileşeni.
 *
 *   <DuotoneImage src="/kopru.jpg" alt="Sisli vadide taş köprü" tone="cream" engrave className="aspect-[16/7] w-full" />
 */

const TONES = {
  ink: { shadow: "var(--color-primary)", highlight: "var(--color-horizon-light)" },
  cream: {
    shadow: "color-mix(in oklab, var(--color-primary) 88%, var(--color-horizon-dark))",
    highlight: "color-mix(in oklab, var(--color-accent-warm) 16%, var(--color-horizon-light))",
  },
  night: {
    shadow: "color-mix(in oklab, var(--color-primary) 30%, var(--color-horizon-dark))",
    highlight: "color-mix(in oklab, var(--color-primary) 35%, var(--color-horizon-light))",
  },
  mono: { shadow: "var(--color-horizon-dark)", highlight: "var(--color-horizon-light)" },
} as const;

export type DuotoneTone = keyof typeof TONES;

export function DuotoneImage({
  src,
  alt,
  tone = "ink",
  colors,
  contrast = 1.15,
  engrave = false,
  loading = "lazy",
  sizes,
  srcSet,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  tone?: DuotoneTone;
  /** Kendi çiftin; `tone`u ezer. Değerler CSS rengi (token değişkeni ya da color-mix). */
  colors?: { shadow: string; highlight: string };
  /** Işık eğrisinin dikliği: 1 olduğu gibi, 1,2-1,5 gravür sertliği. */
  contrast?: number;
  /** İnce yatay tarama çizgileri (gravür dokusu). */
  engrave?: boolean;
  loading?: "lazy" | "eager";
  sizes?: string;
  srcSet?: string;
  className?: string;
  imgClassName?: string;
}) {
  const id = `duo-${useId().replace(/:/g, "")}`;
  const pair = colors ?? TONES[tone];
  // Eğri: L' = (L - 0,5) × contrast + 0,5; feFuncA linear ile.
  const slope = contrast;
  const intercept = 0.5 - 0.5 * contrast;
  return (
    <div className={cn("relative isolate overflow-hidden", className)} style={{ backgroundColor: pair.shadow }}>
      <svg aria-hidden width="0" height="0" className="absolute" focusable="false">
        <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="lum" />
          <feComponentTransfer in="lum" result="curve">
            <feFuncA type="linear" slope={slope} intercept={intercept} />
          </feComponentTransfer>
          <feFlood style={{ floodColor: pair.highlight }} result="hi" />
          <feComposite in="hi" in2="curve" operator="in" result="lit" />
          <feFlood style={{ floodColor: pair.shadow }} result="lo" />
          <feComposite in="lit" in2="lo" operator="over" />
        </filter>
      </svg>
      {/* `picture` içinde sade <img> (`shot-card` ile aynı): kit next/image'e bağlanmaz. */}
      <picture className="contents">
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={loading}
          decoding="async"
          className={cn("block size-full object-cover", imgClassName)}
          style={{ filter: `url(#${id})` }}
        />
      </picture>
      {engrave ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, color-mix(in oklab, ${pair.highlight} 38%, transparent) 0 1px, transparent 1px 3px)`,
          }}
        />
      ) : null}
    </div>
  );
}
