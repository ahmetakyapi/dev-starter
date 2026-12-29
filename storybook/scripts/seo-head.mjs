#!/usr/bin/env node
/**
 * Derleme sonrası: `storybook-static/index.html` başlığı. Storybook kabuğun
 * başlığını "<paket adı> - Storybook" diye basar; paylaşım önizlemesinde ve
 * sekmede "Dev Starter - Görsel Katalog" görünsün. Gezinince Storybook
 * başlığı hikayeye göre kendisi günceller (sorun değil, ilk yük bu).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { addressMap } from "../stories/examples/addresses.ts";

const file = new URL("../storybook-static/index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const next = html.replace(/<title>[^<]*<\/title>/, "<title>Dev Starter - Görsel Katalog</title>");
if (next === html && !html.includes("Dev Starter - Görsel Katalog")) {
  console.error("✗ storybook-static/index.html içinde <title> bulunamadı");
  process.exit(1);
}

/* Okunur adresler (.storybook/pretty-url.js): <head>'in EN BAŞINA, Storybook'un betiklerinden
   önce. `<base href="/">`: /portal/customers gibi iç adreste ./sb-manager/… göreli dosyaları
   kökten yüklensin. Açılış haritası: her grubun açılış kimliği (belge varsa belge, yoksa ilk hikaye). */
const entries = JSON.parse(readFileSync(new URL("../storybook-static/index.json", import.meta.url), "utf8")).entries;
const landing = {};
for (const [id, entry] of Object.entries(entries)) {
  const group = id.split("--")[0];
  if (!(group in landing) || (entry.type === "docs" && !landing[group].endsWith("--docs"))) landing[group] = id;
}
const pretty = readFileSync(new URL("../.storybook/pretty-url.js", import.meta.url), "utf8");
const headStart = `<base href="/" />\n<script>window.__SB_LANDING__=${JSON.stringify(landing)};\nwindow.__DS_EXAMPLES__=${JSON.stringify(addressMap())};\n${pretty}</script>\n`;
const withUrls = next.includes("window.__SB_LANDING__") ? next : next.replace(/<head>/i, (h) => `${h}\n${headStart}`);
if (!withUrls.includes("window.__SB_LANDING__")) {
  console.error("✗ storybook-static/index.html içinde <head> bulunamadı (okunur adresler gömülemedi)");
  process.exit(1);
}
const outline = readFileSync(new URL("../.storybook/first-paint.html", import.meta.url), "utf8");
const painted = withUrls.includes('class="ds-fp"') ? withUrls : withUrls.replace('<div id="root"></div>', () => `<div id="root">${outline}</div>`);
if (!painted.includes('class="ds-fp"')) {
  console.error('✗ storybook-static/index.html: <div id="root"></div> not found (first paint outline missing)');
  process.exit(1);
}
/* One loading screen for the shell and the frame inside it: the same outline, drawn over the frame's
   place until the frame has its own. Without it the shell's spinner showed in between. */
const look = readFileSync(new URL("../.storybook/preview-head.html", import.meta.url), "utf8").match(/<style data-ds-loader>[\s\S]*?<\/style>/)?.[0];
const loader = readFileSync(new URL("../.storybook/preview-body.html", import.meta.url), "utf8").split("<!--ds-loader-end-->");
if (!look || loader.length !== 2) {
  console.error("✗ .storybook/preview-head.html or preview-body.html: loading screen markers not found");
  process.exit(1);
}
const handOver = `<script>(function(){var l=document.getElementById("ds-loader"),end=Date.now()+20000;(function wait(){var ready=false;try{var f=document.getElementById("storybook-preview-iframe");ready=!!f&&!!f.contentDocument.getElementById("ds-loader")}catch(e){ready=true}if(ready||Date.now()>end){setTimeout(function(){l.remove()},120)}else setTimeout(wait,60)})()})()</script>`;
const covered = painted.includes("data-ds-loader") ? painted : painted.replace("</head>", () => `${look}</head>`).replace(/<body([^>]*)>/, (tag) => `${tag}${loader[0]}${handOver}`);
writeFileSync(file, covered);
console.log("✓ başlık: Dev Starter - Görsel Katalog");
console.log(`✓ okunur adresler: ${Object.keys(landing).length} grup`);

/* The catalog's own stylesheet (440 KB) kept the example frame blank until it arrived. The head keeps
   it without blocking; a copy after the loading screen (preview-body.html) blocks only what follows,
   so scripts still wait for it. The head's link stays, because the chunks' styles are ordered after it. */
const frame = new URL("../storybook-static/iframe.html", import.meta.url);
const page = readFileSync(frame, "utf8");
const sheets = [...page.slice(0, page.indexOf("</head>")).matchAll(/<link rel="stylesheet"[^>]* href="(\.\/assets\/[^"]+\.css)">/g)];
if (!sheets.length || !page.includes("<!--ds-css-->")) {
  console.error("✗ storybook-static/iframe.html: stylesheet link or <!--ds-css--> not found (loading screen would come late)");
  process.exit(1);
}
let framed = page;
for (const [link, href] of sheets) framed = framed.replace(link, `<link rel="stylesheet" crossorigin href="${href}" media="print" onload="this.media='all'">`);
framed = framed.replace("<!--ds-css-->", sheets.map(([, href]) => `<link rel="stylesheet" crossorigin href="${href}" data-early>`).join(""));
framed = framed.replace("</body>", `<script>addEventListener("load",function(){requestAnimationFrame(function(){document.querySelectorAll("link[data-early]").forEach(function(l){if(!document.querySelector('head link[href="'+l.getAttribute("href")+'"][media="print"]'))l.remove()})})})</script></body>`);
writeFileSync(frame, framed);
console.log("✓ loading screen paints before the stylesheet");
