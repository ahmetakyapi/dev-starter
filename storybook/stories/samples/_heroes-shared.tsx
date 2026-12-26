import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One warm family for heroes on a sand or cream ground: the action and the data
 * are ink, the second series is a tone of the ground. Set on the hero section;
 * the palette roles are remapped, so every child follows in both themes.
 */
export const INK_FAMILY = {
  "--primary": "var(--text-strong)",
  "--primary-ink": "var(--text-strong)",
  "--primary-hover": "color-mix(in srgb, var(--text-strong) 86%, var(--page-bg))",
  "--on-primary": "var(--page-bg)",
  "--primary-wash": "color-mix(in srgb, var(--accent-warm) 16%, transparent)",
  "--cta-face": "linear-gradient(var(--text-strong), var(--text-strong))",
  "--on-cta": "var(--page-bg)",
  "--line-focus": "var(--text-strong)",
  "--chart-1": "var(--text-strong)",
  "--chart-2": "color-mix(in srgb, var(--accent-warm) 70%, var(--page-bg))",
  "--chart-3": "color-mix(in srgb, var(--accent-warm) 70%, var(--page-bg))",
} as CSSProperties;

export const PRIMARY_BTN =
  "inline-flex h-11 items-center gap-2 rounded-full bg-cta px-5 text-base font-medium text-on-brand shadow-cta outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";
/** The main action on a full-bleed scene: neutral, so no palette argues with the picture. */
export const SCENE_BTN =
  "inline-flex h-11 items-center gap-2 rounded-full bg-on-brand px-5 text-base font-medium text-chart-ink shadow-raised transition-colors outline-none hover:bg-on-brand/90 focus-visible:ring-2 focus-visible:ring-on-brand focus-visible:ring-offset-2";
export const SECOND_BTN =
  "inline-flex h-11 items-center gap-2 rounded-full border border-line bg-overlay px-5 text-base font-medium text-strong shadow-raised outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";

export const Brand = ({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "media" }) => (
  <span className={cn("text-read font-bold tracking-tight", tone === "media" ? "text-on-brand" : "text-strong")}>{children}</span>
);
