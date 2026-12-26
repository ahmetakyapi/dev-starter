#!/usr/bin/env node
/**
 * Title Case, read from the rendered page. `scripts/scan-casing.mjs` reads source
 * code and cannot see text that arrives through props, data files or state; this
 * one opens the stories and reads every visible heading, subheading and button.
 *
 *   node scripts/check-casing.mjs [http://localhost:6006] [--all] [--only text] [--soft]
 *
 *   default   every catalogue example and every state it lists
 *   --all     every story of the Storybook
 *   --only    only story ids containing this text
 *   --shard  1/4: the first quarter, so four runs can share the work
 *   --soft    also print "?" lines: large or bold short text without a heading tag
 *
 * Exits 1 when a heading or button breaks the rule. Text a person wrote (a ticket
 * subject, a chat message, an article title in a feed) is content, not a label:
 * mark its element with `data-user-text`.
 */
import { chromium } from "playwright";
import { judge } from "../../scripts/lib/title-case.mjs";
import { EXAMPLES } from "../stories/examples/catalog.ts";

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : "";
const base = (args.find((a) => a.startsWith("http")) ?? "http://localhost:6006").replace(/\/$/, "");
const soft = args.includes("--soft");

let ids = EXAMPLES.flatMap((e) => [e.storyId, ...(e.states ?? []).map((s) => s.storyId)]);
if (args.includes("--all")) {
  const index = await (await fetch(`${base}/index.json`)).json();
  ids = Object.values(index.entries).filter((e) => e.type === "story").map((e) => e.id);
}
const [part, parts] = (args.includes("--shard") ? args[args.indexOf("--shard") + 1] : "1/1").split("/").map(Number);
ids = [...new Set(ids)].filter((id) => id.includes(only)).filter((_, i) => i % parts === part - 1);

/** Runs in the page: visible labels with their role. */
function collect() {
  const root = document.body;
  document.head.append(Object.assign(document.createElement("style"), { textContent: ".sr-only { display: none !important }" }));
  const shown = (el) => el.checkVisibility({ opacityProperty: false, visibilityProperty: true }) && el.getBoundingClientRect().width > 2;
  const clean = (t = "") => t.replace(/[\s\u00a0]+/g, " ").trim();
  const skip = "[data-user-text], .sb-wrapper, code, pre, kbd, svg, .font-mono, [contenteditable]";
  /** Block-level pieces of a control: a card button holds a title and a sentence. */
  const pieces = (el) => (el.innerText ?? "").split("\n").map(clean).find(Boolean) ?? "";
  /** A link inside a sentence, or a whole announcement written as a link, is text. */
  const isProse = (el) => el.matches("a, button") && (el.closest("p") !== null || (el.matches("a") && pieces(el).split(" ").length > 8));
  const out = [];
  const add = (role, el, text) => {
    if (!text || !/\p{L}/u.test(text) || el.closest(skip) || !shown(el)) return;
    // file, component and command names keep their own spelling
    if (/^\/?[a-z][\w./-]*$/.test(text)) return;
    // uppercase is drawn by CSS; innerText already carries it
    if (getComputedStyle(el).textTransform === "uppercase") return;
    out.push({ role, text });
  };
  for (const el of root.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading],legend,summary")) add("heading", el, clean(el.innerText));
  for (const el of root.querySelectorAll("button,[role=button],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],nav a,a[class*='bg-'],th,[role=columnheader]")) if (!isProse(el)) add("button", el, pieces(el));
  for (const el of root.querySelectorAll("dt,label")) add("label", el, pieces(el).replace(/:$/, ""));
  for (const el of root.querySelectorAll("p,span,div,a,dt,strong,label")) {
    if ([...el.children].some((c) => getComputedStyle(c).display !== "inline") || el.closest("h1,h2,h3,h4,h5,h6,button,[role=heading],[role=tab]")) continue;
    if (el.parentElement && getComputedStyle(el).display === "inline" && clean(el.parentElement.innerText) !== clean(el.innerText)) continue;
    const text = clean(el.innerText);
    const style = getComputedStyle(el);
    const words = text.split(" ").length;
    if (words < 2 || words > 9) continue;
    if (parseFloat(style.fontSize) >= 18 || Number(style.fontWeight) >= 500) add("bold", el, text);
  }
  return out;
}

const found = new Map();
const failed = [];
const queue = [...ids];
const browser = await chromium.launch();
async function worker() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  for (let id = queue.shift(); id; id = queue.shift()) {
    const page = await context.newPage();
    try {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { timeout: 60_000, waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => document.body.classList.contains("sb-show-main") && document.querySelector("#storybook-root")?.childElementCount, undefined, { timeout: 60_000 });
      await page.waitForTimeout(1200);
      for (const { role, text } of await page.evaluate(collect)) {
        const { issues, suggestion } = judge(text);
        if (!issues.length) continue;
        const key = `${role}|${text}`;
        if (!found.has(key)) found.set(key, { role, text, suggestion, ids: [] });
        found.get(key).ids.push(id);
      }
    } catch (error) {
      failed.push(`${id}: ${String(error).split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
  await context.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();

const SOFT = new Set(["bold", "label"]);
const rows = [...found.values()];
const hard = rows.filter((r) => !SOFT.has(r.role));
const print = (sign, list) => list.forEach((r) => console.log(`${sign} ${r.role.padEnd(7)} ${r.text}  →  ${r.suggestion}  [${r.ids[0]}${r.ids.length > 1 ? ` +${r.ids.length - 1}` : ""}]`));
print("✗", hard);
if (soft) print("?", rows.filter((r) => SOFT.has(r.role)));
failed.forEach((f) => console.log(`! did not open: ${f}`));
console.log(`\n${ids.length} stories · ${hard.length} labels outside Title Case · ${rows.length - hard.length} bold lines to look at · ${failed.length} not opened`);
process.exit(hard.length || failed.length ? 1 : 0);
