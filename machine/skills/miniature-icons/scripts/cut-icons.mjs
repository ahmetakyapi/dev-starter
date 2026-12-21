#!/usr/bin/env node
// cut-icons.mjs — beyaz (ya da düz) zeminde üretilmiş ikonu saydam PNG'ye çevirir, kırpar, setin
// geri kalanıyla aynı tuvale ve aynı görsel ağırlığa oturtur, @1x/@2x çıktılarını yazar.
// Yalnız node yerleşikleri.
//
//   node cut-icons.mjs ham/*.png --cikti ikonlar/                 → ikonlar/<ad>.png (1024², ana kopya) + <ad>@1x.png + <ad>@2x.png
//   node cut-icons.mjs ham/zil.png --cikti ikonlar/ --taban 64    → @1x 64 px, @2x 128 px (varsayılan 96)
//   node cut-icons.mjs ham/*.png --cikti ikonlar/ --golgesiz      → modelin çizdiği temas gölgesini at (CSS zemin gölgesi kullanılacaksa)
//   node cut-icons.mjs ham/*.png --cikti ikonlar/ --delik         → nesnenin içindeki büyük düz zemin boşluklarını (kulp içi) da sil
//   node cut-icons.mjs ham/*.png --cikti ikonlar/ --onizleme      → <ad>.onizleme.png: beyaz, orta gri, koyu zeminde yan yana
//   ayarlar: --tolerans 14  --kenar 60  --golge-esik 70  --bosluk 0.1  --boyut 1024
//   node cut-icons.mjs --self-test
//
// Yöntem (kendi kararlarımız):
//  1. Zemin rengi dört köşedeki 6×6 yamaların kanal kanal ortancası.
//  2. Kenardan taşkın doldurma: zemine `tolerans` kadar yakın pikseller ve (gölge açıksa) zeminden
//     koyu, renksiz (kroma ≤ 10) ve en çok `golge-esik` kadar koyu pikseller zemindir.
//  3. Zemine komşu (2 px) nesne pikselleri kenar bandıdır: alfa, pikselin zeminden uzaklığının 3 px
//     içerideki saf nesne rengine oranıdır (içeride saf piksel yoksa tolerans→kenar rampası); renk
//     zeminden ayrıştırılır: c = (gözlenen − (1−a)·zemin) / a. Beyaz hale bu yüzden kalmaz.
//  4. Gölge pikselleri saydam siyah olur (alfa = koyuluk), böylece her zeminde gölge gibi durur.
//  5. Nesnenin (alfa ≥ 128) sınır kutusu tuvalin ortasına; ölçek = min(iç kutu / uzun kenar,
//     0,8 · iç kutu / √opak alan). Dolu kare blok iç kutunun %80'ine iner, seyrek lamba kutuyu doldurur:
//     ikisi yan yana aynı büyüklükte görünür.
//  6. Küçültme alan ortalamasıyla, büyütme çift doğrusal; ikisi de önçarpılmış renkte.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { tmpdir } from "node:os";
import { decodePng, encodePng } from "./png.mjs";

const OPTIK = 0.8;

function parse(argv) {
  const o = { files: [], cikti: ".", taban: 96, boyut: 1024, bosluk: 0.1, tolerans: 14, kenar: 60, golgeEsik: 70, golgesiz: false, delik: false, onizleme: false, selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = () => argv[++i];
    if (a === "--cikti") o.cikti = v();
    else if (a === "--taban") o.taban = Number(v());
    else if (a === "--boyut") o.boyut = Number(v());
    else if (a === "--bosluk") o.bosluk = Number(v());
    else if (a === "--tolerans") o.tolerans = Number(v());
    else if (a === "--kenar") o.kenar = Number(v());
    else if (a === "--golge-esik") o.golgeEsik = Number(v());
    else if (a === "--golgesiz") o.golgesiz = true;
    else if (a === "--delik") o.delik = true;
    else if (a === "--onizleme") o.onizleme = true;
    else if (a === "--self-test") o.selfTest = true;
    else if (a.startsWith("--")) throw new Error(`bilinmeyen seçenek ${a}`);
    else o.files.push(a);
  }
  return o;
}

