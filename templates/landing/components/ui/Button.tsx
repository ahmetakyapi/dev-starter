import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Buton. `asChild` YOK: bağlantı görünümlü buton için `ButtonLink`, buton
 * görünümlü başka bir öğe için `buttonClass()`.
 *
 * `brand` degrade taşır ve ekranda en fazla bir kez kullanılır (degrade
 * disiplini, app/globals.css başı). Geri kalan vurgulu butonlar `primary`. Tek bir bileşenin iki öğe
 * gibi davranması tip güvenliğini ve erişilebilirliği bulanıklaştırır.
 *
 * DOKUNMA HEDEFİ: dokunmatik işaretçide her boy en az 44px. `sm` yalnızca
 * hassas işaretçide (fare) 36px'e iner.
 *
 *   <div className="flex flex-wrap gap-3">
 *     <Button type="submit">Kaydet</Button>
 *     <Button variant="secondary">Vazgeç</Button>
 *     <ButtonLink href="/ayarlar" variant="ghost">Ayarlara Dön</ButtonLink>
 *   </div>
 */

/* DEVRE DIŞI: imleç `default`, `pointer-events-none` yok (decisions.md →
   "açık kararlar kapandı" #2). Yerli `disabled` tıklamayı kendisi keser;
   `aria-disabled` buton odaklanabilir kalır ki nedenini anlatan tooltip
   açılabilsin, tıklamayı `Button`/`ButtonLink` işleyicisi yutar. Hover ve
   basış yalnız etkin butonda: `not-disabled:not-aria-disabled:`.
   BASIŞ boya bağlı: normal buton .97, ikon boyu (≤ 44 px kare) .92. */
const BASE =
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-[background-color,color,border-color,box-shadow,scale,filter] duration-150 not-disabled:not-aria-disabled:active:scale-[0.97] disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const BUTTON_VARIANTS = {
  /* Ekranın TEK birincil eylemi: marka degradesi. Bir ekranda ikinci bir
     `brand` buton görüyorsan biri `primary` olmalı. */
  brand: "bg-cta text-on-brand shadow-cta not-disabled:not-aria-disabled:hover:brightness-95",
  primary: "bg-primary text-on-primary shadow-cta not-disabled:not-aria-disabled:hover:bg-primary-hover",
  /* Beyaz karo: kenarı `shadow-raised`ın kıl halkası çizer (ayrı border
     yok, iki çizgi üst üste binip kalınlaşmasın). Üzerine gelince zemin
     değişmez, karo bir basamak YÜKSELİR: kuyunun üstünde de karo kalır. */
  secondary: "bg-overlay text-strong shadow-raised not-disabled:not-aria-disabled:hover:shadow-floating",
  /* Vurgunun yıkanmış hali: ikinci derece ama renkli eylem ("Taslağa Kaydet"). */
  soft: "bg-primary-wash text-primary-ink not-disabled:not-aria-disabled:hover:bg-primary not-disabled:not-aria-disabled:hover:text-on-primary",
  ghost: "text-body not-disabled:not-aria-disabled:hover:bg-surface-raised not-disabled:not-aria-disabled:hover:text-strong",
  danger: "bg-danger-wash text-danger not-disabled:not-aria-disabled:hover:bg-danger not-disabled:not-aria-disabled:hover:text-on-primary",
  /* Sakin Akış birincil eylemi (`design-directions.md` → sakin-akis): koyu hap, degrade ve
     gölge yok; palet rengi yalnız bilgi taşıdığı yerde kalır. `brand` yerine seçilir, ikisi aynı ekranda olmaz. */
  calm: "rounded-full bg-strong text-page not-disabled:not-aria-disabled:hover:bg-strong/85",
} as const;

export const BUTTON_SIZES = {
  sm: "min-h-11 px-3 text-small pointer-fine:min-h-9",
  md: "min-h-11 px-4 text-base",
  lg: "min-h-12 px-6 text-read",
  icon: "size-11 not-disabled:not-aria-disabled:active:scale-[0.92]",
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;
export type ButtonSize = keyof typeof BUTTON_SIZES;

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize };

/** `aria-disabled` iken tıklama işleyiciye ulaşmaz (yerli `disabled` bunu kendisi yapar). */
function isAriaDisabled(value: ComponentProps<"button">["aria-disabled"]) {
  return value === true || value === "true";
}

// Sunucu bileşeninde de render edilebilsin diye tıklama işleyicisi sarmalanmaz
// (sunucudan client bileşene fonksiyon geçmez, build kırılır): `aria-disabled`
// iken işleyici hiç bağlanmaz, gönderim butonu da form göndermesin diye tür
// "button" olur.
export function Button({ variant, size, className, type = "button", onClick, ...props }: ButtonProps) {
  const off = isAriaDisabled(props["aria-disabled"]);
  return <button type={off ? "button" : type} className={buttonClass({ variant, size, className })} onClick={off ? undefined : onClick} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize };

/** Devre dışı bağlantı gezinmez: `href`siz, odaklanabilir bir `role="link"` olur; nedeni tooltip'le anlatılabilir. */
export function ButtonLink({ variant = "secondary", size, className, ...props }: ButtonLinkProps) {
  if (isAriaDisabled(props["aria-disabled"])) {
    const attrs = Object.fromEntries(Object.entries(props).filter(([key]) => key === "id" || key.startsWith("aria-") || key.startsWith("data-")));
    return (
      <span role="link" tabIndex={0} {...attrs} className={buttonClass({ variant, size, className })}>
        {props.children as ReactNode}
      </span>
    );
  }
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
