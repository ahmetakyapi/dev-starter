import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePreview } from "./usePreview";

export const DEVICES = {
  phone: { name: "Telefon", width: 390, height: 844 },
  tablet: { name: "Tablet", width: 834, height: 1112 },
  desktop: { name: "Masaüstü", width: 1440, height: 900 },
} as const;
export type Device = keyof typeof DEVICES;

/** Swipes that belong to the example itself (carousels, sliders, boards) are left alone. */
function ownsHorizontalDrag(target: EventTarget | null) {
  for (let el = target as HTMLElement | null; el && el.nodeType === 1; el = el.parentElement) {
    if (el.matches("input, textarea, [role=slider], [draggable=true], [data-no-swipe], canvas")) return true;
    const style = el.ownerDocument.defaultView!.getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(style.overflowX)) return true;
    if (/pan-y|none/.test(style.touchAction)) return true;
  }
  return false;
}

/** How long a preview may take before the visitor is offered a retry (a slow phone needs 16 s). */
const PATIENCE = 30_000;

/**
 * The example in a real iframe whose width IS the device width, scaled down to
 * fit: media queries, `dvh` and sticky headers behave as on that device.
 */
export function DeviceFrame({ storyId, title, device, theme, palette, onSwipe, onShown, onTheme }: { storyId: string; title: string; device: Device; theme: string; palette: string; onSwipe: (step: 1 | -1) => void; onShown?: (storyId: string) => void; onTheme?: (theme: string) => void }) {
  const well = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const { frame, src, shown, failed, setFailed, connect, retry } = usePreview({ storyId, theme, palette, onShown, onTheme });
  const swipe = useRef(onSwipe);
  swipe.current = onSwipe;

  useEffect(() => {
    const node = well.current!;
    const observer = new ResizeObserver(([entry]) => setBox({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Patience runs only while the example is awaited: a drawn preview must never be covered by the error.
  const waiting = shown !== storyId;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setFailed(true), PATIENCE);
    return () => window.clearTimeout(timer);
  }, [storyId, waiting, src, setFailed]);

  function onLoad() {
    connect();
    const win = frame.current?.contentWindow;
    if (!win) return;
    let start: { x: number; y: number; t: number } | null = null;
    win.document.addEventListener("touchstart", (e) => {
      start = e.touches.length === 1 && !ownsHorizontalDrag(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp } : null;
    }, { passive: true });
    win.document.addEventListener("touchend", (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 2 && e.timeStamp - start.t < 700) swipe.current(dx < 0 ? 1 : -1);
      start = null;
    }, { passive: true });
  }

  const spec = DEVICES[device];
  // On a real phone the preview uses the phone's own width instead of a scaled 390.
  const native = device === "phone" && box.width >= 300 && box.width <= 440;
  const width = native ? box.width : spec.width;
  const scale = Math.min(1, box.width / width || 1);
  // Desktop fills the well; phone and tablet keep the device height when it fits.
  const height = device === "desktop" || native ? box.height / scale : Math.min(spec.height, box.height / scale);
  const loading = waiting && !failed;
  // Only a change of device is animated; a resized window follows at once. The duration of a
  // running transition is fixed when it starts, so the next render may set it back.
  const drawnAs = useRef(device);
  const morph = drawnAs.current !== device;
  drawnAs.current = device;

  return (
    <div ref={well} className="relative grid h-full min-h-0 min-w-0 place-items-start justify-items-center overflow-hidden">
      <div
        className={cn("relative overflow-hidden bg-page transition-[width,height] ease-brand motion-reduce:transition-none", !native && "rounded-lg shadow-floating ring-1 ring-line")}
        style={{ width: width * scale, height: height * scale, transitionDuration: morph ? "480ms" : "0ms" }}
        aria-busy={loading}
      >
        {box.width ? (
          <iframe
            ref={frame}
            key={src}
            // `iframe--` keeps focus calls inside the example from scrolling this page (preview.tsx).
            id="iframe--example"
            title={`${title}, ${spec.name} Önizlemesi`}
            src={src}
            onLoad={onLoad}
            style={{ width, height, transform: `scale(${scale})`, transformOrigin: "0 0" }}
            className={cn("block max-w-none border-0 transition-opacity duration-200", loading ? "opacity-0" : "opacity-100")}
          />
        ) : null}
        {loading ? (
          <div aria-hidden className="absolute inset-0 grid content-start gap-4 bg-page p-6">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="aspect-video w-full" />
          </div>
        ) : null}
        {failed ? (
          <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-page p-6 text-center">
            <p className="text-read font-semibold text-strong">Önizleme Açılmadı</p>
            <p className="text-base text-muted">Bağlantını kontrol edip yeniden dene.</p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-base font-semibold text-on-primary"
            >
              <RotateCw aria-hidden className="size-4" /> Yeniden Dene
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Keeps the active thumbnail in view without moving the page. */
export function useReveal(ref: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const list = ref.current;
    const item = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !item) return;
    list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [ref, key]);
}
