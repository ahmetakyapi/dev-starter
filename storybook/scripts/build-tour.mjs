#!/usr/bin/env node
/**
 * The moving picture of the README: the real welcome page, recorded while a pointer changes the
 * palette and the theme and steps through the live examples → .github/readme/tour.webp (960 × 600)
 * and its still, tour-still.webp, for readers who asked for less motion.
 *
 * It plays twice and stops: nothing in the README keeps moving next to the text (WCAG 2.2.2).
 *
 *   node scripts/build-tour.mjs [http://localhost:6006]
 *
 * token-ok-file: the pointer drawn over the recording is not part of the product.
 */
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const base = (process.argv[2] ?? "http://localhost:6006").replace(/\/$/, "");
const out = (name) => fileURLToPath(new URL(`../../.github/readme/${name}`, import.meta.url));
const SIZE = { width: 1280, height: 800 };
const MIN_FRAME_MS = 60;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: SIZE });
await page.goto(`${base}/iframe.html?id=cover--overview&viewMode=story&globals=theme:light;palette:signature`, { waitUntil: "networkidle" });
// The picture on the stage leaves when the live example is drawn behind it.
const drawn = () => page.waitForFunction(() => !document.querySelector(".cv-stage [aria-hidden].bg-page"), undefined, { timeout: 30_000 });
await page.waitForTimeout(1500);
await drawn();
await page.addStyleTag({
  content: `#tour-pointer { position: fixed; left: 0; top: 0; z-index: 2147483647; width: 26px; height: 26px; pointer-events: none; transition: transform .55s cubic-bezier(.22,1,.36,1); transform: translate(900px, 620px) }
  #tour-pointer svg { transition: scale .12s; transform-origin: 20% 10% } #tour-pointer.down svg { scale: .8 }`,
});
await page.evaluate(() => {
  const pointer = Object.assign(document.createElement("div"), { id: "tour-pointer" });
  pointer.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 11-7 1.200L8.500 21z" fill="#0a0a0a" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/></svg>';
  document.body.append(pointer);
});

const frames = [];
const cdp = await page.context().newCDPSession(page);
cdp.on("Page.screencastFrame", ({ data, sessionId, metadata }) => {
  frames.push({ at: metadata.timestamp * 1000, data });
  void cdp.send("Page.screencastFrameAck", { sessionId });
});
await cdp.send("Page.startScreencast", { format: "png", maxWidth: SIZE.width, maxHeight: SIZE.height });

const wait = (ms) => page.waitForTimeout(ms);
async function press(locator, hold = 1100) {
  const box = await locator.boundingBox();
  const [x, y] = [box.x + box.width * 0.55, box.y + box.height * 0.6];
  await page.evaluate(([px, py]) => (document.querySelector("#tour-pointer").style.transform = `translate(${px}px, ${py}px)`), [x, y]);
  await wait(600);
  await page.evaluate(() => document.querySelector("#tour-pointer").classList.add("down"));
  await page.mouse.click(x, y);
  await wait(130);
  await page.evaluate(() => document.querySelector("#tour-pointer").classList.remove("down"));
  await wait(hold);
}
async function scrollTo(top) {
  await page.evaluate(
    (to) =>
      new Promise((done) => {
        const [from, start] = [scrollY, performance.now()];
        const step = (now) => {
          const p = Math.min(1, (now - start) / 700);
          window.scrollTo({ top: from + (to - from) * (1 - (1 - p) ** 3), behavior: "instant" });
          p < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      }),
    top,
  );
  await wait(350);
}

const palette = page.getByRole("button", { name: /On Palet/ });
const theme = page.getByRole("button", { name: /İki Tema/ });
const example = (name) => page.getByRole("button", { name, exact: true });
await wait(700);
for (let i = 0; i < 3; i++) await press(palette, 850);
await press(theme, 1200);
await scrollTo(464);
for (const name of ["Trafik Raporu", "Üç Telefon"]) {
  await press(example(name), 800);
  await drawn();
  await wait(1100);
}
await press(page.getByRole("radio", { name: "Telefon" }).or(page.getByRole("tab", { name: "Telefon" })).or(page.getByRole("button", { name: "Telefon", exact: true })).first(), 1500);
await cdp.send("Page.stopScreencast");
await browser.close();

// Screencast frames come when something changes: keep each on screen until the next one.
const kept = [];
for (const f of frames) if (!kept.length || f.at - kept.at(-1).at >= MIN_FRAME_MS) kept.push(f);
const delay = kept.map((f, i) => Math.max(20, Math.round((kept[i + 1]?.at ?? f.at + 1600) - f.at)));
const pictures = await Promise.all(kept.map((f) => sharp(Buffer.from(f.data, "base64")).resize(960, 600, { fit: "cover" }).png().toBuffer()));
await sharp(pictures, { join: { animated: true } }).webp({ quality: 72, effort: 5, smartSubsample: true, loop: 2, delay }).toFile(out("tour.webp"));
await sharp(pictures.at(0)).webp({ quality: 88 }).toFile(out("tour-still.webp"));
console.log(`✓ tour.webp: ${kept.length} frames, ${(delay.reduce((a, b) => a + b) / 1000).toFixed(1)} s, ${Math.round(statSync(out("tour.webp")).size / 1024)} KB`);
