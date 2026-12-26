import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { addressMap } from "../stories/examples/addresses";
import { EXAMPLES, KINDS, storiesOf } from "../stories/examples/catalog";
import { QUERY_KEYS } from "../stories/examples/query";

/* Runs with the root `npm test`; no built catalog needed. */
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, "../..");

function storyFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    return statSync(file).isDirectory() ? storyFiles(file) : file.endsWith(".stories.tsx") ? [file] : [];
  });
}
/** `Last7Days` → `last-7-days`, the way Storybook does it. */
const slug = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .replace(/([0-9])([a-zA-Z])/g, "$1-$2")
    .toLowerCase();
const storyIds = new Set(
  storyFiles(path.join(here, "../stories")).flatMap((file) => {
    const text = readFileSync(file, "utf8");
    const id = text.match(/^\s*id: "([^"]+)"/m)?.[1];
    return [...text.matchAll(/^export const (\w+)\s*(?::|=)/gm)].map((m) => `${id}--${slug(m[1])}`);
  }),
);

describe("example catalog", () => {
  it("has unique ids and no example listed twice", () => {
    expect(new Set(EXAMPLES.map((e) => e.id)).size).toBe(EXAMPLES.length);
    expect(new Set(EXAMPLES.map((e) => e.name)).size).toBe(EXAMPLES.length);
  });

  it("points at stories that exist", () => {
    const missing = EXAMPLES.flatMap((e) => storiesOf(e).map((s) => s.storyId)).filter((id) => !storyIds.has(id));
    expect(missing).toEqual([]);
  });

  it("points at source files that export the component", () => {
    const missing = EXAMPLES.filter((e) => {
      const file = path.join(repo, e.source.file);
      const pattern = e.source.export === "default" ? /export default / : new RegExp(`export (?:default )?(?:async )?(?:function|const) ${e.source.export}\\b`);
      return !existsSync(file) || !pattern.test(readFileSync(file, "utf8"));
    }).map((e) => `${e.id}: ${e.source.file}#${e.source.export}`);
    expect(missing).toEqual([]);
  });

  it("has a thumbnail in both themes and an install file for every example", () => {
    const missing = EXAMPLES.flatMap((e) => [`thumbs/${e.id}-light.webp`, `thumbs/${e.id}-dark.webp`, `r/${e.id}.json`]).filter((file) => !existsSync(path.join(here, "../public", file)));
    expect(missing).toEqual([]);
  });

  it("marks every entry file that uses a hook as a client component", () => {
    // Storybook runs without the directive; the copy in a Next project does not build.
    const missing = EXAMPLES.map((e) => e.source.file).filter((file) => {
      const text = readFileSync(path.join(here, "../..", file), "utf8");
      return /import \{[^}]*\buse[A-Z]\w*[^}]*\} from "react"/.test(text) && !/^"use client"/.test(text);
    });
    expect([...new Set(missing)]).toEqual([]);
  });

  it("keeps our own work notes out of the texts a visitor reads", () => {
    const notes = storyFiles(path.join(here, "../stories")).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/(?:component|story):\s*"((?:[^"\\]|\\.)*)"/g)].filter((m) => /\b(?:turu|turunun)\b[.,;)]|(?:Kasım|Aralık) 2026[.;]/.test(m[1])).map(() => path.basename(file)),
    );
    expect(notes).toEqual([]);
  });

  it("covers every page under Ekranlar, so nothing disappears from the sidebar unseen", () => {
    const covered = new Set(EXAMPLES.flatMap((e) => storiesOf(e).map((s) => s.storyId.split("--")[0])));
    const lost = storyFiles(path.join(here, "../stories"))
      .map((file) => readFileSync(file, "utf8"))
      .filter((text) => /title: "Ekranlar\//.test(text))
      .map((text) => text.match(/^\s*id: "([^"]+)"/m)![1])
      .filter((id) => !covered.has(id));
    expect(lost).toEqual([]);
  });
});

/** Runs the published address script the way the browser does, at `url`; returns the address bar afterwards. */
function open(url: string) {
  const at = { pathname: "", search: "", hash: "" };
  const write = (_state: unknown, _title: string, next: string) => {
    const u = new URL(next, "https://x");
    Object.assign(at, { pathname: u.pathname, search: u.search, hash: u.hash });
  };
  write(null, "", url);
  const landing = { "landing-hero": "landing-hero--docs", heroes: "heroes--overview", sections: "sections--overview", screens: "screens--overview", button: "button--docs", "demo-app": "demo-app--overview", cover: "cover--overview" };
  const window: Record<string, unknown> = { __SB_LANDING__: landing, __DS_EXAMPLES__: addressMap(), addEventListener() {} };
  let tick = () => {};
  const context = { window, location: at, history: { state: null, replaceState: write, pushState: write }, setTimeout: (run: () => void) => run(), setInterval: (run: () => void) => ((tick = run), 1), clearInterval() {} };
  vm.runInNewContext(readFileSync(path.join(here, "pretty-url.js"), "utf8"), context);
  const storybook = at.pathname + at.search;
  window.__DS_READY__ = true;
  tick();
  return { storybook, shown: at.pathname + at.search + at.hash };
}

