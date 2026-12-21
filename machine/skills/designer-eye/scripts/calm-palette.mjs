#!/usr/bin/env node
/**
 * calm-palette: tek marka renginden iki temalı, ölçülmüş palet bloğu.
 *
 *   node calm-palette.mjs --marka "#0f766e" --ad kiyi [--notr saf|ilik|serin] [--sakin]
 *   node calm-palette.mjs --self-test
 *
 * Çıktı (stdout) şablondaki `signature` bloklarıyla AYNI token adları; rapor
 * stderr'de. Marka rengi beyaz metinle AA tutuyorsa dolguda AYNEN kalır.
 * Eşlik renkleri (`--chart-1…6`) tek açıklık ve tek doygunlukta: hiçbiri
 * ötekinden yüksek konuşmaz. Bunun bedeli: açıklık farkı olmadığından renk
 * körlüğünde ayrışmayabilirler; seri yanında ad ya da çizgi biçimi şart.
 * Bir oran tutmazsa çıkış kodu 1.
 */
const AA = 4.5;
/** Yuvarlama payı: hedef oran, sınırın hemen üstü. */
const TARGET = 4.65;
const GRAPHIC = 3;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) throw new Error(`renk #rrggbb olmalı: ${hex}`);
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
}
const rgbToHex = (rgb) => `#${rgb.map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, "0")).join("")}`;

