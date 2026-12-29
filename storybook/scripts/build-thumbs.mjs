#!/usr/bin/env node
/**
 * Gallery thumbnails: every example in stories/examples/catalog.ts, in a 1200 × 750
 * window, light and dark → public/thumbs/<id>-<theme>.webp (640 × 400). A section
 * shorter than the window (header, logo strip) is centred on its own background
 * instead of hanging from the top of an empty picture.
 *
 * Every component of the library too, its first story (or the one named in poses.ts) in a 640 × 400 window →
 * public/thumbs/c/<story id>-<theme>.webp (480 × 300), for "Bütün Bileşenler" and search. The
 * picture is cut around what is drawn: a lone button fills its card instead of being a dot in it.
 * The cut goes to public/thumbs/c/cuts.json, so the live preview of a card lies exactly on its picture.
 *
 * The picks of the welcome page (catalog.ts → COVER_PICKS), 1440 × 900 →
 * public/thumbs/l/<id>-<theme>.webp, so the picture lines up with the live desktop preview;
 * and on a phone, 390 × 828 → public/thumbs/p/<id>-<theme>.webp (the screen of `ui/device-frame`).
 *
 * Run it after adding an example or changing how one looks. A running Storybook
 * (dev or a served build) is required:
 *   node scripts/build-thumbs.mjs [http://localhost:6006] [idPrefix]
 *   (component prefixes start with `c/`: `c/date`; `c/` alone is all of them)
 *
 * Reduced motion is on, so entrance animations are finished and two runs of the
 * same screen give the same picture. Files of removed examples are deleted.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { COVER_PICKS, EXAMPLES } from "../stories/examples/catalog.ts";
import { posed, spreadWell } from "../stories/examples/poses.ts";

const base = (process.argv[2] ?? "http://localhost:6006").replace(/\/$/, "");
const prefix = process.argv[3] ?? "";
const out = new URL("../public/thumbs/", import.meta.url).pathname.replaceAll("%20", " ");
for (const dir of ["c", "l", "p"]) mkdirSync(`${out}${dir}`, { recursive: true });

const { entries } = await (await fetch(`${base}/index.json`)).json();
const first = new Map();
for (const e of Object.values(entries))
  if (e.type === "story" && /^(Bileşenler|Grafikler|Bloklar)\//.test(e.title) && !first.has(e.title)) first.set(e.title, { id: `c/${e.id.replace(/--.*$/, "")}`, storyId: posed(e.id, (id) => id in entries), kind: "component" });
// The welcome page shows its picks at desktop size (`l/hero` etc. redraws only those).
const large = COVER_PICKS.map((id) => ({ ...EXAMPLES.find((e) => e.id === id), id: `l/${id}`, kind: "cover" }));
const phones = COVER_PICKS.map((id) => ({ ...EXAMPLES.find((e) => e.id === id), id: `p/${id}`, kind: "phone" }));
const all = [...EXAMPLES, ...large, ...phones, ...first.values()];

/** The 8:5 cut around what is drawn, never narrower than 240 px, inside the 640 × 400 window. */
function cut([left, top, right, bottom]) {
  const width = Math.min(640, Math.max(240, right - left + 64, (bottom - top + 64) * 1.6));
  const height = width / 1.6;
  const inside = (start, size, max) => Math.max(0, Math.min(max - size, start));
  return { x: inside((left + right - width) / 2, width, 640), y: inside((top + bottom - height) / 2, height, 400), width, height };
}

const jobs = all.filter((e) => e.id.startsWith(prefix)).flatMap((e) => ["light", "dark"].map((theme) => ({ ...e, theme })));
const failed = [];
const cutsFile = `${out}c/cuts.json`;
const cuts = existsSync(cutsFile) ? JSON.parse(readFileSync(cutsFile, "utf8")) : {};
const browser = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});