describe("addresses", () => {
  it.each([
    ["/landing-hero", "/heroes"],
    ["/landing-hero/calm", "/heroes?example=hero-calm"],
    ["/?path=/story/landing-hero--calm", "/heroes?example=hero-calm"],
    ["/?path=/docs/landing-hero--docs", "/heroes"],
    ["/sample-heroes/horizon", "/heroes?example=hero-ad-wall"],
    ["/landing-sections/pricing-section", "/sections?example=section-pricing"],
    ["/inbox-page", "/screens?example=screen-inbox"],
    ["/landing-hero/calm?globals=theme:dark", "/heroes?example=hero-calm&globals=theme:dark"],
  ])("old address %s opens %s", (from, to) => {
    expect(open(from).shown).toBe(to);
  });

  it("opens a state of an example", () => {
    expect(open("/sample-checkout/success").shown).toBe("/screens?example=screen-checkout&state=sample-checkout--success");
  });

  it("gives Storybook a path it understands and keeps the gallery state", () => {
    expect(open("/heroes?example=hero-calm&device=phone")).toEqual({ storybook: "/?path=/story/heroes--overview&example=hero-calm&device=phone", shown: "/heroes?example=hero-calm&device=phone" });
  });

  it("leaves other pages alone and drops gallery state from them", () => {
    expect(open("/button").shown).toBe("/button");
    expect(open("/demo-app/dashboard").shown).toBe("/demo-app/dashboard");
    expect(open("/?path=/docs/button--docs&example=hero-calm&globals=theme:dark").shown).toBe("/button?globals=theme:dark");
  });

  it("opens the cover itself, so the first Back leaves the page it was pressed on", () => {
    // Storybook pushes a second history entry when the address names no story.
    expect(open("/")).toEqual({ storybook: "/?path=/story/cover--overview", shown: "/" });
    expect(open("/?globals=theme:dark")).toEqual({ storybook: "/?path=/story/cover--overview&globals=theme:dark", shown: "/?globals=theme:dark" });
    expect(open("/no-such-page").shown).toBe("/");
  });

  it("names every gallery it forwards to", () => {
    const { galleries, stories } = addressMap();
    expect(galleries).toEqual(Object.values(KINDS).map((k) => k.slug));
    for (const [slugName] of Object.values(stories)) expect(galleries).toContain(slugName);
  });

  it("uses address keys Storybook does not, the same ones in both places", () => {
    // `?tab=code` made Storybook look for an add-on tab of that name: blank page.
    const storybook = ["path", "tab", "tabs", "panel", "full", "nav", "shortcuts", "addonPanel", "addons", "sidebar", "globals", "args", "viewMode", "id", "tags", "statuses", "instrument"];
    expect(QUERY_KEYS.filter((key) => storybook.includes(key))).toEqual([]);
    const own = readFileSync(path.join(here, "pretty-url.js"), "utf8").match(/OWN_KEYS = (\[[^\]]+\])/)?.[1];
    expect(JSON.parse(own ?? "[]")).toEqual([...QUERY_KEYS]);
  });
});

/* With the theme package alone, 197 components had square corners: the installed classes point at
   variables only the tokens file defines. Each registry item now brings the values it uses. */
describe("installed components", () => {
  it("bring the corner radii their classes use", () => {
    const dir = path.join(here, "../public/r");
    const missing = readdirSync(dir)
      .filter((file) => file.endsWith(".json") && file !== "registry.json" && file !== "tokens.json")
      .flatMap((file) => {
        const item = JSON.parse(readFileSync(path.join(dir, file), "utf8")) as { type: string; files: { content: string }[]; css?: Record<string, Record<string, string>>; registryDependencies?: string[] };
        // An example depends on the tokens item, which defines them all.
        if (item.registryDependencies?.some((d) => d.endsWith("/tokens.json"))) return [];
        const used = new Set(item.files.flatMap((f) => f.content.match(/--ds-radius-\w+/g) ?? []));
        return [...used].filter((name) => !item.css?.[":root"]?.[name]).map((name) => `${file}: ${name}`);
      });
    expect(missing).toEqual([]);
  });
});