const median = (arr) => { const s = [...arr].sort((x, y) => x - y); return s[s.length >> 1]; };

function zeminRengi(img) {
  const { w, h, rgba } = img, k = Math.max(1, Math.min(6, w >> 3, h >> 3));
  const ch = [[], [], []];
  for (const [cx, cy] of [[0, 0], [w - k, 0], [0, h - k], [w - k, h - k]])
    for (let y = cy; y < cy + k; y++) for (let x = cx; x < cx + k; x++) {
      const p = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) ch[c].push(rgba[p + c]);
    }
  return ch.map(median);
}

/** Saydam olmayan girdiden alfa haritası + ayrıştırılmış renk üretir. */
export function kes(img, opt) {
  const { w, h, rgba } = img, n = w * h;
  // Model saydam zemin verdiyse dokunma, yalnız kırp ve ortala.
  let saydamKose = 0;
  for (const p of [0, w - 1, (h - 1) * w, n - 1]) if (rgba[p * 4 + 3] < 8) saydamKose++;
  if (saydamKose >= 3) return { w, h, rgba: Uint8Array.from(rgba) };

  const bg = zeminRengi(img);
  const bgLum = (bg[0] + bg[1] + bg[2]) / 3;
  const dist = new Float32Array(n), shade = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    dist[i] = Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2]));
    const lum = (r + g + b) / 3, kroma = Math.max(r, g, b) - Math.min(r, g, b);
    const koyu = bgLum - lum;
    if (kroma <= 10 && koyu > opt.tolerans && koyu <= opt.golgeEsik) shade[i] = 1;
  }

  // 0 = nesne, 1 = zemin, 2 = gölge
  const kind = new Uint8Array(n);
  const q = new Int32Array(n);
  let qh = 0, qt = 0;
  const push = (i) => {
    if (kind[i]) return;
    if (dist[i] <= opt.tolerans) kind[i] = 1;
    else if (opt.golgeEsik > 0 && shade[i]) kind[i] = 2;
    else return;
    q[qt++] = i;
  };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (qh < qt) {
    const i = q[qh++], x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1); if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w); if (y < h - 1) push(i + w);
  }

  if (opt.delik) {
    // İçerideki düz zemin adaları: tuvalin %0,2'sinden büyükse boşluktur, küçükse parlama.
    const seen = new Uint8Array(n), minAlan = n * 0.002;
    for (let s = 0; s < n; s++) {
      if (kind[s] || seen[s] || dist[s] > opt.tolerans) continue;
      const adaq = [s]; seen[s] = 1;
      for (let k = 0; k < adaq.length; k++) {
        const i = adaq[k], x = i % w, y = (i / w) | 0;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1])
          if (j >= 0 && !seen[j] && !kind[j] && dist[j] <= opt.tolerans) { seen[j] = 1; adaq.push(j); }
      }
      if (adaq.length >= minAlan) for (const i of adaq) kind[i] = 1;
    }
  }

  const out = new Uint8Array(n * 4);
  const komsuZemin = (i) => {
    const x = i % w, y = (i / w) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && kind[yy * w + xx] === 1) return true;
    }
    return false;
  };
  const bant = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (kind[i] === 0 && komsuZemin(i)) bant[i] = 1;
  // Bant pikselinin "saf" rengi: 3 px içindeki en yakın bant dışı nesne pikseli.
  const icRenk = (i) => {
    const x = i % w, y = (i / w) | 0;
    let best = -1, bd = 1e9;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const xx = x + dx, yy = y + dy, j = yy * w + xx, d = dx * dx + dy * dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && kind[j] === 0 && !bant[j] && d < bd) { bd = d; best = j; }
    }
    return best;
  };
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    if (kind[i] === 1) continue; // saydam
    if (kind[i] === 2) {
      if (opt.golgesiz) continue;
      const koyu = bgLum - (rgba[p] + rgba[p + 1] + rgba[p + 2]) / 3;
      out[p + 3] = Math.round(Math.min(1, koyu / 255 * 1.6) * 255); // renk 0,0,0: saydam siyah
      continue;
    }
    let a = 1;
    if (bant[i]) {
      const j = icRenk(i);
      if (j >= 0) {
        // Gözlenen = a·iç + (1−a)·zemin → a, (gözlenen − zemin) vektörünün (iç − zemin) üzerine izdüşümü.
        let num = 0, den = 0;
        for (let c = 0; c < 3; c++) { const f = rgba[j * 4 + c] - bg[c]; num += (rgba[p + c] - bg[c]) * f; den += f * f; }
        a = den > 0 ? Math.min(1, Math.max(0, num / den)) : 1;
      } else a = Math.min(1, Math.max(0, (dist[i] - opt.tolerans) / (opt.kenar - opt.tolerans)));
    }
    if (a <= 0) continue;
    for (let c = 0; c < 3; c++) out[p + c] = Math.round(Math.min(255, Math.max(0, (rgba[p + c] - (1 - a) * bg[c]) / a)));
    out[p + 3] = Math.round(a * 255);
  }
  return { w, h, rgba: out };
}

