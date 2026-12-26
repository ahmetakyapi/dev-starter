#!/usr/bin/env node
/**
 * The pictures people see before they open the catalogue, all made from the catalogue itself:
 *
 *   public/og.png                           1200 × 630   link preview (WhatsApp, X, LinkedIn, Slack)
 *   .github/readme/cover-{light,dark}.webp  1280 × 640   README cover, twice the density
 *   .github/readme/social.png               1280 × 640   GitHub → Settings → Social preview (uploaded by hand)
 *   .github/readme/components-{light,dark}.webp          the component board of the README
 *   public/apple-touch-icon.png             180 × 180
 *
 * Nothing is drawn by hand: the wall on the right is real examples in real palettes and both
 * themes, the board is the component thumbnails. Colours come from tokens.ts, counts from the
 * repo. Run it again after an example on the wall changes, on a running or served Storybook:
 *
 *   node scripts/build-og.mjs [http://localhost:6006]
 *
 * token-ok-file: a page of its own outside Storybook; token CSS is not loaded, the few neutral
 * greys are the light and dark values of the theme.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { palettes } from "../../packages/@ahmet/theme/tokens.ts";
import { collectFacts } from "../../scripts/lib/repo-facts.mjs";
import { EXAMPLES } from "../stories/examples/catalog.ts";

const base = (process.argv[2] ?? "http://localhost:6006").replace(/\/$/, "");
const file = (path) => fileURLToPath(new URL(path, import.meta.url));
const favicon = readFileSync(file("../public/favicon.svg"), "utf8");
const facts = collectFacts(file("../.."));
const counts = [[EXAMPLES.length, "örnek ekran"], [facts.components, "bileşen"], [facts.palettes, "palet"], [2, "tema"]];

/** The wall, column by column: example, palette, theme. Colour and tone alternate on purpose. */
const WALL = [
  [["screen-traffic", "signature", "light"], ["hero-atmosphere", "ember", "dark"], ["screen-sales", "jade", "light"], ["hero-statement", "rose", "light"]],
  [["screen-automations", "violet", "light"], ["hero-vista", "tangerine", "light"], ["landing-product", "signature", "light"], ["project-pusula", "jade", "dark"]],
  [["screen-analytics", "violet", "dark"], ["hero-band", "signature", "light"], ["hero-corner", "jade", "dark"], ["screen-calendar", "tangerine", "light"]],
  [["hero-live-data", "ruby", "light"], ["hero-devices", "iris", "light"], ["screen-energy-dashboard", "cobalt", "dark"], ["section-sky-columns", "signature", "light"]],
];

/** The board: parts that read at a glance, each in its own card. */
const BOARD = [
  "area-chart", "activity-rings", "color-picker", "date-calendar", "card-fan", "approval-card",
  "week-calendar", "sankey-chart", "kanban-board", "device-frame", "heatmap", "candlestick-chart",
  "showcase-strip", "stacked-bar-chart", "integration-card", "terminal", "folder-card", "gauge-chart",
  "treemap-chart", "wallpaper", "path-graph", "combo-chart", "option-cards", "stamp",
];

const INK = {
  light: { bg: "#ffffff", strong: "#0a0a0a", body: "#404040", soft: "#5c5c5c", line: "rgb(0 0 0 / .09)", well: "#f4f4f4", shadow: "0 18px 40px -18px rgb(0 0 0 / .38), 0 0 0 1px rgb(0 0 0 / .07)" },
  dark: { bg: "#0b0b0c", strong: "#f5f5f5", body: "#c4c4c4", soft: "#9a9a9a", line: "rgb(255 255 255 / .12)", well: "#171718", shadow: "0 18px 40px -18px rgb(0 0 0 / .9), 0 0 0 1px rgb(255 255 255 / .12)" },
};
// The order of the headline's colours on the welcome page.
const SPECTRUM = ["signature", "violet", "rose", "ruby", "tangerine", "jade", "cobalt"];

const browser = await chromium.launch();
const uri = (buffer, type) => `data:image/${type};base64,${buffer.toString("base64")}`;

async function shoot([id, palette, theme]) {
  const example = EXAMPLES.find((e) => e.id === id);
  if (!example) throw new Error(`No example named ${id} in stories/examples/catalog.ts`);
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, reducedMotion: "reduce" });
  await page.goto(`${base}/iframe.html?id=${example.storyId}&viewMode=story&globals=theme:${theme};palette:${palette}`);
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main") && document.querySelector("#storybook-root")?.childElementCount);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => undefined);
  await page.waitForTimeout(1200);
  const picture = await sharp(await page.screenshot()).resize(800).webp({ quality: 90 }).toBuffer();
  await page.close();
  return uri(picture, "webp");
}

const head = `<meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Schibsted+Grotesk:wght@600;700&display=swap" rel="stylesheet">`;

