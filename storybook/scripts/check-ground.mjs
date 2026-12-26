// Do the text and the actions of every hero example sit well on what is really
// behind them? Each hero is drawn light and dark, at 1440 and 390; the text is then
// hidden and the pixels under each visible run are sampled from a screenshot.
//   text   contrast under 4.5:1 (3:1 for large text), at a low percentile of the pixels
//   fill   a filled action under 3:1 against its surroundings
//   clash  a saturated action on a saturated ground of a clearly different hue
//
//   node scripts/check-ground.mjs [baseUrl] [--palette ember] [--only vista]
//   node scripts/check-ground.mjs --self-test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { serveBuild } from "./serve-build.mjs";

/** Deliberate findings: `kind` + `hero` + a fragment of the reported label, with the reason. */
const EXCEPTIONS = [
  // The button lies on the menu's white pill (5:1 there); past the pill's 8 px edge the band reads the dark room.
  { kind: "fill", hero: "hero-three-reports", label: "Demo İste" },
];

/* ── Pure maths ─────────────────────────────────────────────────────────── */

const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `top` with alpha drawn over an opaque pixel. */
export const over = ([r, g, b], alpha, under) => [r, g, b].map((v, i) => v * alpha + under[i] * (1 - alpha));

/** Value at fraction `p` of the sorted list: a low `p` reads the bad end, not the mean. */
export function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * p)];
}

/** sRGB to OKLab chroma and hue (degrees). */
export function chromaHue([r, g, b]) {
  const [x, y, z] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z);
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z);
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { chroma: Math.hypot(a, bb), hue: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

export const hueDistance = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

export function isClash(fill, ground) {
  const f = chromaHue(fill);
  const g = chromaHue(ground);
  return f.chroma > 0.1 && g.chroma > 0.03 && hueDistance(f.hue, g.hue) > 60;
}

function selfTest() {
  assert.equal(Math.round(contrast([0, 0, 0], [255, 255, 255])), 21);
  assert.equal(contrast([9, 9, 9], [9, 9, 9]), 1);
  assert.deepEqual(over([255, 255, 255], 0.5, [0, 0, 0]), [127.5, 127.5, 127.5]);
  assert.equal(percentile([5, 1, 3, 2, 4], 0), 1);
  assert.equal(percentile([5, 1, 3, 2, 4], 0.5), 3);
  assert.ok(chromaHue([128, 128, 128]).chroma < 0.001);
  assert.equal(hueDistance(350, 10), 20);
  assert.ok(isClash([20, 110, 200], [120, 40, 120]), "blue on purple clashes");
  assert.ok(isClash([20, 110, 200], [120, 75, 70]), "blue on a muted sunset clashes");
  assert.ok(!isClash([20, 110, 200], [245, 240, 230]), "blue on cream is not a clash");
  assert.ok(!isClash([10, 10, 10], [120, 40, 120]), "ink on purple is not a clash");
  console.log("✓ self-test");
}

/* ── In the page ────────────────────────────────────────────────────────── */

/** Lists text runs and filled actions with their colours, and marks gradient text. */
function collect() {
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (css) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = "#000";
    canvas.fillStyle = css;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const root = document.querySelector("#storybook-root");
  // `max-sm:sr-only` carries another class name, so a hidden-for-the-eye box is also read from its style.
  const clipped = (el) => {
    for (let p = el; p && p !== root; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.position === "absolute" && s.overflow === "hidden" && p.offsetWidth <= 1 && p.offsetHeight <= 1) return true;
    }
    return false;
  };
  const skipped = (el) => el.closest("[aria-hidden=true], [inert], :disabled, [aria-disabled=true], .sr-only, svg") || clipped(el);
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /* The part of a rect that survives its clipping ancestors, and that nothing covers. */
  const visible = (el, r) => {
    let [left, top, right, bottom] = [r.left, r.top, r.right, r.bottom];
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      // An item peeking in from the edge of a sideways scroller is faded on purpose.
      const item = el.closest("li");
      if (item && p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(s.overflowX)) {
        const own = item.getBoundingClientRect();
        const port = p.getBoundingClientRect();
        if (own.left < port.left - 1 || own.right > Math.min(port.right, innerWidth) + 1) return null;
      }
      const c = p.getBoundingClientRect();
      [left, top, right, bottom] = [Math.max(left, c.left), Math.max(top, c.top), Math.min(right, c.right), Math.min(bottom, c.bottom)];
    }
    left = Math.max(left, 0);
    right = Math.min(right, innerWidth);
    if (right - left < 3 || bottom - top < 6) return null;
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    if (hit && !el.contains(hit) && !hit.contains(el)) return null;
    return { x: left, y: top + scrollY, w: right - left, h: bottom - top };
  };

  const texts = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    const label = node.textContent.trim();
    if (!label || skipped(el) || !shown(el)) continue;
    const style = getComputedStyle(el);
    let colors = [rgba(style.webkitTextFillColor || style.color)];
    let painted = el;
    while (painted && painted !== root && !getComputedStyle(painted).backgroundClip.includes("text")) painted = painted.parentElement;
    if (painted && painted !== root && colors[0][3] < 0.1) {
      painted.dataset.clipText = "";
      const stops = getComputedStyle(painted).backgroundImage.match(/(rgba?|oklab|oklch|lab|lch|color)\([^()]*\)/g);
      colors = (stops ?? [getComputedStyle(painted).backgroundColor]).map(rgba);
    }
    let opacity = 1;
    for (let p = el; p && p !== root; p = p.parentElement) opacity *= Number(getComputedStyle(p).opacity);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      const rect = visible(el, r);
      if (rect) texts.push({ label: label.slice(0, 40), rect, colors, opacity, min: large ? 3 : 4.5 });
    }
  }

  const actions = [];
  for (const el of root.querySelectorAll("a, button, p, label")) {
    const filled = /(^| )(bg-cta|bg-primary|bg-strong|bg-on-brand)( |$)/.test(el.className) || el.matches("[type=submit], label:has(:checked)");
    if (!filled || skipped(el) || !shown(el) || !el.textContent.trim()) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 32 || r.height > 72) continue;
    const rect = visible(el, r);
    if (rect) actions.push({ label: el.textContent.trim().slice(0, 40), rect });
  }
  return { texts, actions };
}

