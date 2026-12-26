#!/usr/bin/env node
/**
 * Gallery thumbnails: every example in stories/examples/catalog.ts, in a 1200 × 750
 * window, light and dark → public/thumbs/<id>-<theme>.webp (640 × 400). A section
 * shorter than the window (header, logo strip) is centred on its own background
 * instead of hanging from the top of an empty picture.
 *
 * Every component of the library too, its first story in a 640 × 400 window →
 * public/thumbs/c/<story id>-<theme>.webp (480 × 300), for "Bütün Bileşenler" and search. The
 * picture is cut around what is drawn: a lone button fills its card instead of being a dot in it.
 *
 * The picks of the welcome page (catalog.ts → COVER_PICKS), 1440 × 900 →
 * public/thumbs/l/<id>-<theme>.webp, so the picture lines up with the live desktop preview.
 *
 * Run it after adding an example or changing how one looks. A running Storybook
 * (dev or a served build) is required:
 *   node scripts/build-thumbs.mjs [http://localhost:6006] [idPrefix]
 *   (component prefixes start with `c/`: `c/date`; `c/` alone is all of them)
 *
 * Reduced motion is on, so entrance animations are finished and two runs of the
 * same screen give the same picture. Files of removed examples are deleted.
 */
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";
import { COVER_PICKS, EXAMPLES } from "../stories/examples/catalog.ts";

const base = (process.argv[2] ?? "http://localhost:6006").replace(/\/$/, "");
const prefix = process.argv[3] ?? "";
const out = new URL("../public/thumbs/", import.meta.url).pathname.replaceAll("%20", " ");
for (const dir of ["c", "l"]) mkdirSync(`${out}${dir}`, { recursive: true });

const { entries } = await (await fetch(`${base}/index.json`)).json();
const first = new Map();
for (const e of Object.values(entries))
  if (e.type === "story" && /^(Bileşenler|Grafikler|Bloklar)\//.test(e.title) && !first.has(e.title)) first.set(e.title, { id: `c/${e.id.replace(/--.*$/, "")}`, storyId: e.id, kind: "component" });
// The welcome page shows its picks at desktop size (`l/hero` etc. redraws only those).
const large = COVER_PICKS.map((id) => ({ ...EXAMPLES.find((e) => e.id === id), id: `l/${id}`, kind: "cover" }));
const all = [...EXAMPLES, ...large, ...first.values()];

/** The 8:5 cut around what is drawn, never narrower than 300 px, inside the 640 × 400 window. */
function cut([left, top, right, bottom]) {
  const width = Math.min(640, Math.max(300, right - left + 64, (bottom - top + 64) * 1.6));
  const height = width / 1.6;
  const inside = (start, size, max) => Math.max(0, Math.min(max - size, start));
  return { x: inside((left + right - width) / 2, width, 640), y: inside((top + bottom - height) / 2, height, 400), width, height };
}

const jobs = all.filter((e) => e.id.startsWith(prefix)).flatMap((e) => ["light", "dark"].map((theme) => ({ ...e, theme })));
const failed = [];
const browser = await chromium.launch();

async function worker() {
  const context = await browser.newContext({ viewport: { width: 1200, height: 750 }, reducedMotion: "reduce" });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const zoomed = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const component = job.kind === "component";
    const page = await (component ? zoomed : job.kind === "cover" ? desktop : context).newPage();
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
      // A small component stands in a grey well: the page takes the well's colour, otherwise the
      // picture shows the well's edges as a band across the card.
      if (component)
        await page.evaluate(() => {
          const well = document.querySelector("#storybook-root .bg-surface.edge-lit");
          if (!well || well.getBoundingClientRect().width < innerWidth * 0.8) return;
          // The well's colour is see-through: it goes on the page once, over the page's own ground.
          const ground = getComputedStyle(well).backgroundColor;
          const under = getComputedStyle(document.body).backgroundColor;
          document.documentElement.style.background = `linear-gradient(${ground}, ${ground}), ${under}`;
          document.body.style.background = "transparent";
          Object.assign(well.style, { backgroundColor: "transparent", boxShadow: "none", backgroundImage: "none", borderColor: "transparent" });
        });
      // A test that ran in the story leaves its focus ring behind.
      await page.evaluate(() => (document.activeElement?.blur?.(), window.scrollTo(0, 0)));
      const { height, background, box } = await page.evaluate(() => {
        const root = document.querySelector("#storybook-root");
        const bottoms = [...root.querySelectorAll("*")].filter((el) => el.childElementCount === 0 || el.matches("section, article, a, button")).map((el) => el.getBoundingClientRect()).filter((r) => r.height > 4 && r.width > 4).map((r) => r.bottom);
        // What is drawn: text, pictures and controls; the well around them is not the component.
        const drawn = [...root.querySelectorAll("*")]
          .filter((el) => el.matches("svg, img, canvas, input, button, a, textarea") || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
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
      let shot = await page.screenshot(component && box ? { clip: cut(box) } : {});
      if (job.kind === "section" && height < 640) {
        const space = 750 - height;
        const top = Math.floor(space / 2);
        shot = await sharp(await sharp(shot).extract({ left: 0, top: 0, width: 1200, height }).toBuffer()).extend({ top, bottom: space - top, background }).toBuffer();
      }
      await sharp(shot).resize(component ? 480 : job.kind === "cover" ? 1440 : 640).webp({ quality: component ? 70 : job.kind === "cover" ? 72 : 78, effort: 5 }).toFile(`${out}${job.id}-${job.theme}.webp`);
    } catch (error) {
      failed.push(`${job.id} (${job.theme}): ${String(error).split("\n")[0]}`);
    }
    await page.close();
  }
  await context.close();
  await zoomed.close();
  await desktop.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();

const known = new Set(all.flatMap((e) => [`${e.id}-light.webp`, `${e.id}-dark.webp`]));
for (const file of readdirSync(out, { recursive: true })) if (file.endsWith(".webp") && !known.has(file)) rmSync(out + file);

const files = readdirSync(out, { recursive: true }).filter((f) => f.endsWith(".webp"));
const total = files.reduce((sum, f) => sum + statSync(out + f).size, 0);
for (const line of failed) console.error(`✗ ${line}`);
console.log(`${failed.length ? "✗" : "✓"} thumbnails: ${files.length} files, ${(total / 1024 / 1024).toFixed(1)} MB`);
process.exit(failed.length ? 1 : 0);
