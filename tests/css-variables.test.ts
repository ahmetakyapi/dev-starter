import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Set at run time by Base UI (positioner size, toast stack) or by the caller's font. */
const RUNTIME = /^--(available-(height|width)|anchor-width|toast-|font-opt-)/;
const USE = /var\((--[\w-]+)\)/g;
/** `--x: …` in CSS, `"--x": …` in a style object, `[--x:…]` in a class, `@property --x`, `setProperty("--x"`, `variable: "--x"` (next/font). */
const DEFINE = /(--[\w-]+)["'`]?\]?\s*(?:as string\])?\s*:|@property\s+(--[\w-]+)|setProperty\(\s*["'`](--[\w-]+)|variable:\s*["'`](--[\w-]+)/g;

const stripComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "");

export function undefinedVariables(files: Record<string, string>) {
  const defined = new Set<string>();
  for (const text of Object.values(files)) for (const m of text.matchAll(DEFINE)) defined.add(m[1] ?? m[2] ?? m[3] ?? m[4]);
  return Object.entries(files).flatMap(([file, text]) =>
    [...new Set([...stripComments(text).matchAll(USE)].map((m) => m[1]))].filter((v) => !defined.has(v) && !RUNTIME.test(v)).map((v) => `${file}: ${v}`),
  );
}

describe("CSS variables", () => {
  it("reports a variable nobody defines", () => {
    expect(undefinedVariables({ "a.css": ":root { --page-bg: #fff }", "b.tsx": "background: var(--page)" })).toEqual(["b.tsx: --page"]);
    expect(undefinedVariables({ "a.tsx": 'style={{ "--x": 1 }} className="[--y:2px] w-[var(--x)] h-[var(--y)]"' })).toEqual([]);
  });

  // An undefined variable drops the whole declaration without an error: a sticky column with no ground, a button with no rim.
  it("every variable used in the components is defined", () => {
    const paths = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "packages", "snippets", "templates"], { encoding: "utf8" })
      .split("\n")
      .filter((f) => /\.(css|tsx|ts)$/.test(f) && !/\.test\.ts$/.test(f) && existsSync(f));
    expect(undefinedVariables(Object.fromEntries(paths.map((f) => [f, readFileSync(f, "utf8")])))).toEqual([]);
  });
});