function sinirKutusu(img, esik) {
  const { w, h, rgba } = img;
  let x0 = w, y0 = h, x1 = -1, y1 = -1, alan = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (rgba[(y * w + x) * 4 + 3] < esik) continue;
    alan++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1, alan };
}

/** Kaynak koordinatı sx = (X − ox) / s eşlemesiyle hedef tuvale örnekler. */
function ornekle(src, s, ox, oy, size) {
  const { w, h, rgba } = src, out = new Uint8Array(size * size * 4);
  const pre = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3] / 255;
    pre[i * 4] = rgba[i * 4] * a; pre[i * 4 + 1] = rgba[i * 4 + 1] * a; pre[i * 4 + 2] = rgba[i * 4 + 2] * a; pre[i * 4 + 3] = rgba[i * 4 + 3];
  }
  const acc = [0, 0, 0, 0];
  for (let Y = 0; Y < size; Y++) for (let X = 0; X < size; X++) {
    acc[0] = acc[1] = acc[2] = acc[3] = 0;
    if (s < 1) { // alan ortalaması
      const sx0 = (X - ox) / s, sx1 = (X + 1 - ox) / s, sy0 = (Y - oy) / s, sy1 = (Y + 1 - oy) / s;
      let wsum = 0;
      for (let yy = Math.floor(sy0); yy < Math.ceil(sy1); yy++) {
        const wy = Math.min(sy1, yy + 1) - Math.max(sy0, yy);
        for (let xx = Math.floor(sx0); xx < Math.ceil(sx1); xx++) {
          const wx = Math.min(sx1, xx + 1) - Math.max(sx0, xx), wt = wx * wy;
          wsum += wt;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const p = (yy * w + xx) * 4;
          for (let c = 0; c < 4; c++) acc[c] += pre[p + c] * wt;
        }
      }
      if (wsum) for (let c = 0; c < 4; c++) acc[c] /= wsum;
    } else { // çift doğrusal
      const sx = (X + 0.5 - ox) / s - 0.5, sy = (Y + 0.5 - oy) / s - 0.5;
      const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
      for (const [xx, yy, wt] of [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]]) {
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const p = (yy * w + xx) * 4;
        for (let c = 0; c < 4; c++) acc[c] += pre[p + c] * wt;
      }
    }
    const o = (Y * size + X) * 4, a = acc[3];
    if (a <= 0.5) continue;
    for (let c = 0; c < 3; c++) out[o + c] = Math.round(Math.min(255, acc[c] / (a / 255)));
    out[o + 3] = Math.round(Math.min(255, a));
  }
  return { w: size, h: size, rgba: out };
}