const HIDE = `*, *::before, *::after, *::placeholder { color: transparent !important; -webkit-text-fill-color: transparent !important;
  text-shadow: none !important; text-decoration-color: transparent !important; transition: none !important; }
  [data-clip-text] { background-image: none !important; background-color: transparent !important; }`;

/* ── Sampling ───────────────────────────────────────────────────────────── */

function pixels({ data, info }, x0, y0, x1, y1, keep = () => true) {
  const out = [];
  const step = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 600)));
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(info.height, y1); y += step) {
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(info.width, x1); x += step) {
      if (!keep(x, y)) continue;
      const i = (y * info.width + x) * info.channels;
      out.push([data[i], data[i + 1], data[i + 2]]);
    }
  }
  return out;
}

const median = (list) => [0, 1, 2].map((c) => percentile(list.map((p) => p[c]), 0.5));

/** Pixels in a band `from`..`to` px outside the rect. */
function ring(image, { x, y, w, h }, from, to) {
  return pixels(image, x - to, y - to, x + w + to, y + h + to, (px, py) => px < x - from || px > x + w + from || py < y - from || py > y + h + from);
}

function judge(image, { texts, actions }) {
  const found = [];
  for (const t of texts) {
    const under = pixels(image, t.rect.x, t.rect.y, t.rect.x + t.rect.w, t.rect.y + t.rect.h);
    if (!under.length) continue;
    const ratio = Math.min(...t.colors.map(([r, g, b, a]) => percentile(under.map((px) => contrast(over([r, g, b], a * t.opacity, px), px)), 0.1)));
    if (ratio < t.min - 0.05) found.push({ kind: "text", label: t.label, note: `${ratio.toFixed(2)}:1 < ${t.min}` });
  }
  for (const a of actions) {
    const { x, y, w, h } = a.rect;
    const inside = pixels(image, x + 6, y + 6, x + w - 6, y + h - 6);
    const near = ring(image, a.rect, 5, 12);
    if (!inside.length || !near.length) continue;
    const fill = median(inside);
    const ratio = percentile(near.map((px) => contrast(fill, px)), 0.25);
    if (ratio < 3) found.push({ kind: "fill", label: a.label, note: `${ratio.toFixed(2)}:1 < 3` });
    const ground = median(ring(image, a.rect, 8, 40));
    if (isClash(fill, ground)) found.push({ kind: "clash", label: a.label, note: `fill rgb(${fill}) on rgb(${ground})` });
  }
  return found;
}

/* ── Run ────────────────────────────────────────────────────────────────── */

async function main() {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : undefined);
  const palette = option("--palette");
  const only = option("--only");
  const base = (args[0] ?? (await serveBuild())).replace(/\/$/, "");
  const { default: sharp } = await import("sharp");

  const catalog = readFileSync(new URL("../stories/examples/catalog.ts", import.meta.url), "utf8");
  const heroes = [...catalog.matchAll(/id: "(hero-[^"]+)", storyId: "([^"]+)"/g)].map(([, id, story]) => ({ id, story })).filter((h) => !only || h.id.includes(only));
  assert.ok(heroes.length, "no hero examples found in catalog.ts");
  const jobs = heroes.flatMap((hero) => ["light", "dark"].flatMap((theme) => [1440, 390].map((width) => ({ ...hero, theme, width }))));

  const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});
  const results = [];
  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const job = jobs[next++];
      const where = `${job.id} ${job.width} ${job.theme}`;
      const context = await browser.newContext({ viewport: { width: job.width, height: job.width > 800 ? 900 : 844 }, reducedMotion: "reduce", colorScheme: job.theme });
      const page = await context.newPage();
      try {
        const globals = `theme:${job.theme}${palette ? `;palette:${palette}` : ""}`;
        await page.goto(`${base}/iframe.html?id=${job.story}&viewMode=story&globals=${globals}`, { timeout: 30_000 });
        await page.waitForFunction(() => document.querySelector("#storybook-root")?.firstElementChild, null, { timeout: 25_000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1200);
        const runs = await page.evaluate(collect);
        await page.addStyleTag({ content: HIDE });
        await page.waitForTimeout(100);
        const shot = await page.screenshot({ fullPage: true, animations: "disabled", timeout: 20_000 });
        const image = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
        assert.ok(runs.texts.length, "no text found");
        results.push(...judge(image, runs).map((f) => ({ ...f, hero: job.id, where })));
      } catch (error) {
        results.push({ kind: "error", hero: job.id, where, label: "page", note: error.message.split("\n")[0] });
      }
      await context.close().catch(() => undefined);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  await browser.close();

  const excused = (f) => EXCEPTIONS.some((e) => e.kind === f.kind && e.hero === f.hero && f.label.includes(e.label));
  const open = results.filter((f) => !excused(f));
  for (const f of open.sort((a, b) => a.where.localeCompare(b.where))) console.log(`✗ ${f.where}  ${f.kind}  "${f.label}"  ${f.note}`);
  console.log(`${open.length ? "✗" : "✓"} ${heroes.length} heroes, ${jobs.length} views: ${open.length} findings, ${results.length - open.length} excepted`);
  process.exit(open.length ? 1 : 0);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