async function worker() {
  const context = await browser.newContext({ viewport: { width: 1200, height: 750 }, reducedMotion: "reduce" });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const phone = await browser.newContext({ viewport: { width: 390, height: 828 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const zoomed = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const component = job.kind === "component";
    const page = await (component ? zoomed : job.kind === "cover" ? desktop : job.kind === "phone" ? phone : context).newPage();
    try {
      await page.goto(`${base}/iframe.html?id=${job.storyId}&viewMode=story&globals=theme:${job.theme}`, { timeout: 45_000 });
      await page.waitForFunction(
        () => document.body.classList.contains("sb-show-main") && document.querySelector("#storybook-root")?.childElementCount,
        undefined,
        { timeout: 45_000 },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => undefined);
      await page.waitForTimeout(900);
      if (component) await page.evaluate(`(${spreadWell})()`);
      // A test that ran in the story leaves its focus ring behind.
      await page.evaluate(() => (document.activeElement?.blur?.(), window.scrollTo(0, 0)));
      const { height, background, box } = await page.evaluate(() => {
        const root = document.querySelector("#storybook-root");
        const bottoms = [...root.querySelectorAll("*")].filter((el) => el.childElementCount === 0 || el.matches("section, article, a, button")).map((el) => el.getBoundingClientRect()).filter((r) => r.height > 4 && r.width > 4).map((r) => r.bottom);
        // A loader's dot has no text and is no picture, only a small painted box.
        const dot = (el) => !el.childElementCount && el.offsetWidth <= 48 && el.offsetHeight <= 48 && !/, 0\)$|^transparent$/.test(getComputedStyle(el).backgroundColor);
        // What is drawn: text, pictures and controls; the well around them is not the component.
        const drawn = [...document.body.querySelectorAll("*")]
          .filter((el) => el.matches("svg, img, canvas, input, button, a, textarea") || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || dot(el))
          .filter((el) => !el.closest(".sr-only") && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 2 && r.height > 2 && r.top < innerHeight && r.left < innerWidth && r.bottom > 0 && r.right > 0);
        const box = drawn.length ? [Math.max(0, Math.min(...drawn.map((r) => r.left))), Math.max(0, Math.min(...drawn.map((r) => r.top))), Math.min(innerWidth, Math.max(...drawn.map((r) => r.right))), Math.min(innerHeight, Math.max(...drawn.map((r) => r.bottom)))] : null;
        // Any CSS colour format → rgb, by painting one pixel.
        const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
        for (const el of [document.documentElement, document.body]) {
          ctx.fillStyle = getComputedStyle(el).backgroundColor;
          ctx.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return { height: Math.ceil(Math.max(...bottoms)) + 32, background: { r, g, b }, box };
      });
      const clip = component && box ? cut(box) : undefined;
      if (clip && job.theme === "light") cuts[job.id.slice(2)] = { story: job.storyId, x: Math.round(clip.x), y: Math.round(clip.y), w: Math.round(clip.width) };
      let shot = await page.screenshot(clip ? { clip } : {});
      if (job.kind === "section" && height < 640) {
        const space = 750 - height;
        const top = Math.floor(space / 2);
        shot = await sharp(await sharp(shot).extract({ left: 0, top: 0, width: 1200, height }).toBuffer()).extend({ top, bottom: space - top, background }).toBuffer();
      }
      await sharp(shot).resize(component ? 480 : { cover: 1440, phone: 600 }[job.kind] ?? 640).webp({ quality: component ? 70 : job.kind === "cover" || job.kind === "phone" ? 72 : 78, effort: 5 }).toFile(`${out}${job.id}-${job.theme}.webp`);
    } catch (error) {
      failed.push(`${job.id} (${job.theme}): ${String(error).split("\n")[0]}`);
    }
    await page.close();
  }
  await context.close();
  await zoomed.close();
  await desktop.close();
  await phone.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();

const components = new Set([...first.values()].map((e) => e.id.slice(2)));
writeFileSync(cutsFile, `${JSON.stringify(Object.fromEntries(Object.entries(cuts).filter(([id]) => components.has(id)).sort()))}\n`);

const known = new Set(all.flatMap((e) => [`${e.id}-light.webp`, `${e.id}-dark.webp`]));
for (const file of readdirSync(out, { recursive: true })) if (file.endsWith(".webp") && !known.has(file)) rmSync(out + file);

const files = readdirSync(out, { recursive: true }).filter((f) => f.endsWith(".webp"));
const total = files.reduce((sum, f) => sum + statSync(out + f).size, 0);
for (const line of failed) console.error(`✗ ${line}`);
console.log(`${failed.length ? "✗" : "✓"} thumbnails: ${files.length} files, ${(total / 1024 / 1024).toFixed(1)} MB`);
process.exit(failed.length ? 1 : 0);
