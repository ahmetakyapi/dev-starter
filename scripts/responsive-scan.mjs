#!/usr/bin/env node
// Duyarlilik taramasi. Calisan bir siteyi verilen genisliklerde acar, sayfayi
// bastan sona kaydirir (gorunume girince acilan bolumler tetiklensin) ve DOM'u
// olcer: yatay kaydirma, ekran disina tasan oge, kutusuna sigmayan metin, iki
// satira kirilan kisa etiket, cok kucuk yazi, kucuk dokunma hedefi, asil eylem
// rengi tutarsizligi, gri tonda kaybolan dolgulu buton (GRI-TON: renk silinince
// zemininden ayrilmiyor), izgarada tek kalan kart (DELIK) ve yan yana boyu farkli
// kartlar (BOY-FARKI). Ekran goruntusu istege bagli. Kod degistirmez.
//
// Kullanim:
//   node scripts/responsive-scan.mjs --url http://localhost:3000
//   node scripts/responsive-scan.mjs --url https://ornek.com --paths /,/en \
//        --widths 320,390,768,1440 --themes light,dark --shots .tmp-review/scan
//   node scripts/responsive-scan.mjs --url ... --json
//
// Bayraklar: --url (zorunlu) · --paths (/) · --widths (320,360,390,430,768,1024,
// 1280,1440,1920) · --themes (light; "dark" eklenirse prefers-color-scheme ve
// html[data-mode|data-theme|class] ayarlanir) · --shots <klasor> · --grayscale
// (--shots ile: her goruntunun gri tonlu esi de, "-gri.png"; hiyerarsi renksiz
// okunuyor mu gozle) · --json · --strict (bulgu varsa cikis kodu 1).
//
// Yanlis alarm notu: sabit ust cubuk ve henuz acilmamis bolum, OGE ekran
// goruntusunde "hata" gibi gorunur; bu betik bu yuzden olcumu goruntuden degil
// DOM'dan yapar (knowledge/mistakes.md #131).

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  return v && !v.startsWith("--") ? v : true;
};

const url = flag("url");
if (!url || url === true) {
  console.error("Kullanim: node scripts/responsive-scan.mjs --url <adres> [--paths /,/en] [--widths 390,1440] [--themes light,dark] [--shots klasor] [--grayscale] [--json] [--strict]");
  process.exit(2);
}
const paths = String(flag("paths", "/")).split(",");
const widths = String(flag("widths", "320,360,390,430,768,1024,1280,1440,1920")).split(",").map(Number);
const themes = String(flag("themes", "light")).split(",");
const shots = flag("shots", "");
const asJson = flag("json", false) === true;
const grayscale = flag("grayscale", false) === true;
const strict = flag("strict", false) === true;

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  try {
    // Genel kurulum (NODE_PATH) yalniz require ile cozulur.
    const { createRequire } = await import("node:module");
    ({ chromium } = createRequire(import.meta.url)("playwright"));
  } catch {
    chromium = null;
  }
}
if (!chromium) {
  console.error("playwright bulunamadi. Projede `npm i -D playwright` ya da storybook/ icinden calistir.");
  process.exit(2);
}

