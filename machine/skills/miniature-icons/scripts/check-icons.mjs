#!/usr/bin/env node
// check-icons.mjs — bir ikon setini manifestiyle karşılaştırır: liste doğru mu, her ikonun her
// boyu ve biçimi var mı, boyları eşit mi, zemin silinmiş mi, nesne ortada ve setle aynı ağırlıkta mı.
// Yalnız node yerleşikleri.
//
//   node check-icons.mjs public/icons/icons.json             → manifestin klasörüne bakar
//   node check-icons.mjs icons.json --klasor public/icons     → dosyalar başka yerdeyse
//   node check-icons.mjs icons.json --yalniz-liste             → üretimden önce yalnız listeyi denetle
//   --json (makine okuması) · --check (✗ varsa exit 1; ? düşürmez) · --self-test
//
// Manifest (örnek: ../assets/icons.example.json):
//   { "capa": "kamera", "taban": 96, "bicimler": ["png", "webp"],
//     "ikonlar": [ { "ad": "kamera", "nesne": "kompakt film makinesi", "eylem": "bas" }, … ] }
// Beklenen dosyalar: <ad>@1x.<biçim> (taban px) ve <ad>@2x.<biçim> (2×taban px), kare.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { tmpdir } from "node:os";
import { decodePng, encodePng, pngHeader, webpHeader } from "./png.mjs";

export const EYLEMLER = ["bas", "sallan", "zipla", "don", "suzul", "yok"];
const AD = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YAZI = /(?<!\p{L})(yaz[ıi](?!c[ıi])|harf|rakam|say[ıi]l[ıi]|logo|marka|etiketli|(?:text|letter|brand|number)s?(?!\p{L}))/iu;
const STIL = /(?:^|[\s,])(3d|izometrik|isometric|render|ı[şs][ıi]k|lighting|stüdyo|studio|parlak|glossy|fotoger[çc]ek|photoreal|pixar|clay|kil)(?=$|[\s,])/i;
const IKI = /\s(ve|ile|and|with)\s|,/i;

// Eşikler tek yerde burada; reference/post-processing.md yalnız hale eşiğini anar
const ESIK = { koseAlfa: 8, kenarPay: 0.02, merkezX: 0.03, merkezY: 0.04, doluluk: 0.08, hale: 35 };

function parse(argv) {
  const o = { manifest: null, klasor: null, json: false, check: false, yalnizListe: false, selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--klasor") o.klasor = argv[++i];
    else if (a === "--json") o.json = true;
    else if (a === "--check") o.check = true;
    else if (a === "--yalniz-liste") o.yalnizListe = true;
    else if (a === "--self-test") o.selfTest = true;
    else if (a.startsWith("--")) throw new Error(`bilinmeyen seçenek ${a}`);
    else o.manifest = a;
  }
  return o;
}

/** Yalnız liste kuralları; dosyaya bakmaz. */
export function listeDenetle(m) {
  const f = [];
  const add = (seviye, yer, mesaj) => f.push({ seviye, yer, mesaj });
  if (!m || !Array.isArray(m.ikonlar) || !m.ikonlar.length) { add("✗", "manifest", "`ikonlar` boş ya da dizi değil"); return f; }
  if (!Number.isInteger(m.taban) || m.taban < 16 || m.taban > 512) add("✗", "manifest", "`taban` 16-512 arası tam sayı olmalı (@1x piksel)");
  const bicimler = m.bicimler ?? ["png"];
  for (const b of bicimler) if (!["png", "webp"].includes(b)) add("✗", "manifest", `bilinmeyen biçim ${b} (png | webp)`);
  if (!bicimler.includes("png")) add("?", "manifest", "png yok: WebP desteklemeyen ortam ve önizleme için png yedeği tut");

  const adlar = new Set();
  const refs = new Set();
  let suzul = 0;
  for (const [k, ik] of m.ikonlar.entries()) {
    const yer = ik?.ad ?? `ikonlar[${k}]`;
    if (!ik?.ad || !AD.test(ik.ad)) add("✗", yer, "ad küçük harf, rakam ve tire olmalı (dosya adı olur; Türkçe karakter yok)");
    if (adlar.has(ik.ad)) add("✗", yer, "ad iki kez geçiyor");
    adlar.add(ik.ad);
    const nesne = (ik.nesne ?? "").trim();
    if (!nesne) add("✗", yer, "`nesne` boş: istemdeki [NESNE] yuvası bu");
    else {
      const kelime = nesne.split(/\s+/).length;
      if (kelime < 2 || kelime > 8) add("?", yer, `nesne ${kelime} kelime; 2-8 sade kelime en iyi sonuç verir`);
      if (YAZI.test(nesne)) add("✗", yer, "nesne yazı, rakam, logo ya da marka istiyor; ikonda yazı olmaz (yerine \"boş tuşlu\", \"çentikli kadran\")");
      if (STIL.test(nesne)) add("?", yer, "nesnede stil kelimesi var; stil şablonda tek yerde durur, nesne yalnız nesneyi söyler");
      if (IKI.test(nesne)) add("?", yer, "iki nesne ya da sahne gibi okunuyor; tek nesne, bağlam onun kendi ayrıntısında");
    }
    if (ik.eylem !== undefined && !EYLEMLER.includes(ik.eylem)) add("✗", yer, `eylem '${ik.eylem}' bilinmiyor (${EYLEMLER.join(" | ")})`);
    if (ik.eylem === "suzul") suzul++;
    if (ik.yedekReferans) refs.add(ik.yedekReferans);
  }
  if (suzul > 1) add("✗", "manifest", `${suzul} ikon 'suzul' (bekleme döngüsü) istiyor; ekranda en çok bir ikon kendiliğinden oynar`);
  if (!m.capa) add("✗", "manifest", "`capa` yok: setin stil çapası Ahmet'in onayladığı ilk ikon");
  else if (!adlar.has(m.capa)) add("✗", "manifest", `çapa '${m.capa}' ikon listesinde yok`);
  if (refs.size > 1) add("✗", "manifest", `${refs.size} farklı yedek referans; setin tamamında en çok bir yedek (çapa dışında)`);
  for (const r of refs) if (!adlar.has(r)) add("✗", "manifest", `yedek referans '${r}' listede yok`);
  return f;
}