function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
function oklchToLinear(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
/** Gamut dışına taşan renk açıklığı ve tonu koruyarak doygunluğunu düşürür. */
function oklch(L, C, H) {
  const fits = (c) => oklchToLinear(L, c, H).every((v) => v >= -0.0005 && v <= 1.0005);
  let c = C;
  if (!fits(c)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    c = lo;
  }
  return rgbToHex(oklchToLinear(L, c, H).map((v) => toGamma(clamp01(v))));
}
const luminance = (hex) => hexToRgb(hex).map(toLinear).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const mix = (top, base, alpha) => rgbToHex(hexToRgb(top).map((v, i) => v * alpha + hexToRgb(base)[i] * (1 - alpha)));
const alpha = (hex, a) => `rgb(${hexToRgb(hex).map((v) => Math.round(v * 255)).join(" ")} / ${a})`;

/** `from`dan `step` yönünde ilerleyip bütün zeminlerde hedefi tutan ilk renk. */
function reach(from, step, C, H, grounds, target = TARGET) {
  for (let L = from; L >= 0 && L <= 1; L += step) {
    const hex = oklch(L, C, H);
    if (grounds.every((g) => contrast(hex, g) >= target)) return { hex, L };
  }
  throw new Error("hedef orana ulaşılamadı");
}

const CALM_CHROMA = 0.1;
const NEUTRAL = { saf: () => [0, 0], ilik: () => [0.004, 75], serin: (H) => [0.005, H] };
const COMPANIONS = 6;

export function buildPalette({ marka, notr = "saf", sakin = false }) {
  const brand = hexToOklch(marka);
  const H = brand.H;
  const C = sakin ? Math.min(brand.C, CALM_CHROMA) : brand.C;
  const neutral = NEUTRAL[notr];
  if (!neutral) throw new Error(`--notr saf|ilik|serin olmalı: ${notr}`);
  const [nc, nh] = neutral(H);
  const hues = Array.from({ length: COMPANIONS }, (_, i) => (H + (360 / COMPANIONS) * i) % 360);

  const page = nc ? oklch(0.99, nc, nh) : "#ffffff";
  const well = mix("#000000", page, 0.03);
  const base = marka.startsWith("#") ? marka.toLowerCase() : `#${marka.toLowerCase()}`;
  const keeps = !sakin && contrast(base, "#ffffff") >= AA;
  const primary = keeps ? { hex: base, L: brand.L } : reach(brand.L, -0.005, C, H, ["#ffffff"]);
  const wash = mix(primary.hex, page, 0.1);
  const ctaEnd = oklch(Math.max(0.24, primary.L - 0.14), C, H);
  const light = {
    "--page-bg": page,
    "--surface": "rgb(0 0 0 / 0.03)",
    "--surface-raised": "rgb(0 0 0 / 0.06)",
    "--surface-sunken": "rgb(0 0 0 / 0.045)",
    "--text-strong": oklch(0.17, nc * 2, nh),
    "--text-body": oklch(0.44, nc * 2, nh),
    "--text-soft": oklch(0.44, nc * 2, nh),
    "--text-muted": reach(0.56, -0.005, nc * 2, nh, [page, well]).hex,
    "--line": "rgb(0 0 0 / 0.08)",
    "--line-soft": "rgb(0 0 0 / 0.05)",
    "--line-strong": "rgb(0 0 0 / 0.14)",
    "--primary": primary.hex,
    "--primary-hover": oklch(Math.max(0.2, primary.L - 0.08), C, H),
    "--primary-soft": oklch(Math.min(0.72, primary.L + 0.12), C, H),
    "--primary-wash": alpha(primary.hex, 0.1),
    "--primary-ink": reach(primary.L, -0.005, C, H, [page, wash, mix(primary.hex, well, 0.1)]).hex,
    "--on-primary": "#ffffff",
    "--display-gradient": `linear-gradient(112deg, ${oklch(0.25, C * 0.6, H)} 0%, ${oklch(0.36, C * 0.9, H)} 44%, ${oklch(0.46, C, H)} 100%)`,
    "--display-gradient-tight": `linear-gradient(100deg, ${oklch(0.26, C * 0.6, H)} 0%, ${oklch(0.44, C, H)} 100%)`,
    "--brand-gradient": `linear-gradient(150deg, ${oklch(0.78, C * 0.8, H)} 0%, ${oklch(0.6, C, H)} 48%, ${oklch(0.36, C, H)} 100%)`,
    "--cta-gradient": `linear-gradient(150deg, ${primary.hex} 0%, ${ctaEnd} 100%)`,
  };
  hues.forEach((h, i) => (light[`--chart-${i + 1}`] = oklch(0.63, CALM_CHROMA, h)));

  const dPage = oklch(0.155, nc, nh);
  const dWell = mix("#ffffff", dPage, 0.035);
  const dc = Math.min(C, 0.13);
  const dPrimary = reach(0.76, 0.005, dc, H, [dPage, dWell]).hex;
  const dWash = mix(dPrimary, dPage, 0.14);
  const dark = {
    "--page-bg": dPage,
    "--surface": "rgb(255 255 255 / 0.035)",
    "--surface-raised": "rgb(255 255 255 / 0.07)",
    "--surface-sunken": "rgb(0 0 0 / 0.3)",
    "--text-strong": oklch(0.97, nc, nh),
    "--text-body": oklch(0.72, nc * 2, nh),
    "--text-soft": oklch(0.72, nc * 2, nh),
    "--text-muted": reach(0.6, 0.005, nc * 2, nh, [dPage, dWell]).hex,
    "--line": "rgb(255 255 255 / 0.08)",
    "--line-soft": "rgb(255 255 255 / 0.05)",
    "--line-strong": "rgb(255 255 255 / 0.15)",
    "--primary": dPrimary,
    "--primary-hover": oklch(0.85, dc * 0.8, H),
    "--primary-soft": oklch(0.82, dc * 0.9, H),
    "--primary-wash": alpha(dPrimary, 0.14),
    "--primary-ink": reach(0.76, 0.005, dc, H, [dPage, dWash, mix(dPrimary, dWell, 0.14)]).hex,
    "--on-primary": oklch(0.18, Math.min(C, 0.04), H),
    "--display-gradient": `linear-gradient(112deg, ${oklch(0.97, dc * 0.1, H)} 0%, ${oklch(0.89, dc * 0.5, H)} 44%, ${oklch(0.79, dc, H)} 100%)`,
    "--display-gradient-tight": `linear-gradient(100deg, ${oklch(0.96, dc * 0.1, H)} 0%, ${oklch(0.8, dc, H)} 100%)`,
  };
  hues.forEach((h, i) => (dark[`--chart-${i + 1}`] = oklch(0.75, CALM_CHROMA, h)));

  const checks = [];
  const check = (ad, a, b, min = AA) => checks.push({ ad, oran: contrast(a, b), min });
  for (const [tema, p, w, ws] of [
    ["açık", light, well, wash],
    ["koyu", dark, dWell, dWash],
  ]) {
    check(`${tema} · on-primary / primary`, p["--on-primary"], p["--primary"]);
    check(`${tema} · on-primary / primary-hover`, p["--on-primary"], p["--primary-hover"]);
    check(`${tema} · primary-ink / wash`, p["--primary-ink"], ws);
    check(`${tema} · primary-ink / sayfa`, p["--primary-ink"], p["--page-bg"]);
    check(`${tema} · body / sayfa`, p["--text-body"], p["--page-bg"]);
    check(`${tema} · muted / sayfa`, p["--text-muted"], p["--page-bg"]);
    check(`${tema} · muted / kart`, p["--text-muted"], w);
    for (let i = 1; i <= COMPANIONS; i += 1) check(`${tema} · chart-${i} / sayfa`, p[`--chart-${i}`], p["--page-bg"], GRAPHIC);
  }
  check("cta ilk durak / beyaz", primary.hex, "#ffffff");
  check("cta son durak / beyaz", ctaEnd, "#ffffff");
  return { light, dark, checks, keeps, ok: checks.every((c) => c.oran >= c.min) };
}

function toCss(ad, { light, dark }) {
  const body = (vars) => Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n");
  return `/* Palet: ${ad} (calm-palette.mjs) */\n:root,\n:root[data-palette="${ad}"] {\n${body(light)}\n}\n\n:root[data-theme="dark"],\n:root[data-theme="dark"][data-palette="${ad}"] {\n${body(dark)}\n}\n`;
}

function selfTest() {
  let fail = 0;
  let n = 0;
  const expect = (ad, ok) => {
    n += 1;
    if (!ok) {
      fail += 1;
      console.error(`✗ ${ad}`);
    }
  };
  for (let h = 0; h < 360; h += 15)
    for (const L of [0.35, 0.55, 0.75, 0.92])
      for (const notr of Object.keys(NEUTRAL))
        for (const sakin of [false, true]) {
          const marka = oklch(L, 0.17, h);
          const p = buildPalette({ marka, notr, sakin });
          const bad = p.checks.filter((c) => c.oran < c.min).map((c) => `${c.ad} ${c.oran.toFixed(2)}`);
          expect(`${marka} ${notr}${sakin ? " sakin" : ""}: ${bad.join(", ")}`, p.ok);
        }
  expect("koyu marka rengi dolguda aynen kalır", buildPalette({ marka: "#0f766e" }).light["--primary"] === "#0f766e");
  expect("açık marka rengi koyulaşır", buildPalette({ marka: "#facc15" }).light["--primary"] !== "#facc15");
  expect("gri marka çalışır", buildPalette({ marka: "#444444" }).ok);
  expect("siyah ve beyaz oranı 21", Math.abs(contrast("#000000", "#ffffff") - 21) < 0.01);
  expect("gidiş dönüş", ["#0d74c4", "#c01a3d", "#777777"].every((x) => { const o = hexToOklch(x); return oklch(o.L, o.C, o.H) === x; }));
  let threw = false;
  try { buildPalette({ marka: "mavi" }); } catch { threw = true; }
  expect("bozuk renk hata verir", threw);
  console.log(`${n - fail}/${n} geçti`);
  return fail === 0;
}

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i === -1 ? undefined : args[i + 1]; };
if (args.includes("--self-test")) process.exit(selfTest() ? 0 : 1);
else if (!flag("--marka")) {
  console.error('kullanım: calm-palette.mjs --marka "#rrggbb" --ad <ad> [--notr saf|ilik|serin] [--sakin] | --self-test');
  process.exit(2);
} else {
  try {
    const ad = flag("--ad") ?? "marka";
    if (!/^[a-z][a-z0-9-]*$/.test(ad)) throw new Error(`--ad küçük harf, rakam ve tire olmalı: ${ad}`);
    const p = buildPalette({ marka: flag("--marka"), notr: flag("--notr"), sakin: args.includes("--sakin") });
    process.stdout.write(toCss(ad, p));
    for (const c of p.checks) console.error(`${c.oran >= c.min ? "✓" : "✗"} ${c.oran.toFixed(2).padStart(5)}  (≥ ${c.min})  ${c.ad}`);
    if (!p.keeps) console.error(`! Marka rengi beyaz metin taşımıyor ya da --sakin istendi: dolguda ${p.light["--primary"]}. Asıl renk logoda ve karoda kalsın.`);
    process.exitCode = p.ok ? 0 : 1;
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 2;
  }
}