/* Sayfada kosar: tek gecisle butun olcumler. */
function measure() {
  const vw = document.documentElement.clientWidth;
  const out = [];
  const seen = new Set();
  const push = (key, kind, text) => {
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ kind, text });
  };
  const nameOf = (el) => (el.className && el.className.toString().split(" ")[0]) || el.tagName.toLowerCase();

  if (document.documentElement.scrollWidth > vw) push("page", "YATAY-KAYDIRMA", `sayfa ${document.documentElement.scrollWidth}px (ekran ${vw}px)`);

  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    const name = nameOf(el);
    const text = el.children.length === 0 ? el.textContent.trim() : "";

    let clipped = false;
    for (let n = el.parentElement; n; n = n.parentElement) {
      const o = getComputedStyle(n);
      if (o.overflowX !== "visible" || o.position === "fixed") {
        clipped = true;
        break;
      }
    }
    if (!clipped && cs.position !== "fixed" && (r.right > vw + 1 || r.left < -1)) push(`o${name}`, "EKRAN-DISI", `${name} sol=${Math.round(r.left)} sag=${Math.round(r.right)}`);

    if (text && el.scrollWidth > el.clientWidth + 1 && cs.overflow !== "visible" && cs.textOverflow !== "ellipsis") push(`t${name}`, "KESIK-METIN", `${name} "${text.slice(0, 30)}"`);

    const fs = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) || fs * 1.3;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const inControl = el.closest("button, [role=button], [role=tab], .pill, .chip, .badge, label");
    if (text && text.length < 28 && fs <= 16 && r.height > lh * 1.9 + pad && (inControl || /^(DT|TH|SMALL|B|EM)$/.test(el.tagName))) push(`w${name}${text}`, "KIRILAN-ETIKET", `${name} "${text}" ${Math.round(r.width)}x${Math.round(r.height)}`);

    if (text && fs < 10.5) push(`s${name}`, "KUCUK-YAZI", `${name} ${fs}px "${text.slice(0, 20)}"`);

    if (vw <= 480 && el.matches("a[href], button, [role=button], input, select") && !el.closest("p, li p") && (r.width < 32 || r.height < 32) && cs.display !== "inline") {
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24);
      push(`h${name}`, "KUCUK-HEDEF", `${name} ${Math.round(r.width)}x${Math.round(r.height)} "${label}"`);
    }
  }

  /* Asil eylem tutarliligi: dolgulu butonlarin zemin renkleri. Ikiden cok renk varsa bildir. */
  const fills = new Map();
  for (const el of document.querySelectorAll("a[class*=btn], button[class*=btn], a[class*=button], button[class*=button]")) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const bg = getComputedStyle(el).backgroundColor;
    if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") continue;
    const list = fills.get(bg) || [];
    list.push(el.textContent.trim().slice(0, 18));
    fills.set(bg, list);
  }
  /* Gri ton testi: dolgulu butonun zemini (duz renk ya da degradenin duraklarinin
     ortalamasi) ile arkasindaki ilk opak zemin arasinda parlaklik orani. 2:1 alti,
     renk silinince buton zemininden ayrilmiyor demek. Esik bilerek WCAG'in metin disi
     3:1'inden gevsek: koyu temada lacivert CTA siyah zeminde ~2,96 olcuyor ve gri
     tonda yine seciliyor (beyaz metni ve isigi var); 2 alti gercekten kayboluyor. */
  const rgbList = (str) => [...String(str).matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(/[ ,/]+/).filter(Boolean).map(Number));
  const lum = ([r, g, b]) => {
    const c = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const fillStops = (cs) => {
    const solid = rgbList(cs.backgroundColor).filter((c) => (c[3] ?? 1) > 0.9);
    return solid.length ? solid : rgbList(cs.backgroundImage).filter((c) => (c[3] ?? 1) > 0.9);
  };
  const fillLum = (cs) => {
    const stops = fillStops(cs);
    return stops.length ? stops.map(lum).reduce((a, b) => a + b, 0) / stops.length : null;
  };
  // Yalniz RENKLI dolgu olculur (kanal farki > 40): gri/ton farkli ikincil buton zaten renge yaslanmiyor.
  const chromatic = (cs) => fillStops(cs).some(([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) > 40);
  for (const el of document.querySelectorAll("a[href], button")) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.width > 480) continue;
    const ecs = getComputedStyle(el);
    if (!chromatic(ecs)) continue;
    const own = fillLum(ecs);
    let back = null;
    for (let n = el.parentElement; n && back === null; n = n.parentElement) back = fillLum(getComputedStyle(n));
    if (back === null) back = lum([255, 255, 255]);
    const ratio = (Math.max(own, back) + 0.05) / (Math.min(own, back) + 0.05);
    const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24);
    if (ratio < 2) push(`g${label}`, "GRI-TON", `"${label}" zeminine ${ratio.toFixed(2)}:1 (renk silinince ayrilmiyor; ton farki ya da cerceve)`);
  }

  // Izgara dengesi (2026-12-15, "cok cok bosluk" duzeltmesi): cok sutunlu izgarada
  // son satirda tek kalan dar oge (DELIK) ve ayni satirda boyu cok farkli iki kart
  // (BOY-FARKI: kisanin altinda zemin goruniyor). Ikisi de goz yerine olcumle.
  const isCard = (c) => {
    const st = getComputedStyle(c);
    return (st.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor)) || parseFloat(st.borderTopWidth) > 0;
  };
  for (const grid of document.querySelectorAll("body *")) {
    const gs = getComputedStyle(grid);
    if (gs.display !== "grid" && gs.display !== "inline-grid") continue;
    const cols = gs.gridTemplateColumns.split(" ").filter((t) => t && t !== "none").length;
    if (cols < 2) continue;
    const gr = grid.getBoundingClientRect();
    if (gr.width < 320 || !gr.height) continue;
    const kids = [...grid.children].filter((c) => getComputedStyle(c).position !== "absolute" && c.getBoundingClientRect().height > 0);
    if (kids.length < 2) continue;
    const rows = new Map();
    for (const c of kids) {
      const top = Math.round(c.getBoundingClientRect().top / 4);
      if (!rows.has(top)) rows.set(top, []);
      rows.get(top).push(c);
    }
    const ordered = [...rows.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    const gname = nameOf(grid);
    const last = ordered[ordered.length - 1];
    if (ordered.length > 1 && last.length === 1 && isCard(last[0]) && last[0].getBoundingClientRect().width < gr.width * 0.6) {
      push(`d${gname}${Math.round(gr.top)}`, "DELIK", `${gname}: ${cols} sutunlu izgarada son satirda tek kart (yanindaki sutun bos; sutun yay ya da sayiyi tamamla)`);
    }
    // 2026-12-17 (sahibinin kurali: "yan yana contentler esit hizada bitmeli"): oran degil
    // ALT CIZGI olculur. Sutun kart degilse (alt alta kartlar, kart + aciklama) son kartinin
    // alti sayilir; 8px'ten buyuk fark bulgu.
    const cardBottom = (c) => {
      if (isCard(c)) return c.getBoundingClientRect().bottom;
      let best = null;
      for (const d of c.querySelectorAll("*")) {
        const r = d.getBoundingClientRect();
        if (r.width < 100 || r.height < 40 || /absolute|fixed/.test(getComputedStyle(d).position)) continue;
        if (isCard(d) && (best === null || r.bottom > best)) best = r.bottom;
      }
      return best;
    };
    for (const row of ordered) {
      const bs = row.filter((c) => c.getBoundingClientRect().height > 80).map(cardBottom).filter((b) => b !== null);
      if (bs.length < 2) continue;
      const lo = Math.min(...bs), hi = Math.max(...bs);
      if (hi - lo > 8) push(`b${gname}${Math.round(row[0].getBoundingClientRect().top)}`, "BOY-FARKI", `${gname}: yan yana kartlarin alti ${Math.round(hi - lo)}px farkli (kisanin altinda bos zemin; satiri uzat: items-start kaldir, h-full / flex-1 ya da grid-rows-subgrid)`);
    }
  }

  if (fills.size > 2) push("fills", "BUTON-RENGI", [...fills].map(([bg, l]) => `${bg}: ${[...new Set(l)].slice(0, 3).join(" / ")}`).join(" | "));

  return out;
}