function olcum(img) {
  const { w, h, rgba } = img;
  const al = (x, y) => rgba[(y * w + x) * 4 + 3];
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (al(x, y) >= 128) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const koseler = [al(0, 0), al(w - 1, 0), al(0, h - 1), al(w - 1, h - 1)];
  // Hale: yarı saydam kenar piksellerinin parlaklığı, hemen içindeki opak kenarınkinden ne kadar açık.
  let rimL = 0, rimN = 0, icL = 0, icN = 0;
  const lum = (x, y) => { const p = (y * w + x) * 4; return 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]; };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const a = al(x, y);
    const komsu = [al(x - 1, y), al(x + 1, y), al(x, y - 1), al(x, y + 1)];
    if (a > 40 && a < 200 && komsu.some((v) => v < 20)) { rimL += lum(x, y); rimN++; }
    else if (a === 255 && komsu.some((v) => v < 255)) { icL += lum(x, y); icN++; }
  }
  return {
    w, h, koseler,
    kutu: x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 },
    hale: rimN && icN ? rimL / rimN - icL / icN : 0,
  };
}

/** Dosya kuralları. */
export function dosyaDenetle(m, klasor) {
  const f = [];
  const add = (seviye, yer, mesaj) => f.push({ seviye, yer, mesaj });
  const bicimler = m.bicimler ?? ["png"];
  const beklenen = new Set();
  const olcumler = [];
  for (const ik of m.ikonlar) {
    if (!ik?.ad) continue;
    for (const b of bicimler) for (const [kat, px] of [["1x", m.taban], ["2x", m.taban * 2]]) {
      const ad = `${ik.ad}@${kat}.${b}`;
      beklenen.add(ad);
      const yol = join(klasor, ad);
      if (!existsSync(yol)) { add("✗", ad, "dosya yok"); continue; }
      const buf = readFileSync(yol);
      let hdr;
      try { hdr = b === "png" ? pngHeader(buf) : webpHeader(buf); } catch (e) { add("✗", ad, `okunamadı: ${e.message}`); continue; }
      if (hdr.w !== hdr.h) add("✗", ad, `kare değil (${hdr.w}×${hdr.h})`);
      if (hdr.w !== px) add("✗", ad, `${hdr.w} px; @${kat} ${px} px olmalı (manifest taban ${m.taban})`);
      if (!hdr.alpha) add(b === "png" ? "✗" : "?", ad, "alfa kanalı yok: zemin silinmemiş ya da saydamlık atılmış");
      if (b !== "png" || kat !== "2x") continue;
      let img;
      try { img = decodePng(buf); } catch (e) { add("?", ad, `piksel okunamadı (${e.message}); boyut denetimi yapıldı, içerik yapılmadı`); continue; }
      const o = olcum(img);
      if (o.koseler.some((a) => a > ESIK.koseAlfa)) add("✗", ad, "köşe saydam değil: arka plan silinmemiş (cut-icons.mjs)");
      if (!o.kutu) { add("✗", ad, "opak nesne yok"); continue; }
      const pay = Math.ceil(o.w * ESIK.kenarPay);
      if (o.kutu.x0 < pay || o.kutu.y0 < pay || o.kutu.x1 > o.w - pay || o.kutu.y1 > o.h - pay) add("✗", ad, "nesne tuval kenarına değiyor: kırpılmış ya da boşluk verilmemiş");
      const mx = ((o.kutu.x0 + o.kutu.x1) / 2 - o.w / 2) / o.w, my = ((o.kutu.y0 + o.kutu.y1) / 2 - o.h / 2) / o.h;
      if (Math.abs(mx) > ESIK.merkezX || Math.abs(my) > ESIK.merkezY) add("?", ad, `nesne ortada değil (x ${(mx * 100).toFixed(1)}%, y ${(my * 100).toFixed(1)}%)`);
      if (o.hale > ESIK.hale) add("?", ad, `kenar içinden ${o.hale.toFixed(0)} birim açık: koyu zeminde beyaz hale görünür`);
      olcumler.push({ ad, doluluk: Math.max(o.kutu.x1 - o.kutu.x0, o.kutu.y1 - o.kutu.y0) / o.w });
    }
  }
  if (olcumler.length >= 3) {
    const s = olcumler.map((x) => x.doluluk).sort((a, b) => a - b), orta = s[s.length >> 1];
    for (const x of olcumler) {
      const fark = x.doluluk - orta;
      if (Math.abs(fark) > ESIK.doluluk) add("?", x.ad, `tuvalin %${(x.doluluk * 100).toFixed(0)}'ini dolduruyor, set ortancası %${(orta * 100).toFixed(0)}: yan yana ${fark > 0 ? "büyük" : "küçük"} görünür`);
    }
  }
  if (existsSync(klasor)) for (const d of readdirSync(klasor)) {
    if (!/@[12]x\.(png|webp)$/.test(d)) continue;
    if (!beklenen.has(d)) add("?", d, "manifestte olmayan ikon dosyası");
  }
  return f;
}

