import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { IN_TEST_RUNNER } from "./testOnly";

/**
 * Long pages with live parts: a part mounts when the reader comes near it, and rests
 * (no style, layout, paint or CSS animation) once it is far away again. Measured 2026-12-29:
 * the all-in-one page kept a whole CPU core busy while nobody touched it.
 */

/** Nothing mounts while the page is moving: a part growing above an anchor target during
 *  a smooth scroll would leave the reader thousands of pixels short of it. */
const QUIET_MS = 150;
let lastScroll = 0;
if (typeof window !== "undefined") addEventListener("scroll", () => (lastScroll = performance.now()), { capture: true, passive: true });

/** One mount per frame at most, with a breath in between, so input is answered. */
let turn: Promise<void> = Promise.resolve();
function inTurn(work: () => void) {
  turn = turn.then(
    () =>
      new Promise((done) => {
        work();
        requestAnimationFrame(() => window.setTimeout(done));
      }),
  );
}

/** "Mount now", for a jump to something that is not on the page yet. `*` means every part. */
const NEED = "ds-need";
export const need = (part: string) => dispatchEvent(new CustomEvent(NEED, { detail: part }));

/** Printing and the browser checks (`scripts/`) mount everything through the same event. */
let everything = false;

/**
 * True once `ref` has come within one screen of the viewport; it never turns back.
 * Story tests mount every part, one after another.
 */
export function useNear(ref: RefObject<HTMLElement | null>, part?: string) {
  const [near, setNear] = useState(() => everything);
  useEffect(() => {
    const element = ref.current;
    if (near || !element) return;
    let live = true;
    let timer: number | undefined;
    const queue = () => inTurn(() => live && setNear(true));
    const whenStill = () => {
      const wait = lastScroll + QUIET_MS - performance.now();
      if (wait > 0) timer = window.setTimeout(whenStill, wait);
      else queue();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(timer);
        if (entries.at(-1)?.isIntersecting) whenStill();
      },
      { rootMargin: "100% 0px" },
    );
    const onPrint = () => {
      everything = true;
      flushSync(() => setNear(true));
    };
    const onNeed = (event: Event) => {
      const wanted = (event as CustomEvent<string>).detail;
      if (wanted === "*" || wanted === part) setNear(true);
    };
    if (IN_TEST_RUNNER) queue();
    else observer.observe(element);
    addEventListener("beforeprint", onPrint);
    addEventListener(NEED, onNeed);
    return () => {
      live = false;
      window.clearTimeout(timer);
      observer.disconnect();
      removeEventListener("beforeprint", onPrint);
      removeEventListener(NEED, onNeed);
    };
  }, [near, part, ref]);
  return near;
}

/**
 * Lets a mounted part rest while it is more than half a screen away. Its height is kept, so
 * the scrollbar does not move. Only set when far: the containment would clip menus and glows.
 */
export function useRest(find: () => HTMLElement | null, on: boolean) {
  const finder = useRef(find);
  useEffect(() => {
    finder.current = find;
  });
  useEffect(() => {
    const element = on && !IN_TEST_RUNNER ? finder.current() : null;
    if (!element) return;
    const wake = () => {
      element.style.contentVisibility = "";
      element.style.containIntrinsicBlockSize = "";
    };
    const observer = new IntersectionObserver(
      (entries) => {
        const last = entries.at(-1);
        if (!last || last.isIntersecting || !last.boundingClientRect.height) return wake();
        const style = getComputedStyle(element);
        const edges = [style.paddingBlockStart, style.paddingBlockEnd, style.borderBlockStartWidth, style.borderBlockEndWidth].reduce((sum, v) => sum + parseFloat(v), 0);
        element.style.containIntrinsicBlockSize = `${last.boundingClientRect.height - edges}px`;
        element.style.contentVisibility = "auto";
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(element);
    addEventListener("beforeprint", wake);
    return () => {
      observer.disconnect();
      removeEventListener("beforeprint", wake);
      wake();
    };
  }, [on]);
}

/* Parts that mount around a jump target grow the page and push the target away, so a
   jump is re-applied while the page settles, until the reader takes over. */
const HOLD_MS = 4000;
function holdOn(target: Element) {
  let timer: number | undefined;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => target.scrollIntoView({ block: "start" }), QUIET_MS * 2);
  });
  const takeover = ["wheel", "touchstart", "keydown", "mousedown"];
  const release = () => {
    window.clearTimeout(timer);
    window.clearTimeout(limit);
    observer.disconnect();
    takeover.forEach((type) => removeEventListener(type, release, true));
  };
  const limit = window.setTimeout(release, HOLD_MS);
  // Added after the current event, or the click that asked for the jump would release it.
  window.setTimeout(() => takeover.forEach((type) => addEventListener(type, release, true)));
  observer.observe(document.body);
}

/** Keeps `#anchor` jumps on target. `partOf` names the part that holds an anchor not mounted yet. */
export function useStableJumps(partOf?: (id: string) => string | undefined) {
  const lookup = useRef(partOf);
  useEffect(() => {
    lookup.current = partOf;
  });
  useEffect(() => {
    const hold = (hash: string) => {
      if (hash.length < 2) return;
      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (target) return holdOn(target);
      if (!lookup.current) return;
      need(lookup.current(id) ?? "*");
      // The part needs a moment to be drawn, longer on a slow machine.
      const until = performance.now() + HOLD_MS;
      const seek = () => {
        const late = document.getElementById(id);
        if (late) {
          late.scrollIntoView({ block: "start" });
          holdOn(late);
        } else if (performance.now() < until) requestAnimationFrame(seek);
      };
      requestAnimationFrame(seek);
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (link) hold(link.getAttribute("href") ?? "");
    };
    const onJump = (event: Event) => hold(`#${(event as CustomEvent<string>).detail}`);
    // A shared link: the hash lives on the manager page, Storybook scrolls after a moment.
    const initial = window.setTimeout(() => {
      try {
        hold(window.parent.location.hash);
      } catch {
        /* embedded on a foreign page */
      }
    }, 300);
    addEventListener("click", onClick, true);
    addEventListener("ds-jump", onJump);
    return () => {
      window.clearTimeout(initial);
      removeEventListener("click", onClick, true);
      removeEventListener("ds-jump", onJump);
    };
  }, []);
}

/** Keeps the loading screen (.storybook/preview-body.html) up while this is mounted. */
export function HoldLoader() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.dsHold = String(Number(root.dataset.dsHold ?? 0) + 1);
    return () => {
      const left = Number(root.dataset.dsHold ?? 1) - 1;
      if (left > 0) root.dataset.dsHold = String(left);
      else delete root.dataset.dsHold;
    };
  }, []);
  return null;
}
