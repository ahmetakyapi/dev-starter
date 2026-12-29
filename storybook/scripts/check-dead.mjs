// Presses every visible control of every page and lists the ones that change nothing:
// no text, no state attribute, no value, no scroll, no address, no clipboard, no focus move.
//
//   node scripts/check-dead.mjs [baseUrl] [--only <id prefix,...>] [--shard 1/2] [--json <file>]
//
// A finding is a question, not a verdict: a plain Button specimen has nothing to do.
// A control that says so (aria-disabled, disabled, inert, data-specimen) is skipped.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { serveBuild } from "./serve-build.mjs";

const args = process.argv.slice(2);
const flag = (name) => {
  const at = args.indexOf(`--${name}`);
  return at < 0 ? undefined : args.splice(at, 2)[1];
};
const only = flag("only")?.split(",");
const [part, parts] = (flag("shard") ?? "1/1").split("/").map(Number);
const out = flag("json");
const base = (args[0] ?? (await serveBuild())).replace(/\/$/, "");

const index = await (await fetch(`${base}/index.json`)).json();
const stories = Object.values(index.entries)
  .filter((e) => e.type === "story" && (!only || only.some((p) => e.id.startsWith(p))))
  .filter((_, i) => i % parts === part - 1);

/** Runs in the page: presses each control and compares what a visitor could notice. */
async function press() {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const SELECTOR = 'button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], a[href]';
  let calls = 0;
  const count = () => void calls++;
  for (const [target, name] of [[navigator.clipboard, "writeText"], [window, "open"], [window, "print"], [Element.prototype, "scrollIntoView"], [Element.prototype, "scrollTo"], [Element.prototype, "scrollBy"], [HTMLAnchorElement.prototype, "click"]]) {
    try {
      Object.defineProperty(target, name, { configurable: true, value: () => (count(), Promise.resolve()) });
    } catch { /* read-only in this browser */ }
  }
  const state = () => {
    const nodes = [...document.body.querySelectorAll("*")];
    const attrs = nodes.map((n) => {
      let s = "";
      for (const a of n.attributes) if (/^(aria-(?!live)|data-(state|open|active|selected|copied|pressed|theme)|open$|hidden$|disabled$|class$|inert$)/.test(a.name)) s += `${a.name}=${a.value};`;
      if ("value" in n) s += `v=${n.value}`;
      if ("checked" in n) s += `c=${n.checked}`;
      if (n.scrollLeft || n.scrollTop) s += `s=${Math.round(n.scrollLeft)},${Math.round(n.scrollTop)}`;
      return s;
    });
    return `${nodes.length}|${document.body.innerText}|${attrs.join("|")}|${location.pathname}${location.search}|${calls}|${window.scrollY}`;
  };
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    // Links that leave the page are taken at their word; `#…` links are followed.
    if (link && !link.getAttribute("href").startsWith("#")) event.preventDefault();
  }, true);
  for (const open of document.querySelectorAll("dialog[open]")) open.close();
  await wait(60);
  const seen = new Set();
  const dead = [];
  let pressed = 0;
  const name = (n) => (n.getAttribute("aria-label") || n.innerText || n.title || n.tagName).trim().replace(/\s+/g, " ").slice(0, 60);
  for (let round = 0; round < 60; round++) {
    const next = [...document.querySelectorAll(SELECTOR)].find((n) => {
      const key = `${n.tagName}:${name(n)}`;
      if (seen.has(key) || n.disabled || n.closest('[aria-disabled="true"], [inert], [data-specimen], [aria-roledescription], [aria-busy="true"], .cursor-grab') || !n.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      seen.add(key);
      return true;
    });
    if (!next) break;
    const label = name(next);
    if (next.matches("a[href]")) {
      const href = next.getAttribute("href");
      // A target already in view has nowhere to go; a missing one is fine when the app answers (a sidebar page).
      if (href && !href.startsWith("#")) continue;
      const place = document.getElementById(decodeURIComponent(href?.slice(1) ?? ""));
      if (place && place.getBoundingClientRect().top < innerHeight && place.getBoundingClientRect().bottom > 0) continue;
    }
    // Already chosen: pressing the current tab or radio again is meant to do nothing.
    if (next.matches('[aria-selected="true"], [aria-checked="true"][role="radio"], [aria-pressed="true"], [aria-current]:not([aria-current="false"])')) continue;
    const before = state();
    const focus = document.activeElement;
    const animations = document.getAnimations().length;
    // Number steppers and menus answer the press, not the click.
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
      const Kind = type.startsWith("pointer") ? PointerEvent : MouseEvent;
      next.dispatchEvent(new Kind(type, { bubbles: true, cancelable: true, detail: 1, pointerId: 1, pointerType: "mouse", isPrimary: true }));
    }
    pressed++;
    await wait(50);
    let same = document.getAnimations().length === animations && state() === before && (document.activeElement === focus || document.activeElement === next);
    if (same) {
      await wait(260);
      same = state() === before;
    }
    if (same) dead.push(next.matches("a") ? { kind: "link", label: `${label} → ${next.getAttribute("href")}` } : { kind: "button", label });
    else if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')) {
      document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      // A scripted Escape does not close a native dialog; left open it would hide the next answer.
      for (const open of document.querySelectorAll("dialog[open]")) open.close();
      await wait(60);
    }
  }
  return { dead, pressed };
}

const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});
const found = [];
let at = 0;
let total = 0;
const failed = [];
await Promise.all(
  Array.from({ length: 10 }, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    while (at < stories.length) {
      const story = stories[at++];
      const page = await context.newPage();
      page.on("dialog", (d) => d.dismiss().catch(() => undefined));
      try {
        await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story`, { timeout: 20_000 });
        await page.waitForFunction(() => document.querySelector("#storybook-root")?.firstElementChild, null, { timeout: 12_000 });
        // A story's own test may still be pressing things.
        await page.waitForFunction(() => /completed|finished|errored|aborted/.test(window.__STORYBOOK_PREVIEW__?.currentRender?.phase ?? "completed"), null, { timeout: 8000 }).catch(() => undefined);
        await page.waitForTimeout(350);
        const { dead, pressed } = await Promise.race([page.evaluate(press), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 25_000))]);
        total += pressed;
        if (dead.length) found.push({ id: story.id, title: story.title, name: story.name, file: story.importPath, dead });
      } catch (error) {
        failed.push(`${story.id}: ${error.message.split("\n")[0]}`);
      }
      await page.close().catch(() => undefined);
    }
  }),
);
await browser.close();
found.sort((a, b) => a.id.localeCompare(b.id));
for (const f of found) console.log(`${f.id}  ${f.dead.map((d) => `${d.kind}:${d.label}`).join(" | ")}`);
console.log(`\n${stories.length} pages, ${total} presses, ${found.reduce((n, f) => n + f.dead.length, 0)} controls without an answer on ${found.length} pages; ${failed.length} pages not read`);
for (const f of failed) console.log(`  ! ${f}`);
if (out) writeFileSync(out, JSON.stringify(found, null, 1));
