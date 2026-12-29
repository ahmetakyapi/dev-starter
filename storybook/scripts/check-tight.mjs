#!/usr/bin/env node
/**
 * Finds layouts that are too tight for the width they really get.
 *
 * Opens every example screen at the widths where a layout usually breaks and reports what a
 * screenshot at 390 and 1440 does not show:
 *   CUT   text shortened by an ellipsis in a box narrower than 90 px
 *   TALL  a heading squeezed into four or more lines
 *   WRAP  a short button label broken into two lines
 *   OVER  two controls or headings of the same layer drawn over each other
 *   PAGE  the page scrolls sideways
 *   OFF   a control or heading runs past the right edge and nothing scrolls to it
 *
 * 1024 is the width to watch: a 256 px sidebar leaves 768 px, while `lg:` already asks for the
 * desktop grid. The fix is a container query (`@container` + `@2xl:`), not a smaller font.
 * Findings are read, not counted: a card fan overlaps on purpose.
 *
 *   npm run check:tight -- [--url http://localhost:6006] [--widths 320,1024] [--only <regex>] [--all]
 */
import { chromium } from "playwright";

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const base = arg("url", "http://localhost:6006").replace(/\/$/, "");
const widths = arg("widths", "320,834,1024,1280").split(",").map(Number);
const only = new RegExp(arg("only", process.argv.includes("--all") ? "." : "^(demo-app|sample|portal|landing|settings)"));

const { entries } = await (await fetch(`${base}/index.json`)).json();
const ids = Object.values(entries).filter((e) => e.type === "story" && only.test(e.id)).map((e) => e.id);
if (!ids.length) {
  console.error(`No story matches ${only}`);
  process.exit(1);
}

/** Runs in the page. */
function scan() {
  const found = new Set();
  const root = document.querySelector("#storybook-root");
  const label = (e) => ((e.textContent || "").trim().replace(/\s+/g, " ") || e.getAttribute("aria-label") || e.tagName).slice(0, 40);
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest("[aria-hidden=true],[inert],.sr-only");
  };
  const lines = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  };
  // Floating parts (dialog, menu, sticky bar) lie over the page by design: compare within one layer.
  const layer = (e) => {
    for (let x = e; x && x !== document.body; x = x.parentElement) if (/absolute|fixed|sticky/.test(getComputedStyle(x).position)) return x;
    return root;
  };

  for (const e of root.querySelectorAll("*")) {
    if (getComputedStyle(e).textOverflow !== "ellipsis" || e.clientWidth >= 90 || e.scrollWidth <= e.clientWidth + 2) continue;
    if (label(e).length > 4 && visible(e)) found.add(`CUT  ${e.clientWidth}px «${label(e)}»`);
  }
  const parts = [...root.querySelectorAll("h1,h2,h3,h4,button,a[href],input,select,textarea")].filter(visible);
  for (const e of parts) {
    if (/^H\d/.test(e.tagName)) {
      if (e.clientWidth < 200 && lines(e) >= 4) found.add(`TALL ${lines(e)} lines «${label(e)}»`);
    } else if (/^(A|BUTTON)$/.test(e.tagName) && label(e).length < 26 && getComputedStyle(e).display.includes("flex")) {
      for (const text of e.childNodes) if (text.nodeType === 3 && text.textContent.trim() && lines(text) > 1) found.add(`WRAP «${label(e)}»`);
    }
  }
  // Only the part that shows: a row scrolled under a list's edge covers nothing.
  const shown = (e) => {
    let { left, top, right, bottom } = e.getBoundingClientRect();
    for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const r = x.getBoundingClientRect();
      [left, top, right, bottom] = [Math.max(left, r.left), Math.max(top, r.top), Math.min(right, r.right), Math.min(bottom, r.bottom)];
    }
    return { left, top, right, bottom };
  };
  const boxes = parts.filter((e) => getComputedStyle(e).display !== "inline").map((e) => [e, shown(e), layer(e)]);
  boxes.forEach(([a, x, la], i) => {
    for (const [b, y, lb] of boxes.slice(i + 1, i + 40)) {
      if (la !== lb || a.contains(b) || b.contains(a)) continue;
      const w = Math.min(x.right, y.right) - Math.max(x.left, y.left);
      const h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
      if (w > 6 && h > 6) found.add(`OVER ${Math.round(w)}x${Math.round(h)} «${label(a)}» «${label(b)}»`);
    }
  });
  if (document.documentElement.scrollWidth > innerWidth + 1) found.add(`PAGE ${document.documentElement.scrollWidth}px`);
  for (const e of parts) {
    const r = e.getBoundingClientRect();
    if (r.right <= innerWidth + 2 || r.left >= innerWidth - 8) continue;
    // `overflow-x: clip` on the page hides this from scrollWidth; only a real scroller or a clipped decoration excuses it.
    let reachable = false;
    for (let x = e.parentElement; x && x !== document.body && !reachable; x = x.parentElement) reachable = getComputedStyle(x).overflowX !== "visible";
    if (!reachable) found.add(`OFF  ${Math.round(r.right - innerWidth)}px «${label(e)}»`);
  }
  return [...found].slice(0, 8);
}

const browser = await chromium.launch({ executablePath: process.env.SB_CHROMIUM || undefined });
const jobs = ids.flatMap((id) => widths.map((width) => [id, width]));
const report = [];
let failed = 0;
let next = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (next < jobs.length) {
      const [id, width] = jobs[next++];
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      try {
        await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`);
        await page.waitForSelector("body.sb-show-main", { timeout: 30_000 });
        // Long pages mount their parts near the viewport; this event mounts them all (stories/_lib/near.tsx).
        await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
        await page.waitForTimeout(1200);
        const lines = await page.evaluate(scan);
        if (lines.length) report.push(`${id} @${width}\n   ${lines.join("\n   ")}`);
      } catch (error) {
        failed++;
        report.push(`${id} @${width}\n   ERROR ${String(error).split("\n")[0].slice(0, 120)}`);
      }
      await page.close();
    }
  }),
);
await browser.close();
if (report.length) console.log(report.sort().join("\n"));
console.log(`${jobs.length} views looked at, ${report.length} with findings${failed ? `, ${failed} did not open` : ""}`);
process.exit(failed ? 1 : 0);