function rapor(bulgular, o) {
  if (o.json) { console.log(JSON.stringify(bulgular, null, 1)); return; }
  if (!bulgular.length) console.log("✓ bulgu yok");
  for (const b of bulgular) console.log(`${b.seviye} ${b.yer}  ${b.mesaj}`);
  const x = bulgular.filter((b) => b.seviye === "✗").length;
  if (bulgular.length) console.log(`\n${x} ✗  ${bulgular.length - x} ?`);
}

function main(o) {
  if (!o.manifest) { console.error("kullanım: node check-icons.mjs <manifest.json> [--klasor dizin] [--yalniz-liste] [--json] [--check]"); process.exit(2); }
  let m;
  try { m = JSON.parse(readFileSync(o.manifest, "utf8")); } catch (e) { console.error(`✗ manifest okunamadı: ${e.message}`); process.exit(1); }
  const bulgular = listeDenetle(m);
  if (!o.yalnizListe && Array.isArray(m.ikonlar) && Number.isInteger(m.taban)) bulgular.push(...dosyaDenetle(m, o.klasor ?? dirname(o.manifest)));
  rapor(bulgular, o);
  if (o.check && bulgular.some((b) => b.seviye === "✗")) process.exit(1);
}

/* ---------- self-test: her kuralın bir kötü ve bir iyi örneği ---------- */
function disk(size, { cx = 0.5, cy = 0.5, r = 0.32, zemin = null, hale = false } = {}) {
  const rgba = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const p = (y * size + x) * 4, d = Math.hypot(x + 0.5 - cx * size, y + 0.5 - cy * size), R = r * size;
    const cov = Math.min(1, Math.max(0, R - d + 0.5)), rim = cov > 0 && cov < 1;
    const c = hale && rim ? [250, 250, 250] : [40, 90, 200];
    if (zemin) { for (let k = 0; k < 3; k++) rgba[p + k] = Math.round(c[k] * cov + zemin[k] * (1 - cov)); rgba[p + 3] = 255; }
    else if (cov > 0) { rgba.set(c, p); rgba[p + 3] = Math.round(cov * 255); }
  }
  return encodePng(size, size, rgba);
}