/** Nesneyi ortalar, görsel ağırlığı eşitler. */
export function oturt(cut, size, bosluk) {
  const kutu = sinirKutusu(cut, 128);
  if (!kutu) throw new Error("nesne bulunamadı (her şey zemin sayıldı; --tolerans'ı düşür)");
  const ic = size * (1 - 2 * bosluk);
  const uzun = Math.max(kutu.x1 - kutu.x0, kutu.y1 - kutu.y0);
  const s = Math.min(ic / uzun, OPTIK * ic / Math.sqrt(kutu.alan));
  const cx = (kutu.x0 + kutu.x1) / 2, cy = (kutu.y0 + kutu.y1) / 2;
  return ornekle(cut, s, size / 2 - cx * s, size / 2 - cy * s, size);
}

export const kucult = (img, size) => ornekle(img, size / img.w, 0, 0, size);

function onizleme(img, size) {
  const zeminler = [[255, 255, 255], [128, 128, 128], [17, 17, 17]];
  const k = kucult(img, size), W = size * 3, out = new Uint8Array(W * size * 4);
  for (let z = 0; z < 3; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const s = (y * size + x) * 4, d = (y * W + z * size + x) * 4, a = k.rgba[s + 3] / 255;
    for (let c = 0; c < 3; c++) out[d + c] = Math.round(k.rgba[s + c] * a + zeminler[z][c] * (1 - a));
    out[d + 3] = 255;
  }
  return { w: W, h: size, rgba: out };
}

export function isle(buf, opt) {
  const img = decodePng(buf);
  const ana = oturt(kes(img, opt), opt.boyut, opt.bosluk);
  return { ana, x1: kucult(ana, opt.taban), x2: kucult(ana, opt.taban * 2) };
}

function main(o) {
  if (!o.files.length) { console.error("kullanım: node cut-icons.mjs <png…> --cikti <dizin> [--taban 96] [--golgesiz] [--delik] [--onizleme]"); process.exit(2); }
  mkdirSync(o.cikti, { recursive: true });
  for (const f of o.files) {
    const ad = basename(f, extname(f));
    const { ana, x1, x2 } = isle(readFileSync(f), o);
    writeFileSync(join(o.cikti, `${ad}.png`), encodePng(ana.w, ana.h, ana.rgba));
    writeFileSync(join(o.cikti, `${ad}@1x.png`), encodePng(x1.w, x1.h, x1.rgba));
    writeFileSync(join(o.cikti, `${ad}@2x.png`), encodePng(x2.w, x2.h, x2.rgba));
    if (o.onizleme) { const p = onizleme(ana, 256); writeFileSync(join(o.cikti, `${ad}.onizleme.png`), encodePng(p.w, p.h, p.rgba)); }
    console.log(`✓ ${ad}: ${ana.w}² + @1x ${x1.w}² + @2x ${x2.w}²`);
  }
}

/* ---------- self-test: yapay ikonla her kuralın iyi ve kötü hali ---------- */
function yapay({ w = 400, kare = false, zemin = [255, 255, 255] } = {}) {
  // Kırmızı-turuncu disk (ya da kare), kenarı yumuşatılmış; altında gri gölge elipsi; ortasında beyaz delik.
  const rgba = new Uint8Array(w * w * 4), cx = w * 0.42, cy = w * 0.45, r = w * 0.2;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 4;
    let c = [...zemin];
    const ge = ((x - cx) / (r * 1.1)) ** 2 + ((y - (cy + r * 1.05)) / (r * 0.18)) ** 2;
    if (ge < 1) c = c.map((v) => v - 40 * (1 - ge));
    const d = kare ? Math.max(Math.abs(x - cx), Math.abs(y - cy)) : Math.hypot(x - cx, y - cy);
    const cov = Math.min(1, Math.max(0, r - d + 0.5));
    const delik = Math.hypot(x - cx, y - cy) < r * 0.3;
    const fg = delik ? zemin : [220, 90, 40];
    c = c.map((v, k) => Math.round(fg[k] * cov + v * (1 - cov)));
    rgba.set([...c, 255], p);
  }
  return encodePng(w, w, rgba);
}

