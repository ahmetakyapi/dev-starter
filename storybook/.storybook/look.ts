/**
 * The theme and palette a visit starts with: what the address says wins (Storybook applies
 * it on top), then the visitor's last choice, then the system's dark mode. Shared by the
 * preview (initialGlobals) and the manager, which draws before the preview is there.
 * `preview-head.html` and `manager-head.html` repeat the theme half for the first paint.
 */
import { OWN_PALETTE } from "../stories/examples/palettes";

export type Look = { theme: "light" | "dark"; palette: string };
/** `ds-color`, not the old `ds-palette`: that one also held the default blue nobody had picked. */
export const LOOK_KEYS = { theme: "ds-theme", palette: "ds-color" } as const;

const stored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // private window, or no browser at all (tests, build)
  }
};

export function firstLook(): Look {
  const theme = stored(LOOK_KEYS.theme);
  const system = typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return { theme: theme === "dark" || theme === "light" ? theme : system, palette: stored(LOOK_KEYS.palette) ?? OWN_PALETTE };
}

/** Called on a switch in the toolbar or on a page, not when an address carries a theme. */
export function rememberLook(globals: Record<string, unknown>) {
  try {
    for (const key of ["theme", "palette"] as const) if (typeof globals[key] === "string") localStorage.setItem(LOOK_KEYS[key], globals[key]);
  } catch {
    /* private window */
  }
}