const browser = await chromium.launch();
const report = [];
let total = 0;

for (const path of paths) {
  for (const theme of themes) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme: theme === "dark" ? "dark" : "light", deviceScaleFactor: 1 });
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 120)));
      await page.goto(new URL(path, url).href, { waitUntil: "networkidle" });
      await page.evaluate((t) => {
        const html = document.documentElement;
        if ("mode" in html.dataset || t === "dark") html.dataset.mode = t;
        if ("theme" in html.dataset) html.dataset.theme = t;
        html.classList.toggle("dark", t === "dark");
      }, theme);
      await page.waitForTimeout(1200);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.mouse.wheel(0, 500);
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(400);
      const issues = await page.evaluate(measure);
      for (const e of errors) issues.push({ kind: "SAYFA-HATASI", text: e });
      if (shots && shots !== true) {
        const { mkdirSync } = await import("node:fs");
        mkdirSync(shots, { recursive: true });
        const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "ana";
        await page.screenshot({ path: `${shots}/${slug}-${width}-${theme}.png`, fullPage: true });
        if (grayscale) {
          await page.addStyleTag({ content: "html { filter: grayscale(1) !important; }" });
          await page.screenshot({ path: `${shots}/${slug}-${width}-${theme}-gri.png`, fullPage: true });
        }
      }
      total += issues.length;
      report.push({ path, theme, width, issues });
      await page.close();
    }
  }
}
await browser.close();

if (asJson) {
  console.log(JSON.stringify({ url, total, report }, null, 2));
} else {
  for (const r of report) {
    const head = `${r.path} · ${r.width}px · ${r.theme}`;
    if (!r.issues.length) console.log(`✅ ${head}`);
    else console.log(`⚠️  ${head}\n${r.issues.map((i) => `   ${i.kind.padEnd(15)} ${i.text}`).join("\n")}`);
  }
  console.log(total ? `\n${total} bulgu. Her biri gozle dogrulanir; kisa etiket ve kucuk hedef bulgulari yanlis alarm olabilir.` : "\nTemiz.");
}
process.exit(strict && total ? 1 : 0);
