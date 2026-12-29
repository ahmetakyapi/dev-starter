import { BatteryFull, Lock, Signal, Wifi } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** What makes a preview read as a screen: a browser bar on the desktop, a body and a status bar on a device. */

/** The body of a device: near black in both themes, tinted by the palette's grey. Same recipe as `ui/device-frame`. */
export const DEVICE_BODY: CSSProperties = {
  background: "color-mix(in oklab, black 84%, var(--text-muted))",
  boxShadow: "0 0 0 1px var(--line), inset 0 0 0 1px color-mix(in oklab, white 22%, transparent), var(--shadow-md)",
};

export function WindowBar({ address, size = "md", className }: { address?: string; size?: "sm" | "md"; className?: string }) {
  const small = size === "sm";
  return (
    <div aria-hidden className={cn("grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line-soft bg-overlay", small ? "h-5 px-2" : "h-9 px-3.5 sm:h-10", className)}>
      <span className={cn("flex", small ? "gap-1" : "gap-1.5")}>
        {["bg-danger", "bg-warning", "bg-success"].map((tone) => (
          <span key={tone} className={cn("rounded-full opacity-80", tone, small ? "size-1.5" : "size-2.5")} />
        ))}
      </span>
      {address ? (
        <span className="flex h-7 max-w-[60vw] min-w-0 items-center justify-center gap-1.5 rounded-md bg-surface px-3 text-small text-muted sm:min-w-72">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">{address}</span>
        </span>
      ) : small ? (
        <span className="h-2 w-20 rounded-full bg-surface-raised" />
      ) : null}
    </div>
  );
}

/** Clock, island and signal of a phone or tablet, drawn in device pixels and scaled with the screen. */
export function StatusBar({ height, island }: { height: number; island: boolean }) {
  return (
    <div aria-hidden className={cn("relative flex items-center justify-between bg-page font-semibold text-strong tabular-nums", island ? "px-9 text-base" : "px-6 text-small")} style={{ height }}>
      <span>9:41</span>
      {island ? <span className="absolute top-3 left-1/2 h-8 w-28 -translate-x-1/2 rounded-full" style={{ background: "color-mix(in oklab, black 94%, var(--text-muted))" }} /> : null}
      <span className="flex items-center gap-1.5 [&_svg]:size-4">
        <Signal strokeWidth={2.5} />
        <Wifi strokeWidth={2.5} />
        <BatteryFull strokeWidth={2} />
      </span>
    </div>
  );
}
