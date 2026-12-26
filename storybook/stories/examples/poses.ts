/**
 * The story that shows a component best on its gallery card (picture and live preview).
 * Without an entry it is the first story; that one is often closed, empty or a single dot.
 */
export const POSES: Record<string, string> = {
  "active-filters": "in-use",
  avatar: "in-use",
  badge: "in-use",
  "close-button": "card-corner",
  "command-palette": "search-with-synonyms",
  "compare-slider": "in-use",
  "context-menu": "opens-on-right-click",
  "copy-button": "in-use",
  "corner-mascot": "in-use",
  dial: "in-use",
  "digit-roll": "on-change",
  "dropdown-menu": "open",
  "feedback-widget": "in-use",
  "file-diff": "in-use",
  "generation-frame": "in-use",
  "hover-card": "open",
  icon: "next-to-text",
  "icon-button": "toolbar",
  kbd: "in-use",
  "like-button": "in-use",
  "morph-nav": "open-menu",
  "notification-center": "opens-on-click",
  popover: "open",
  skeleton: "dashboard-loading",
  sparkline: "in-table",
  spinner: "steps",
  "status-icon": "in-list",
  switch: "preference-list",
  "thinking-orb": "answering",
  "time-scrubber": "all-variants",
  toast: "after-action",
  tooltip: "toolbar",
  "wheel-picker": "date-columns",
  "multi-select": "open-list",
  "product-tour": "running",
  "route-progress": "navigating",
  "scroll-focus": "journal",
  "shot-card": "portrait",
  "shot-grid": "gallery",
  slider: "live-result",
  "swatch-list": "strip",
  "theme-toggle": "in-header-bar",
  "tick-meter": "workshop",
  "voice-note": "in-chat",
  combobox: "turkish-filter",
  "date-picker": "single-day-open",
  "input-otp": "partial",
  "mention-textarea": "filled",
  "password-field": "partial",
  rating: "half-stars",
  "signature-pad": "typed",
};

/** Same story on the picture and in the live preview; an unknown name falls back to the first one. */
export const posed = (firstStoryId: string, exists: (storyId: string) => boolean) => {
  const id = firstStoryId.replace(/--.*$/, "");
  const wanted = POSES[id] && `${id}--${POSES[id]}`;
  return wanted && exists(wanted) ? wanted : firstStoryId;
};

/**
 * A small component stands in a grey well: the page takes the well's colour, otherwise the picture
 * shows the well's edges as a band across the card. A short example moves to the middle. Runs inside the example's document, so it may
 * use nothing from this file.
 */
export function spreadWell(doc: Document = document) {
  const { documentElement: html, body } = doc;
  html.style.background = "";
  body.style.background = "";
  const view = doc.defaultView!;
  // A short example that starts at the top of its page left the lower half of the card empty. An open
  // menu was placed against the old spot, so that one stays.
  const root = doc.querySelector<HTMLElement>("#storybook-root");
  if (root && !doc.querySelector('[aria-expanded="true"], [data-popup-open], dialog[open]')) {
    // Reduced motion leaves a hair of a transition on everything: measured too early, nothing had moved.
    root.style.transition = "none";
    root.style.marginTop = "";
    const { top, height } = root.getBoundingClientRect();
    if (top <= 24 && height < view.innerHeight - 48) root.style.marginTop = `${Math.round((view.innerHeight - height) / 2 - top)}px`;
  }
  const well = doc.querySelector<HTMLElement>("#storybook-root .bg-surface.edge-lit");
  if (!well || well.getBoundingClientRect().width < view.innerWidth * 0.8) return;
  // The well's colour is see-through: it goes on the page once, over the page's own ground.
  const ground = view.getComputedStyle(well).backgroundColor;
  const under = view.getComputedStyle(body).backgroundColor;
  html.style.background = `linear-gradient(${ground}, ${ground}), ${under}`;
  body.style.background = "transparent";
  Object.assign(well.style, { backgroundColor: "transparent", boxShadow: "none", backgroundImage: "none", borderColor: "transparent" });
  // The lit edge is painted by ::before, which no inline style reaches: it crossed the dark cards as a line.
  well.dataset.spread = "";
  if (!doc.getElementById("spread-well")) doc.head.append(Object.assign(doc.createElement("style"), { id: "spread-well", textContent: "[data-spread]::before { display: none; }" }));
}