function selfTest() {
  const ok = [], fail = [];
  const t = (ad, kosul) => (kosul ? ok : fail).push(ad);
  const opt = { taban: 48, boyut: 256, bosluk: 0.1, tolerans: 14, kenar: 60, golgeEsik: 70, golgesiz: false, delik: false };
  const at = (img, x, y) => Array.from(img.rgba.subarray((y * img.w + x) * 4, (y * img.w + x) * 4 + 4));

  const kesik = kes(decodePng(yapay()), opt);
  t("köşe saydam", at(kesik, 0, 0)[3] === 0 && at(kesik, 399, 399)[3] === 0);
  t("nesne opak ve rengi korunmuş", at(kesik, 168 + 60, 180)[3] === 255 && at(kesik, 228, 180)[0] > 200);
  // Kenar bandı: yarı saydam ama rengi turuncu kalmalı (beyaz hale yok).
  let rim = null;
  for (let x = 168 + 79; x < 168 + 83; x++) { const px = at(kesik, x, 180); if (px[3] > 20 && px[3] < 235) rim = px; }
  t("kenar rengi ayrıştırılmış (hale yok)", rim && rim[1] < 140 && rim[2] < 110);
  const golge = at(kesik, 168, 180 + 84);
  t("gölge saydam siyah", golge[3] > 0 && golge[3] < 200 && golge[0] === 0);
  t("delik --delik olmadan opak kalır", at(kesik, 168, 180)[3] === 255);
  const delikli = kes(decodePng(yapay()), { ...opt, delik: true });
  t("delik --delik ile açılır", at(delikli, 168, 180)[3] === 0);
  const golgesiz = kes(decodePng(yapay()), { ...opt, golgesiz: true });
  t("--golgesiz gölgeyi atar", at(golgesiz, 168, 180 + 84)[3] === 0);
  const krem = kes(decodePng(yapay({ zemin: [246, 240, 230] })), opt);
  t("krem zemin de silinir", at(krem, 0, 0)[3] === 0 && at(krem, 228, 180)[3] === 255);

  const { ana, x1, x2 } = isle(yapay(), opt);
  t("çıktı boyları", ana.w === 256 && x1.w === 48 && x2.w === 96);
  const k = sinirKutusu(ana, 128);
  const ox = ((k.x0 + k.x1) / 2 - 128) / 256, oy = ((k.y0 + k.y1) / 2 - 128) / 256;
  t("nesne ortada", Math.abs(ox) < 0.02 && Math.abs(oy) < 0.02);
  t("kenara değmiyor", k.x0 > 8 && k.y0 > 8 && k.x1 < 248 && k.y1 < 248);
  const disk = sinirKutusu(isle(yapay(), opt).ana, 128), blok = sinirKutusu(isle(yapay({ kare: true }), opt).ana, 128);
  t("dolu kare diskten küçük oturur (görsel ağırlık)", (blok.x1 - blok.x0) < (disk.x1 - disk.x0));

  // Dosya yolu: geçici dizine yaz, geri oku.
  const dir = mkdtempSync(join(tmpdir(), "cut-icons-"));
  try {
    writeFileSync(join(dir, "zil.png"), yapay());
    const log = console.log; console.log = () => {};
    main({ ...opt, files: [join(dir, "zil.png")], cikti: join(dir, "out"), onizleme: true });
    console.log = log;
    const geri = decodePng(readFileSync(join(dir, "out", "zil@2x.png")));
    t("dosyaya yazıp okuma", geri.w === 96 && geri.alpha);
    t("önizleme üç panel", decodePng(readFileSync(join(dir, "out", "zil.onizleme.png"))).w === 768);
  } finally { rmSync(dir, { recursive: true, force: true }); }

  for (const a of ok) console.log(`✓ ${a}`);
  for (const a of fail) console.log(`✗ ${a}`);
  console.log(`\n${ok.length} geçti, ${fail.length} kaldı`);
  process.exit(fail.length ? 1 : 0);
}

const o = parse(process.argv.slice(2));
if (o.selfTest) selfTest(); else main(o);
