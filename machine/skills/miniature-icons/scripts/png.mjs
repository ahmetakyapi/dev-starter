// png.mjs — miniature-icons betiklerinin ortak PNG okuyucusu/yazıcısı ve WebP boyut okuyucusu.
// Yalnız node yerleşikleri (node:zlib). Bağımlılık yok, çünkü ikon betiği her projede
// `npm install` beklemeden koşmalı.
//
//   decodePng(buf)   → { w, h, rgba: Uint8Array, alpha: boolean }   8/16 bit, gri, gri+alfa, RGB, RGBA, palet
//   encodePng(w,h,rgba) → Buffer                                     RGBA 8 bit, Paeth süzgeci
//   pngHeader(buf)   → { w, h, depth, type, interlace, alpha }        yalnız IHDR (hızlı boyut denetimi)
//   webpHeader(buf)  → { w, h, alpha }                                VP8 / VP8L / VP8X
import { inflateSync, deflateSync } from "node:zlib";

const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function* chunks(buf) {
  if (buf.length < 8 || !buf.subarray(0, 8).equals(SIG)) throw new Error("PNG imzası yok");
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    yield { type, data: buf.subarray(off + 8, off + 8 + len) };
    off += 12 + len;
    if (type === "IEND") return;
  }
}

export function pngHeader(buf) {
  for (const c of chunks(buf)) {
    if (c.type !== "IHDR") continue;
    const d = c.data;
    const type = d[9];
    let alpha = type === 4 || type === 6;
    if (!alpha) for (const k of chunks(buf)) if (k.type === "tRNS") alpha = true;
    return { w: d.readUInt32BE(0), h: d.readUInt32BE(4), depth: d[8], type, interlace: d[12], alpha };
  }
  throw new Error("IHDR yok");
}

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

export function decodePng(buf) {
  let hdr = null, palette = null, trns = null;
  const parts = [];
  for (const c of chunks(buf)) {
    if (c.type === "IHDR") hdr = pngHeader(buf);
    else if (c.type === "PLTE") palette = c.data;
    else if (c.type === "tRNS") trns = c.data;
    else if (c.type === "IDAT") parts.push(c.data);
  }
  if (!hdr) throw new Error("IHDR yok");
  const { w, h, depth, type, interlace } = hdr;
  if (interlace) throw new Error("taramalı (interlaced) PNG desteklenmiyor; taramasız kaydet");
  if (!(type in CHANNELS)) throw new Error(`renk tipi ${type} bilinmiyor`);
  if (depth !== 8 && !(depth === 16 && type !== 3)) throw new Error(`bit derinliği ${depth} desteklenmiyor (8 ya da 16)`);

  const ch = CHANNELS[type];
  const bpp = ch * (depth / 8);          // piksel başına bayt (süzgeç komşusu)
  const stride = w * bpp;
  const raw = inflateSync(Buffer.concat(parts));
  const out = new Uint8Array(stride * h);
  let prev = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v = src[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      } else if (f !== 0) throw new Error(`süzgeç ${f} bilinmiyor`);
      cur[i] = v & 0xff;
    }
    prev = cur;
  }

  const rgba = new Uint8Array(w * h * 4);
  const step = depth / 8;                 // 16 bitte yüksek bayt alınır
  const sample = (px, k) => out[px * bpp + k * step];
  for (let p = 0; p < w * h; p++) {
    let r, g, b, a = 255;
    if (type === 0) { r = g = b = sample(p, 0); if (trns && depth === 8 && trns.length >= 2 && r === trns[1]) a = 0; }
    else if (type === 2) { r = sample(p, 0); g = sample(p, 1); b = sample(p, 2); }
    else if (type === 3) { const i = out[p]; r = palette[i * 3]; g = palette[i * 3 + 1]; b = palette[i * 3 + 2]; if (trns && i < trns.length) a = trns[i]; }
    else if (type === 4) { r = g = b = sample(p, 0); a = sample(p, 1); }
    else { r = sample(p, 0); g = sample(p, 1); b = sample(p, 2); a = sample(p, 3); }
    rgba.set([r, g, b, a], p * 4);
  }
  return { w, h, rgba, alpha: hdr.alpha };
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}

export function encodePng(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 4; // Paeth: yumuşak geçişli görselde en küçük çıktı
    for (let i = 0; i < stride; i++) {
      const o = y * stride + i;
      const a = i >= 4 ? rgba[o - 4] : 0;
      const b = y > 0 ? rgba[o - stride] : 0;
      const c = (i >= 4 && y > 0) ? rgba[o - stride - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      raw[y * (stride + 1) + 1 + i] = (rgba[o] - pred) & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([SIG, chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

export function webpHeader(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") throw new Error("WebP imzası yok");
  const kind = buf.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    const flags = buf[20];
    const w = 1 + buf.readUIntLE(24, 3), h = 1 + buf.readUIntLE(27, 3);
    return { w, h, alpha: Boolean(flags & 0x10) };
  }
  if (kind === "VP8L") {
    const b = buf.readUInt32LE(21);
    return { w: (b & 0x3fff) + 1, h: ((b >>> 14) & 0x3fff) + 1, alpha: Boolean((b >>> 28) & 1) };
  }
  if (kind === "VP8 ") {
    return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff, alpha: false };
  }
  throw new Error(`WebP parçası ${kind} bilinmiyor`);
}
