// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Children, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Vitrin şeridi: kahramanın altında 3-4 uzun, yuvarlak panel; her panelin
 * zemini atmosferik bir degrade ya da fotoğraf, ortasında havada duran
 * küçük bir ürün parçası (ödeme kartı, bakiye kutusu, alıntı kartı, kart
 * yüzü). "Ürün şu işleri yapıyor"u dört sessiz sahneyle gösterir.
 * Işıltı turu (10 Aralık 2026), yalnız dil ve davranış.
 *
 * NE ZAMAN: tanıtım sayfasında kahramanın hemen altında, bir kez. NE ZAMAN
 * DEĞİL: özellik listesi (metin taşıyan karolar için `feature-tile`),
 * galeri ya da kaydırmalı ürün turu; panel sayısı beşi geçiyorsa.
 *
 * NASIL: `ShowcasePanel` eşit boylu (4/5), `rounded-2xl`, ince iç halka.
 * `background` bir sınıf (`bg-sheen-ember`, `bg-gradient-*`, `bg-horizon-*`)
 * ya da düğüm (fotoğraf, `wallpaper`); sınıf düz renk yedeği ile gelir,
 * elle degrade yazılmaz. İçteki parça için `ShowcaseCard`: `bg-overlay
 * shadow-raised rounded-2xl`. İnce imleçli cihazda panelin üstüne gelince
 * parça 4 piksel yükselir; hareketi azaltanda kıpırdamaz. Telefonda şerit
 * yatay kayar (kenetlenir), sonraki panel yarım görünür; kayan şeridin
 * kendisidir, sayfa taşmaz. `md` ve üstünde panel sayısı kadar eşit sütun.
 * Sunucu bileşeni, JavaScript yok.
 *
 * ERİŞİLEBİLİRLİK: şerit adlı bir bölge (`label`) ve klavyeyle odaklanır
 * (oklarla kaydırılır); paneller liste öğesi. `caption` her panelin adı,
 * varsayılan görünmez; `showCaption` ile panelin altında yazılır, rengi
 * `ink` (zemin açıksa `dark`). Panel içindeki parça süs ise çağıran
 * `aria-hidden` verir; okunacak bilgi `caption`da olsun.
 *
 *   <ShowcaseStrip label="Ürün Sahneleri">
 *     <ShowcasePanel background="bg-sheen-ember" caption="Tek Dokunuşla Ödeme">
 *       <ShowcaseCard>…</ShowcaseCard>
 *     </ShowcasePanel>
 *   </ShowcaseStrip>
 */

const CSS = `
.ui-showcase-float { transition: translate 320ms var(--ease-brand, cubic-bezier(0.22, 1, 0.36, 1)); }
@media (hover: hover) and (pointer: fine) {
  .ui-showcase-panel:hover .ui-showcase-float, .ui-showcase-panel:focus-within .ui-showcase-float { translate: 0 -4px; }
}
@media (prefers-reduced-motion: reduce) {
  .ui-showcase-float { transition: none; }
  .ui-showcase-panel:hover .ui-showcase-float, .ui-showcase-panel:focus-within .ui-showcase-float { translate: none; }
}`;

export type ShowcaseStripProps = {
  /** Bölgenin erişilebilir adı. */
  label: string;
  children: ReactNode;
  className?: string;
};

export function ShowcaseStrip({ label, children, className }: ShowcaseStripProps) {
  const count = Math.max(1, Children.count(children));
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn("w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl md:overflow-visible", className)}
    >
      <style href="ui-showcase-strip" precedence="default">
        {CSS}
      </style>
      <ul
        role="list"
        className="flex gap-3 md:grid md:[grid-template-columns:var(--showcase-cols)] md:gap-4"
        style={{ "--showcase-cols": `repeat(${count}, minmax(0, 1fr))` } as CSSProperties}
      >
        {children}
      </ul>
    </div>
  );
}

export type ShowcasePanelProps = {
  /** Zemin: sınıf (`bg-sheen-ember`) ya da düğüm (fotoğraf, duvar kağıdı). */
  background?: string | ReactNode;
  children: ReactNode;
  /** Panelin adı; varsayılan görünmez. */
  caption?: string;
  /** `caption` panelin altında yazılsın. */
  showCaption?: boolean;
  /** Görünür `caption`ın rengi: koyu zeminde `light`, açık zeminde `dark`. */
  ink?: "light" | "dark";
  className?: string;
};

export function ShowcasePanel({ background, children, caption, showCaption = false, ink = "light", className }: ShowcasePanelProps) {
  return (
    <li
      className={cn(
        "ui-showcase-panel relative isolate grid aspect-[4/5] w-4/5 shrink-0 snap-start place-items-center overflow-hidden rounded-2xl bg-surface p-5 ring-1 ring-inset ring-line-soft sm:w-[46%] md:w-auto",
        className,
      )}
    >
      {typeof background === "string" ? (
        <span aria-hidden className={cn("absolute inset-0 -z-10", background)} />
      ) : background ? (
        <span aria-hidden className="absolute inset-0 -z-10 [&>*]:size-full [&>*]:object-cover">
          {background}
        </span>
      ) : null}
      <div className="ui-showcase-float w-full max-w-64">{children}</div>
      {caption ? (
        <p
          className={cn(
            showCaption ? "absolute inset-x-5 bottom-4 text-base font-medium" : "sr-only",
            showCaption && (ink === "light" ? "text-horizon-light" : "text-horizon-dark"),
          )}
        >
          {caption}
        </p>
      ) : null}
    </li>
  );
}

/** Panelin ortasında duran ürün parçası: beyaz karo, yumuşak gölge. */
export function ShowcaseCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl bg-overlay p-4 text-strong shadow-raised ring-1 ring-inset ring-line-soft", className)}>{children}</div>;
}
