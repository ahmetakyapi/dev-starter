/**
 * The colour each example wears until the visitor picks one: every sample product has its own
 * brand, so the gallery does not look like one blue product drawn ninety times. Screens of the same
 * product share a colour. Pure data; `.storybook/preview.tsx` applies it, the thumbnails show it.
 */
import { EXAMPLES } from "./catalog.ts";

/** The toolbar value that means "leave each example in its own colour". */
export const OWN_PALETTE = "own";

/** Examples not listed here wear `signature`. */
const BY_EXAMPLE: Record<string, string> = {
  "hero-calm": "tangerine",
  "hero-editorial-split": "cobalt",
  "hero-product-frame": "ember",
  "hero-live-data": "iris",
  "hero-devices": "violet",
  "hero-focus-stack": "cobalt",
  "hero-beige-finance": "tangerine",
  "hero-bento": "verdant",
  "hero-floating": "ruby",
  "hero-statement": "tangerine",
  "hero-minimal": "rose",
  "hero-corner": "verdant",
  "hero-band": "cobalt",
  "hero-prompt": "jade",
  "hero-gallery": "iris",
  "hero-flow": "signature",
  "hero-scroll-stage": "verdant",
  "hero-atmosphere": "tangerine",
  "hero-vista": "tangerine",
  "hero-framed": "jade",
  "hero-exhibit": "ruby",
  "hero-strata": "jade",
  "hero-field": "signature",
  "hero-load-sky": "cobalt",
  "hero-three-reports": "iris",
  "hero-one-sale": "violet",
  "hero-ad-wall": "rose",

  "landing-product": "ember",
  "landing-event": "cobalt",
  "landing-blog": "rose",
  "landing-release-notes": "rose",
  "landing-night-studio": "iris",
  "landing-portfolio": "tangerine",

  "section-plan-compare": "iris",
  "section-usage-price": "rose",
  "section-ruled-features": "tangerine",
  "section-feature-tiles": "cobalt",
  "section-cards": "violet",
  "section-process": "jade",
  "section-quote-wall": "violet",
  "section-customer-stories": "tangerine",
  "section-numbers-quote": "jade",
  "section-team": "cobalt",

  "screen-energy-dashboard": "cobalt",
  "screen-invoices": "cobalt",
  "project-portal": "cobalt",
  "screen-ai-chat": "violet",
  "screen-multi-agent": "violet",
  "screen-inbox": "violet",
  "screen-login": "violet",
  "screen-settings": "violet",
  "screen-integrations": "rose",
  "screen-help-center": "rose",
  "screen-analytics": "rose",
  "screen-agent-spending": "jade",
  "screen-forecast": "jade",
  "screen-booking-setup": "jade",
  "screen-automations": "iris",
  "screen-templates": "iris",
  "screen-first-run": "iris",
  "screen-approvals": "verdant",
  "screen-properties": "verdant",
  "screen-compliance": "cobalt",
  "screen-exception": "tangerine",
  "screen-moving-guide": "tangerine",
  "screen-checkout": "ember",
  "screen-reservation": "ember",
  "screen-project": "violet",
};

/** The colour of an example by its id: the install registry says it too (scripts/lib/blocks.mjs). */
export const examplePalette = (id: string): string => BY_EXAMPLE[id] ?? "signature";

const BY_STORY = new Map(
  EXAMPLES.flatMap((e) => [e.storyId, ...(e.states ?? []).map((s) => s.storyId)].map((id) => [id, BY_EXAMPLE[e.id] ?? "signature"] as const)),
);

/** What `<html data-palette>` gets: the visitor's colour, or the example's own. */
export const paletteFor = (chosen: unknown, storyId = ""): string =>
  typeof chosen === "string" && chosen !== OWN_PALETTE ? chosen : (BY_STORY.get(storyId) ?? "signature");
