// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../utils";

/**
 * Yalnızca ikon taşıyan buton. `aria-label` TİPTE ZORUNLU: metinsiz bir
 * butonun adı yoksa ekran okuyucu "buton" der ve susar. Etiketi Title Case
 * yaz ("Ayarları Aç"). Yerli `title` varsayılan olarak yok (2026-12-19, karar 7):
 * geç açılır, dokunmada ve klavye odağında hiç açılmaz; ipucu gerekirse
 * `Tooltip`. Eski davranış `showTitle` ile açılır.
 * Daha zengin bir ipucu için `tooltip.tsx` → `<Tooltip>` ile sar.
 *
 * DOKUNMA HEDEFİ: dokunmatikte her boy 44 piksel. `sm` yalnızca hassas
 * işaretçide (fare) 36'ya iner; görsel küçülse de parmak hedefi küçülmez.
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): `ghost` üzerine gelince yumuşak gri
 * (vurgu yıkaması değil: ikon butonlar çoğunlukla araç çubuğunda dizilir,
 * renkli hover sırayla yanıp sönerdi); `secondary` beyaz karo + kıl
 * çizgisi. Basılınca 0,92'ye çöker (aşağı itme yerine: kare butonda kayma
 * hizayı bozuyordu; küçük kontrolde .97 bir piksel eder, görünmez).
 *
 * DEVRE DIŞI: imleç `default`, `pointer-events-none` yok. `aria-disabled`
 * iken buton odaklanabilir ve üzerine gelinebilir kalır (nedenini anlatan
 * tooltip açılsın), tıklamayı aşağıdaki işleyici yutar.
 *
 * Base UI tetikleyicisi olarak kullanılabilir (`render={<IconButton … />}`):
 * ref ve gelen bütün prop'lar butona yayılıyor (React 19, ref bir prop).
 *
 *   import { Settings } from "lucide-react";
 *   <IconButton icon={Settings} aria-label="Ayarları Aç" variant="secondary" />
 */

const VARIANTS = {
  ghost: "text-body not-disabled:not-aria-disabled:hover:bg-surface-raised not-disabled:not-aria-disabled:hover:text-strong data-popup-open:bg-surface-raised aria-expanded:bg-surface-raised",
  secondary: "border border-line bg-overlay text-body shadow-raised not-disabled:not-aria-disabled:hover:bg-surface not-disabled:not-aria-disabled:hover:text-strong",
  primary: "bg-primary text-on-primary shadow-cta not-disabled:not-aria-disabled:hover:bg-primary-hover",
  danger: "text-danger not-disabled:not-aria-disabled:hover:bg-danger-wash",
} as const;

const SIZES = {
  sm: "size-11 rounded-md pointer-fine:size-9 [&_svg]:size-4",
  md: "size-11 rounded-md [&_svg]:size-[1.125rem]",
  lg: "size-12 rounded-lg [&_svg]:size-5",
} as const;

type IconButtonProps = Omit<ComponentProps<"button">, "aria-label" | "children"> & {
  /** Zorunlu: butonun tek adı bu. */
  "aria-label": string;
  icon: LucideIcon;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  /** Fareyle üzerine gelince aynı etiketi göster. Tooltip ile sarılıysa kapat. */
  showTitle?: boolean;
};

export function IconButton({
  icon: Glyph,
  variant = "ghost",
  size = "md",
  showTitle = false,
  className,
  type = "button",
  onClick,
  ...props
}: IconButtonProps) {
  const off = props["aria-disabled"] === true || props["aria-disabled"] === "true";
  return (
    <button
      type={off ? "button" : type}
      title={showTitle ? props["aria-label"] : undefined}
      className={cn(
        "inline-grid shrink-0 place-items-center transition-[background-color,color,border-color,scale] duration-150 not-disabled:not-aria-disabled:active:scale-[0.92] disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      // Sarmalayıcı fonksiyon yok: sunucu bileşeninde de render edilir. aria-disabled iken işleyici bağlanmaz.
      onClick={off ? undefined : onClick}
      {...props}
    >
      <Glyph aria-hidden strokeWidth={1.75} />
    </button>
  );
}
