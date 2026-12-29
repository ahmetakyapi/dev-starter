import { Lamp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared data and drawings of the fictional shop behind the two connected
 * examples: the single product landing page and its checkout.
 */

export const BRAND = "Lumen Ev";
export const PRODUCT = "Ada 2 Masa Lambası";
export const FREE_SHIPPING_FROM = 2000;

export type ColorId = "kehribar" | "yosun" | "gece";

export const COLORS: Record<ColorId, { name: string; price: number; dot: string; dispatch: string }> = {
  kehribar: { name: "Kehribar", price: 1490, dot: "bg-chart-5", dispatch: "1-2 iş günü içinde kargoda" },
  yosun: { name: "Yosun", price: 1490, dot: "bg-chart-1", dispatch: "1-2 iş günü içinde kargoda" },
  gece: { name: "Gece", price: 1690, dot: "bg-chart-ink ring-1 ring-muted", dispatch: "Mat kaplama siparişe özel, 5 iş günü içinde kargoda" },
};

export type CartLine = { id: string; name: string; color: ColorId; quantity: number; price: number };

export function cartLine(color: ColorId, quantity: number): CartLine {
  return { id: `ada-2-${color}`, name: PRODUCT, color, quantity, price: COLORS[color].price };
}

export const lira = (value: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(value);

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-read font-semibold text-strong", className)}>
      <span aria-hidden className="grid size-8 place-items-center rounded-md bg-primary text-on-primary">
        <Lamp className="size-4" strokeWidth={2} />
      </span>
      {BRAND}
    </span>
  );
}

/** Where the photos live: the catalog's `public` folder. */
const IMAGES = "/lamp";

export type LampShot = "dark" | "light" | "head" | "day" | "studio";
export const lampPhoto = (color: ColorId, shot: LampShot) => `${IMAGES}/${color}-${shot}.webp`;

/** The lamp on its own, cut out: cart lines, empty states, the size drawing. */
export function LampArt({ color, className }: { color: ColorId; className?: string }) {
  return (
    <picture>
      <img src={lampPhoto(color, "studio")} alt="" width={544} height={960} decoding="async" className={cn("mx-auto block h-full w-auto object-contain", className)} />
    </picture>
  );
}

/**
 * The lamp in an unlit room. Two photos of the same frame: the room at dusk, and only the light
 * the lamp adds. The second is added on top with `level` (0-100) as its opacity, so the dimmer
 * moves like a real one.
 */
export function LampRoom({ color, level, className }: { color: ColorId; level: number; className?: string }) {
  const photo = "absolute inset-0 size-full object-cover";
  return (
    <div className={cn("relative isolate size-full overflow-hidden bg-chart-ink", className)}>
      <picture>
        <img src={lampPhoto(color, "dark")} alt="" width={1280} height={960} decoding="async" className={photo} />
      </picture>
      <picture>
        <img
          src={lampPhoto(color, "light")}
          alt=""
          width={1280}
          height={960}
          decoding="async"
          className={cn(photo, "mix-blend-plus-lighter transition-opacity duration-200 motion-reduce:transition-none")}
          style={{ opacity: level / 100 }}
        />
      </picture>
    </div>
  );
}
