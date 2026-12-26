// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Yazı posteri: tek kelime, kabın genişliğini KENARDAN KENARA dolduran dev
 * bir yazı; üstte küçük aralıklı künye satırı, altta imza / tutamak, arkada
 * atmosferik resim. Yazı tipi tanıtımı, marka kapağı, sergi ya da etkinlik
 * afişi, 404 ve "yakında" sayfası, bülten kapağı, OG görseli. Kelime resmin
 * kendisidir; başka süs gerekmez.
 *
 * SIĞDIRMA: kap bir `@container`; kelimenin punto boyu `92cqi / (genişlik ×
 * oran)` ile hesaplanır; genişlik `wordUnits` (dar harf yarım, geniş harf
 * bir buçuk). `ratio` harf başına genişlik (em): normal
 * groteskte ~0,6, `stretch="wide"` (geniş kesim, `font-stretch: 125%`)
 * ~0,78. Yazı tipi değişince bir kez gözle ayarla; taşma `overflow-hidden`
 * ile kesilmez, kelime kısalır. Geniş kesim yalnız `wdth` ekseni olan
 * ailede çalışır (`snippets/fonts` → `poster` preseti: Archivo, 62-125).
 *
 * Künye dizesi aralıklı BÜYÜK harfle basılır (`toLocaleUpperCase("tr-TR")`,
 * İ doğru); düğüm verilirse olduğu gibi.
 *
 * `tone`: `light` koyu resim üstünde açık yazı, `dark` açık zeminde koyu.
 * Arka plan yoksa sayfa renkleriyle çizilir (`tone="page"`).
 *
 * NE ZAMAN DEĞİL: sayfanın asıl başlığı (h1) uzun bir cümleyse; poster tek
 * kelime ya da kısa ad içindir (en çok ~12 harf). Alt bilgide kabı dolduran
 * dev marka kelimesi YASAK (`rules/design-tokens.md` → AI-Slop): ad yukarıda
 * zaten okunuyor. Okunması gereken bilgi
 * künyeye değil gövdeye.
 *
 * ERİŞİLEBİLİRLİK: kelime `as` ile başlık olabilir (varsayılan `p`). Künye
 * ve tutamak gerçek metin. Arka plan `aria-hidden`. Sunucu bileşeni.
 *
 *   <TypePoster word="Kıyı" caption="Yeni Yazı Tipi · 2026" handle="@kiyi.example" stretch="wide" background={<Wallpaper scene="lagoon" />} />
 */

/**
 * Kelimenin göreli genişliği (ortalama harf = 1). Dar harf (ı, i, l, t, f, j,
 * r ve noktalama) yarım, geniş harf (m, w) ve büyük harf daha geniş sayılır;
 * "Kıyı" gibi dar harfli kelime yoksa kabın yarısında kalırdı (ölçüldü).
 */
export function wordUnits(word: string): number {
  let units = 0;
  for (const ch of Array.from(word)) {
    if (/[iıjlI!.,:;'’|]/.test(ch)) units += 0.45;
    else if (/[ftr]/.test(ch)) units += 0.65;
    else if (/[mwMW]/.test(ch)) units += 1.45;
    else if (/\s/.test(ch)) units += 0.4;
    else if (ch !== ch.toLocaleLowerCase("tr-TR")) units += 1.15;
    else units += 1;
  }
  return Math.max(units, 2.5);
}

export function TypePoster({
  word,
  caption,
  handle,
  background,
  stretch = "normal",
  ratio,
  tone = "light",
  weight = "semibold",
  as: Tag = "p",
  className,
}: {
  word: string;
  caption?: ReactNode;
  handle?: ReactNode;
  background?: ReactNode;
  stretch?: "normal" | "wide";
  /** Harf başına genişlik (em); verilmezse kesime göre. */
  ratio?: number;
  tone?: "light" | "dark" | "page";
  weight?: "medium" | "semibold" | "bold";
  as?: "p" | "h1" | "h2" | "h3";
  className?: string;
}) {
  const units = wordUnits(word);
  const r = ratio ?? (stretch === "wide" ? 0.78 : 0.6);
  const color = tone === "light" ? "text-horizon-light" : tone === "page" ? "text-strong" : "text-horizon-dark";
  const fontWeight = { medium: "font-medium", semibold: "font-semibold", bold: "font-bold" }[weight];

  return (
    <figure className={cn("@container relative isolate grid grid-rows-[auto_1fr_auto] overflow-hidden rounded-2xl", tone === "page" && "bg-surface", color, className)}>
      {background ? (
        <div aria-hidden inert className="absolute inset-0 -z-10 [&>*]:size-full">
          {background}
        </div>
      ) : null}
      <div className="px-6 pt-6 text-center sm:pt-8">
        {caption ? (
          // Büyük harf CSS `uppercase` ile DEĞİL: dil etiketi yoksa i → I olur ("YENI"). Dize tr-TR ile çevrilir.
          <p className="text-base font-medium tracking-[0.28em] opacity-85">
            {typeof caption === "string" ? caption.toLocaleUpperCase("tr-TR") : caption}
          </p>
        ) : null}
      </div>
      <div className="flex items-center justify-center px-[4cqi]">
        <Tag
          className={cn("font-display leading-[0.82] text-inherit tracking-[-0.035em] whitespace-nowrap", fontWeight)}
          style={{ fontSize: `calc(92cqi / ${(units * r).toFixed(3)})`, fontStretch: stretch === "wide" ? "125%" : undefined }}
        >
          {word}
        </Tag>
      </div>
      <figcaption className="px-6 pb-6 text-center text-base font-medium opacity-85 sm:pb-8">{handle}</figcaption>
    </figure>
  );
}
