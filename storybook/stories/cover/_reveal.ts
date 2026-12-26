import type { MouseEvent as ReactMouseEvent } from "react";

/**
 * Theme and palette switches on the welcome page start where they were pressed: the page
 * changes at once and one soft ring of the new colour runs over it. Tried and dropped: a
 * View Transition (with the live example's frame inside it crashed the tab in Chromium,
 * measured 2026-12-26) and a painted circle (the page stood empty for a third of a second).
 * With reduced motion the page simply changes.
 */
type Point = { x: number; y: number };

export function pointOf(event: ReactMouseEvent): Point {
  // A key press on a button reports 0,0: start from the middle of the button.
  if (event.clientX || event.clientY) return { x: event.clientX, y: event.clientY };
  const box = event.currentTarget.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

let running: HTMLElement | null = null;

export function sweep({ x, y }: Point, colour: string, apply: () => void) {
  apply();
  if (running || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { innerWidth: w, innerHeight: h } = window;
  const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.15;
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.style.cssText = `position:absolute;left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px;height:${radius * 2}px;border-radius:50%;background:radial-gradient(closest-side,transparent 62%,${colour} 90%,transparent)`;
  // Clipped to the window, so the ring never adds a scrollbar.
  const layer = document.createElement("div");
  layer.style.cssText = "position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:none";
  layer.append(ring);
  document.body.append(layer);
  running = layer;
  const done = () => {
    layer.remove();
    running = null;
  };
  ring.animate([{ transform: "scale(0)", opacity: 0.55 }, { opacity: 0.4, offset: 0.5 }, { transform: "scale(1)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(.3,.1,.3,1)", fill: "forwards" }).finished.then(done, done);
}
