import { Lamp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared data and drawings of the fictional shop behind the two connected
 * examples: the single product landing page and its checkout.
 */

export const BRAND = "Kandil Atölye";
export const PRODUCT = "Ada 2 Masa Lambası";
export const FREE_SHIPPING_FROM = 2000;

export type ColorId = "kehribar" | "yosun" | "gece";

export const COLORS: Record<ColorId, { name: string; price: number; fill: string; dot: string; dispatch: string }> = {
  kehribar: { name: "Kehribar", price: 1490, fill: "fill-chart-5", dot: "bg-chart-5", dispatch: "1-2 iş günü içinde kargoda" },
  yosun: { name: "Yosun", price: 1490, fill: "fill-chart-1", dot: "bg-chart-1", dispatch: "1-2 iş günü içinde kargoda" },
  gece: { name: "Gece", price: 1690, fill: "fill-chart-ink stroke-on-brand/45 [stroke-width:2]", dot: "bg-chart-ink ring-1 ring-muted", dispatch: "Mat kaplama siparişe özel, 5 iş günü içinde kargoda" },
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

/** The lamp, drawn. The body takes the variant colour, the light stays warm. */
export function LampArt({ color, viewBox = "0 0 400 400", light = true, className }: { color: ColorId; viewBox?: string; light?: boolean; className?: string }) {
  const body = cn(COLORS[color].fill, "transition-[fill] duration-300 motion-reduce:transition-none");
  return (
    <svg aria-hidden viewBox={viewBox} preserveAspectRatio="xMidYMid meet" className={cn("block size-full", className)}>
      {light ? (
        <>
          <path d="M112 176 L40 340 H360 L288 176 Z" className="fill-warning-fill" opacity="0.2" />
          <path d="M140 176 L96 340 H304 L260 176 Z" className="fill-warning-fill" opacity="0.18" />
        </>
      ) : null}
      <ellipse cx="200" cy="344" rx="96" ry="10" className="fill-chart-ink" opacity="0.18" />
      <rect x="192" y="170" width="16" height="152" rx="8" className={body} />
      <rect x="192" y="170" width="5" height="152" rx="2.5" className="fill-on-brand" opacity="0.28" />
      <rect x="134" y="314" width="132" height="30" rx="15" className={body} />
      <rect x="148" y="319" width="104" height="4" rx="2" className="fill-on-brand" opacity="0.35" />
      <circle cx="200" cy="332" r="5" className="fill-on-brand" opacity="0.7" />
      <path d="M104 176 C104 112 147 76 200 76 C253 76 296 112 296 176 Z" className={body} />
      <path d="M124 160 C128 118 158 94 190 91" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-on-brand" opacity="0.32" />
      <rect x="112" y="174" width="176" height="10" rx="5" className={light ? "fill-warning-fill" : body} />
    </svg>
  );
}