function cover({ theme, wall, width, height }) {
  const t = INK[theme];
  const spectrum = `linear-gradient(90deg, ${SPECTRUM.map((name) => palettes[name][theme].primary).join(", ")})`;
  return `<!doctype html><html lang="tr"><head>${head}<style>
  * { box-sizing: border-box; margin: 0 }
  body { width: ${width}px; height: ${height}px; overflow: hidden; position: relative; font-family: Inter, sans-serif; color: ${t.strong}; background: ${t.bg} }
  .wall { position: absolute; top: 50%; left: ${width * 0.46}px; display: flex; gap: 16px; transform-origin: 0 50%;
    transform: translateY(-50%) perspective(2200px) rotateY(-14deg) rotateX(5deg) rotateZ(7deg) }
  .wall div { display: grid; gap: 16px; align-content: start }
  .wall div:nth-child(1) { margin-top: 40px } .wall div:nth-child(2) { margin-top: -70px } .wall div:nth-child(3) { margin-top: 10px } .wall div:nth-child(4) { margin-top: -110px }
  .wall img { display: block; width: 272px; height: 170px; border-radius: 13px; box-shadow: ${t.shadow} }
  .copy { position: absolute; inset: 0 auto 0 0; width: ${width * 0.5}px; padding: 0 0 0 64px; display: flex; flex-direction: column; justify-content: center }
  .brand { display: flex; align-items: center; gap: 12px; font: 700 24px/1 "Schibsted Grotesk", sans-serif; letter-spacing: -.01em }
  .brand svg { width: 40px; height: 40px }
  h1 { margin-top: 34px; font: 600 78px/1.04 "Schibsted Grotesk", sans-serif; letter-spacing: -.05em; white-space: nowrap }
  .ten { background: ${spectrum}; -webkit-background-clip: text; background-clip: text; color: transparent; padding-right: .05em }
  .two { display: inline-flex; margin-top: .1em; border-radius: .2em; line-height: .98; overflow: hidden; box-shadow: 0 0 0 1px ${t.line} }
  .two span { padding: .13em .16em .12em; background: ${t.bg} } .two span + span { background: ${t.strong}; color: ${t.bg} }
  .and { color: ${t.soft} }
  p { margin-top: 28px; font: 400 22px/1.45 Inter, sans-serif; color: ${t.body}; max-width: 19.5em }
  ul { display: flex; gap: 26px; margin-top: 34px; padding: 0; list-style: none; font: 400 17px/1.2 Inter, sans-serif; color: ${t.soft} }
  li b { display: block; margin-bottom: 4px; font: 600 28px/1 "Schibsted Grotesk", sans-serif; letter-spacing: -.02em; color: ${t.strong} }
  </style></head><body>
  <div class="wall">${wall.map((column) => `<div>${column.map((src) => `<img src="${src}">`).join("")}</div>`).join("")}</div>
  <div class="copy">
    <div class="brand">${favicon}dev-starter</div>
    <h1>Tek Kimlik<br><span class="ten">On Palet</span> <span class="and">ve</span><br><span class="two"><span>İki</span><span>Tema</span></span></h1>
    <p>Next.js projeleri için kopyalanabilir bileşenler, hazır ekranlar ve şablonlar.</p>
    <ul>${counts.map(([n, label]) => `<li><b>${n}</b>${label}</li>`).join("")}</ul>
  </div></body></html>`;
}

function board(theme) {
  const t = INK[theme];
  const cards = BOARD.map((name) => `<img src="${uri(readFileSync(file(`../public/thumbs/c/${name}-${theme}.webp`)), "webp")}">`).join("");
  return `<!doctype html><html><head><style>
  * { box-sizing: border-box; margin: 0 } body { width: 1280px; background: ${t.bg} }
  main { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; padding: 12px; background: ${t.well}; border-radius: 24px }
  img { display: block; width: 100%; aspect-ratio: 8 / 5; object-fit: cover; border-radius: 12px; box-shadow: 0 0 0 1px ${t.line} }
  </style></head><body><main>${cards}</main></body></html>`;
}

async function draw(html, { width, height, scale = 1 }, target = "body") {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator(target).screenshot({ type: "png", omitBackground: true });
  await page.close();
  return sharp(png);
}

try {
  const wall = [];
  for (const column of WALL) wall.push(await Promise.all(column.map(shoot)));
  const readme = (name) => file(`../../.github/readme/${name}`);
  for (const theme of ["light", "dark"]) {
    await (await draw(cover({ theme, wall, width: 1280, height: 640 }), { width: 1280, height: 640, scale: 2 })).webp({ quality: 88 }).toFile(readme(`cover-${theme}.webp`));
    await (await draw(board(theme), { width: 1280, height: 600, scale: 2 }, "main")).webp({ quality: 86 }).toFile(readme(`components-${theme}.webp`));
  }
  await (await draw(cover({ theme: "light", wall, width: 1280, height: 640 }), { width: 1280, height: 640 })).png({ palette: true, quality: 92 }).toFile(readme("social.png"));
  await (await draw(cover({ theme: "light", wall, width: 1200, height: 630 }), { width: 1200, height: 630 })).png().toFile(file("../public/og.png"));
  // iOS home screen icon: the favicon, large.
  await (await draw(`<body style="margin:0;width:180px;height:180px">${favicon.replace("<svg ", '<svg width="180" height="180" ')}</body>`, { width: 180, height: 180 })).png().toFile(file("../public/apple-touch-icon.png"));
  console.log("✓ cover, component board, social preview, og.png, apple-touch-icon.png");
} finally {
  await browser.close();
}
