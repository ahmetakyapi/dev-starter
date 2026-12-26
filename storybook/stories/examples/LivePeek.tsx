import { useCallback, useEffect, useRef, useState, type FocusEvent as ReactFocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { spreadWell } from "./poses";
import { usePreview } from "./usePreview";

/** Where the gallery picture was cut out of the 640 × 400 window (written by build-thumbs.mjs). */
export type Cut = { story: string; x: number; y: number; w: number };
type Place = { id: string; name: string; cut: Cut; left: number; top: number; width: number; height: number; /** Woken by the keyboard: the badge says how to get in and out. */ keys: boolean };

/** `iframe--` keeps focus calls inside the example from scrolling this page (preview.tsx). */
const PEEK_FRAME = "iframe--peek";
/** The pointer rests this long before a card wakes up; passing over a shelf loads nothing. */
const REST = 180;
/** Reads for a screen reader on each card link; the page renders the element once. */
export const KEYS_HINT = "peek-keys";
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
/** Open layers keep the focus in themselves. */
const LAYERS = "[role=dialog], [role=menu], [role=listbox]";
/** What Tab reaches in the example, in order. An open dialog makes the rest inert; a native one does so without a mark. */
const stops = (doc: Document) => [...(doc.querySelector("dialog:modal") ?? doc).querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.tabIndex >= 0 && el.checkVisibility() && !el.closest("[inert], [aria-hidden=true]"));
const CONTROLS = "a, button, input, select, textarea, label, summary, [role], [tabindex], [draggable=true], [contenteditable]";

/** The cuts of all pictures; `null` where a live card makes no sense (touch, data saver). */
function useCuts() {
  const [cuts, setCuts] = useState<Record<string, Cut> | null>(null);
  useEffect(() => {
    const saves = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saves || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let on = true;
    fetch("/thumbs/c/cuts.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((all) => on && setCuts(all))
      .catch(() => undefined); // The pictures stand without it.
    return () => {
      on = false;
    };
  }, []);
  return cuts;
}

/**
 * A card of the gallery comes alive under the pointer: one shared preview document lies exactly on
 * the picture. `root` is the positioned page the preview is placed in, `wake` goes on each card.
 * With the keyboard the focused card wakes the same way: Space goes into it, Escape comes back.
 */
export function useLivePeek(root: RefObject<HTMLElement | null>) {
  const cuts = useCuts();
  const [place, setPlace] = useState<Place | null>(null);
  const timer = useRef(0);

  const sleep = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (document.activeElement?.id !== PEEK_FRAME) setPlace(null);
    }, 90);
  }, []);
  const stay = useCallback(() => window.clearTimeout(timer.current), []);

  const show = (id: string, name: string, card: HTMLElement, keys: boolean) => {
    const cut = cuts?.[id];
    if (!cut) return;
    const picture = card.querySelector("img") ?? card;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const page = root.current?.getBoundingClientRect();
      const box = picture.getBoundingClientRect();
      if (page) setPlace({ id, name, cut, keys, left: box.left - page.left, top: box.top - page.top, width: box.width, height: box.height });
    }, REST);
  };
  const wake = (id: string, name: string) => ({
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") show(id, name, event.currentTarget, false);
    },
    onPointerLeave: sleep,
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      if (event.target instanceof HTMLAnchorElement && event.target.matches(":focus-visible")) show(id, name, event.currentTarget, true);
    },
    onBlur: sleep,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      // Space does nothing on a link; here it steps into the live card.
      if (event.key !== " " || !(event.target instanceof HTMLAnchorElement) || place?.id !== id) return;
      event.preventDefault();
      const doc = (document.getElementById(PEEK_FRAME) as HTMLIFrameElement | null)?.contentDocument;
      if (!doc) return;
      const [first] = stops(doc);
      if (!first) return;
      first.focus({ preventScroll: true });
      const card = document.getElementById(`card-${id}`);
      const back = (key: globalThis.KeyboardEvent) => {
        // A menu or dialog of the example takes Escape and Tab for itself.
        if (key.defaultPrevented || (key.key !== "Escape" && key.key !== "Tab")) return;
        let next = card;
        if (key.key === "Tab") {
          if (!doc.querySelector("dialog:modal") && doc.activeElement?.closest(LAYERS)) return;
          // Past either end the card goes on as if it had no example in it: its star, or the card itself.
          const order = stops(doc);
          const at = order.indexOf(doc.activeElement as HTMLElement);
          if (at >= 0 && at !== (key.shiftKey ? 0 : order.length - 1)) return;
          if (!key.shiftKey) next = card?.closest("li")?.querySelector("button") ?? card;
        }
        key.preventDefault();
        doc.removeEventListener("keydown", back);
        next?.focus({ preventScroll: true });
      };
      doc.addEventListener("keydown", back);
    },
  });

  useEffect(() => {
    const drop = () => setPlace(null);
    window.addEventListener("resize", drop);
    return () => {
      window.removeEventListener("resize", drop);
      window.clearTimeout(timer.current);
    };
  }, []);

  return { place, wake, sleep, stay };
}

