"use client";

import { Popover as Base } from "@base-ui/react/popover";
import { useCallback, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Açılır kutu: bir butona bağlı, sayfayı kilitlemeyen küçük katman
 * (filtre seçenekleri, kısa açıklama, paylaşım bağlantısı).
 *
 * Headless katman Base UI (`@base-ui/react`, kararı guides/10): konumlama
 * (Floating UI), dış tıklama ve Escape ile kapanma, odağın tetikleyiciye
 * dönmesi, `aria-expanded`/`aria-controls` bağları ondan. Biz yalnızca
 * görünüşü veriyoruz; görünüş token sınıfı.
 *
 *   <Popover>
 *     <PopoverTrigger className="min-h-11 rounded-lg border border-line px-4 text-small font-medium text-strong">Filtre</PopoverTrigger>
 *     <PopoverContent title="Filtreler">
 *       <label className="flex min-h-11 items-center gap-2 text-small text-strong">
 *         <input type="checkbox" defaultChecked />
 *         Yalnız açık kayıtlar
 *       </label>
 *     </PopoverContent>
 *   </Popover>
 *
 * Tetikleyici kendi butonunu taşıyacaksa: `<PopoverTrigger render={<Button />}>`.
 * İçinde form varsa ve odak dışarı kaçmamalıysa: `<Popover modal="trap-focus">`
 * ve içeride bir `PopoverClose` (dokunmatik ekran okuyucu çıkış bulsun).
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): beyaz karo `bg-overlay`, `rounded-xl`,
 * ince çizgisi (`border-line`, eskiden `-strong`: gölge zaten ayırıyor) ve
 * katmanlı kısa gölge `shadow-modal`. Giriş 0,96'dan ölçek + opaklık,
 * kaynağı tetikleyici (`--transform-origin`): kutu butondan "çıkar".
 *
 * Konum: Positioner `z-50` taşır. Sayfa kökünde `isolation: isolate` yoksa
 * başka bir yığın bağlamının altında kalabilir; kök layout'taki gövde
 * wrapper'ına `isolate` ver.
 */

export const Popover = Base.Root;
export const PopoverTrigger = Base.Trigger;
export const PopoverClose = Base.Close;

/* Base UI katmanlarının ortak yüzeyi; menü ve seçim kutusu aynı dizeyi taşır
   (her dosya tek başına kopyalansın diye paylaşılmıyor). */
const FLOATING_SURFACE =
  "rounded-xl border border-line bg-overlay text-body shadow-modal outline-none origin-(--transform-origin) transition-[opacity,scale] duration-200 ease-[var(--ease-brand)] data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:duration-150"; /* davranis-ok: açılır kap programla odaklanır; halka içteki denetimlerde */

/**
 * A native `<dialog>` lives in the browser's top layer: a panel portalled to the body would open
 * BEHIND it, out of reach. The marker finds the dialog around us and the panel opens inside it.
 */
function useDialogHost() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const mark = useCallback((node: HTMLElement | null) => setHost(node?.closest("dialog") ?? null), []);
  return { container: host ?? undefined, marker: <span hidden ref={mark} /> };
}

type PopoverContentProps = Omit<ComponentProps<typeof Base.Popup>, "title" | "className"> & {
  title?: ReactNode;
  description?: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
};

export function PopoverContent({
  title,
  description,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  className,
  children,
  ...props
}: PopoverContentProps) {
  const { container, marker } = useDialogHost();
  return (
    <>
      {marker}
      <Base.Portal container={container}>
        <Base.Positioner side={side} align={align} sideOffset={sideOffset} collisionPadding={12} className="z-50">
          <Base.Popup
            className={cn(FLOATING_SURFACE, "max-h-(--available-height) w-[min(20rem,var(--available-width))] overflow-y-auto overscroll-contain p-4", className)}
            {...props}
          >
            {title ? <Base.Title className="text-base font-semibold text-strong">{title}</Base.Title> : null}
            {description ? (
              <Base.Description className="mt-1 text-small text-muted">{description}</Base.Description>
            ) : null}
            {title || description ? <div className="mt-3">{children}</div> : children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </>
  );
}