function selfTest() {
  const ok = [], fail = [];
  const t = (ad, kosul) => (kosul ? ok : fail).push(ad);
  const has = (bul, yer, parca) => bul.some((b) => (yer === null || b.yer === yer) && b.mesaj.includes(parca));
  const iyi = { capa: "kamera", taban: 48, ikonlar: [
    { ad: "kamera", nesne: "kompakt film makinesi", eylem: "bas" },
    { ad: "zil", nesne: "resepsiyon masası zili", eylem: "sallan" },
    { ad: "valiz", nesne: "küçük deri valiz", eylem: "zipla" },
  ] };
  t("iyi liste temiz", listeDenetle(iyi).length === 0);
  const kotu = { capa: "lamba", taban: 7, bicimler: ["gif"], ikonlar: [
    { ad: "Kamera", nesne: "logolu fotoğraf makinesi" },
    { ad: "zil", nesne: "zil" },
    { ad: "zil", nesne: "3d izometrik çaydanlık ve fincan", eylem: "dans" },
    { ad: "a", nesne: "küçük saat", eylem: "suzul", yedekReferans: "zil" },
    { ad: "b", nesne: "küçük radyo", eylem: "suzul", yedekReferans: "a" },
  ] };
  const kb = listeDenetle(kotu);
  t("ad kuralı", has(kb, "Kamera", "küçük harf"));
  t("yazı/marka isteği", has(kb, "Kamera", "yazı"));
  t("tek kelime nesne ?", has(kb, "zil", "1 kelime"));
  t("çift ad", has(kb, "zil", "iki kez"));
  t("stil kelimesi", has(kb, "zil", "stil kelimesi"));
  t("iki nesne", has(kb, "zil", "iki nesne"));
  t("bilinmeyen eylem", has(kb, "zil", "dans"));
  t("tek süzülen", has(kb, "manifest", "suzul"));
  t("çapa listede", has(kb, "manifest", "çapa 'lamba'"));
  t("taban aralığı", has(kb, "manifest", "taban"));
  t("biçim", has(kb, "manifest", "gif"));
  t("tek yedek referans", has(kb, "manifest", "farklı yedek"));

  const dir = mkdtempSync(join(tmpdir(), "check-icons-"));
  try {
    const yaz = (ad, buf) => writeFileSync(join(dir, ad), buf);
    for (const ad of ["kamera", "zil", "valiz"]) { yaz(`${ad}@1x.png`, disk(48)); yaz(`${ad}@2x.png`, disk(96)); }
    t("iyi set temiz", dosyaDenetle(iyi, dir).length === 0);

    yaz("zil@2x.png", disk(96, { zemin: [255, 255, 255] }));
    yaz("valiz@1x.png", disk(50));
    yaz("kamera@2x.png", disk(96, { cx: 0.6 }));
    rmSync(join(dir, "kamera@1x.png"));
    yaz("fazla@1x.png", disk(48));
    let b = dosyaDenetle(iyi, dir);
    t("eksik dosya", has(b, "kamera@1x.png", "dosya yok"));
    t("zemin silinmemiş", has(b, "zil@2x.png", "köşe saydam değil"));
    t("yanlış boy", has(b, "valiz@1x.png", "48 px olmalı"));
    t("ortada değil", has(b, "kamera@2x.png", "ortada değil"));
    t("manifest dışı dosya", has(b, "fazla@1x.png", "manifestte olmayan"));

    yaz("zil@2x.png", disk(96, { r: 0.49 }));
    yaz("valiz@2x.png", disk(96, { hale: true }));
    yaz("kamera@2x.png", disk(96, { r: 0.2 }));
    b = dosyaDenetle(iyi, dir);
    t("kenara değiyor", has(b, "zil@2x.png", "kenarına"));
    t("hale", has(b, "valiz@2x.png", "hale"));
    t("set ağırlığı", has(b, "kamera@2x.png", "küçük görünür"));

    mkdirSync(join(dir, "w"));
    const webp = (w, alpha) => { const x = Buffer.alloc(30); x.write("RIFF", 0); x.write("WEBP", 8); x.write("VP8X", 12); x[20] = alpha ? 0x10 : 0; x.writeUIntLE(w - 1, 24, 3); x.writeUIntLE(w - 1, 27, 3); return x; };
    const wm = { capa: "kamera", taban: 48, bicimler: ["webp"], ikonlar: [{ ad: "kamera", nesne: "kompakt film makinesi" }] };
    writeFileSync(join(dir, "w", "kamera@1x.webp"), webp(48, true));
    writeFileSync(join(dir, "w", "kamera@2x.webp"), webp(90, false));
    b = dosyaDenetle(wm, join(dir, "w"));
    t("webp iyi boy temiz", !b.some((x) => x.yer === "kamera@1x.webp"));
    t("webp yanlış boy + alfasız", has(b, "kamera@2x.webp", "96 px") && has(b, "kamera@2x.webp", "alfa"));
  } finally { rmSync(dir, { recursive: true, force: true }); }

  for (const a of ok) console.log(`✓ ${a}`);
  for (const a of fail) console.log(`✗ ${a}`);
  console.log(`\n${ok.length} geçti, ${fail.length} kaldı`);
  process.exit(fail.length ? 1 : 0);
}

const o = parse(process.argv.slice(2));
if (o.selfTest) selfTest(); else main(o);