/** The preview itself. Mounted with the first card and kept, so the next card is there at once. */
export function LivePeek({ place, theme, palette, onOpen, onLeave, onStay, children }: { place: Place | null; theme: string; palette: string; onOpen: (id: string) => void; onLeave: () => void; onStay: () => void; children?: ReactNode }) {
  const last = useRef<Place | null>(null);
  if (place) last.current = place;
  const at = last.current;
  if (!at) return null;
  return (
    <Peek at={at} awake={place !== null} theme={theme} palette={palette} onOpen={onOpen} onLeave={onLeave} onStay={onStay}>
      {children}
    </Peek>
  );
}

function Peek({ at, awake, theme, palette, onOpen, onLeave, onStay, children }: { at: Place; awake: boolean; theme: string; palette: string; onOpen: (id: string) => void; onLeave: () => void; onStay: () => void; children?: ReactNode }) {
  const [clean, setClean] = useState("");
  /** The page's own focus: an example whose check focuses something must not take it away. */
  const held = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const hold = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement && event.target !== frame.current) held.current = event.target;
    };
    const drop = () => (held.current = null);
    if (document.activeElement instanceof HTMLElement && document.activeElement !== frame.current) held.current = document.activeElement;
    document.addEventListener("focusin", hold);
    document.addEventListener("pointerdown", drop, true);
    return () => {
      document.removeEventListener("focusin", hold);
      document.removeEventListener("pointerdown", drop, true);
    };
  }, []);
  const { frame, src, shown, connect } = usePreview({
    storyId: at.cut.story,
    theme,
    palette,
    onShown: (id) => {
      const doc = frame.current?.contentDocument;
      if (doc) {
        spreadWell(doc);
        // The check that ran in the example leaves its focus ring behind.
        (doc.activeElement as HTMLElement | null)?.blur?.();
        if (document.activeElement === frame.current) {
          frame.current?.blur();
          held.current?.focus({ preventScroll: true });
        }
      }
      setClean(id);
    },
  });
  const live = awake && shown === at.cut.story && clean === shown;
  const scale = at.width / at.cut.w;
  const open = useRef(() => onOpen(at.id));
  open.current = () => onOpen(at.id);

  return (
    <div
      onPointerEnter={onStay}
      onPointerLeave={onLeave}
      style={{ left: at.left, top: at.top, width: at.width, height: at.height }}
      className={cn("absolute z-10 overflow-hidden rounded-xl bg-page shadow-floating ring-1 ring-line transition-opacity duration-150", live ? "opacity-100" : "pointer-events-none opacity-0")}
    >
      <iframe
        ref={frame}
        id={PEEK_FRAME}
        title={`${at.name}, Canlı Önizleme`}
        tabIndex={-1}
        src={src}
        onLoad={() => {
          connect();
          frame.current?.contentWindow?.addEventListener("blur", onLeave);
          // What is not a control opens the component, as the picture under it does.
          frame.current?.contentDocument?.addEventListener("click", (event) => {
            if (event.target instanceof (frame.current!.contentWindow as Window & typeof globalThis).Element && !event.target.closest(CONTROLS)) open.current();
          });
        }}
        style={{ width: 640, height: 400, transform: `scale(${scale}) translate(${-at.cut.x}px, ${-at.cut.y}px)`, transformOrigin: "0 0" }}
        className="block max-w-none border-0"
      />
      <span aria-hidden className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-overlay px-2 py-1 text-micro font-medium text-soft shadow-raised">
        <span className="size-1.5 rounded-full bg-success" /> Canlı{at.keys ? " · Boşluk: Dene, Esc: Dön" : null}
      </span>
      {children}
    </div>
  );
}
