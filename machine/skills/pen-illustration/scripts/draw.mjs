#!/usr/bin/env node
/**
 * draw.mjs — kalem çizimi üreticisi (bağımlılık yok, Node 20+).
 *
 * Model SVG yazmaz; küçük bir JSON yazar: nesnenin ÜSTTEN planı + kalınlık.
 * Bu betik planı 2:1 izometriye yansıtır, kalınlığı katı cisme çevirir
 * (yan şerit + ön kapak), arkada kalan çizgiyi maskeyle gizler ve hepsini
 * aynı kalemle çizer: renk `currentColor`, üç ton opaklıkla, sabit hex yok.
 * Bir setin bütün çizimleri bu yüzden aynı elden çıkmış gibi görünür.
 *
 *   node draw.mjs cizim.json                 # SVG → stdout
 *   node draw.mjs cizim.json --out a.svg     # dosyaya
 *   node draw.mjs cizim.json --animate       # kendini çizen SVG (CSS, hareket azaltmada durağan)
 *   node draw.mjs *.json --sheet set.html    # set incelemesi: açık + koyu yan yana, 80 ve 160 px
 *   node draw.mjs *.json --tsx               # snippets/ui/spot-art.tsx için veri bloğu
 *   node draw.mjs *.json --sync spot-art.tsx # o bloğu dosyanın içinde yenile (--stale: yalnız bayat mı, exit 1)
 *   node draw.mjs cizim.json --json          # derlenmiş yol listesi (makine okuması)
 *   node draw.mjs cizim.json --check         # yalnız doğrula; hata varsa exit 1
 *   node draw.mjs --self-test                # betiğin kendi sınaması
 *
 * Şema ve parça türleri: ../reference/parts.md
 */
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

// ---------------------------------------------------------------------------
// Sabitler — her sayı tek yerde
// ---------------------------------------------------------------------------

/** z ekseninin ekrandaki boyu: √1,5. x, y ve z aynı görsel uzunlukta okunur. */
const Z_SCALE = Math.sqrt(1.5);
/** Çeyrek daireyi kübik Bézier'le çizen tutamaç oranı. */
const KAPPA = 0.5523;
/** Kameraya bakan yön (2:1 izdüşümün sıfır uzayı): sağ ön üstten bakıyoruz. */
const VIEW = [1, 1, 1 / Z_SCALE];
const TONE_OPACITY = { 1: 1, 2: 0.6, 3: 0.3 };
const LIMITS = { coord: 400, paths: 24, marks: 4, stroke: [0.75, 2.5], h: 200 };
const DEFAULT_STROKE = 1.25;
const DEFAULT_R = { rect: 8, line: 0 };
/** Kendini çizme: toplam mürekkep süresi ve iki yol arasındaki örtüşme. */
const INK = { total: 1500, overlap: 0.85, min: 60 };
const SHAPES = ["rect", "circle", "ellipse", "line", "arc", "check", "cross", "chevron", "path"];
const PLANES = ["xy", "xz", "yz"];

// ---------------------------------------------------------------------------
// Vektör yardımcıları
// ---------------------------------------------------------------------------

const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const round = (v) => Math.round(v * 10) / 10 + 0; // + 0: -0 yazılmasın

/** 3B nokta → ekran. */
const project = ([x, y, z]) => [x - y, (x + y) / 2 - Z_SCALE * z];

// ---------------------------------------------------------------------------
// Konturlar: düzlemde (a, b) koordinatlı doğru ve kübik parçalar
// ---------------------------------------------------------------------------

const L = (a, b) => ({ k: "L", a, b });
const C = (a, c1, c2, b) => ({ k: "C", a, c1, c2, b });

function rectContour(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r === 0) {
    const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    return { closed: true, segs: p.map((pt, i) => L(pt, p[(i + 1) % 4])) };
  }
  const t = r * (1 - KAPPA);
  const segs = [
    L([x + r, y], [x + w - r, y]),
    C([x + w - r, y], [x + w - t, y], [x + w, y + t], [x + w, y + r]),
    L([x + w, y + r], [x + w, y + h - r]),
    C([x + w, y + h - r], [x + w, y + h - t], [x + w - t, y + h], [x + w - r, y + h]),
    L([x + w - r, y + h], [x + r, y + h]),
    C([x + r, y + h], [x + t, y + h], [x, y + h - t], [x, y + h - r]),
    L([x, y + h - r], [x, y + r]),
    C([x, y + r], [x, y + t], [x + t, y], [x + r, y]),
  ];
  return { closed: true, segs: segs.filter((s) => s.k === "C" || s.a[0] !== s.b[0] || s.a[1] !== s.b[1]) };
}

function arcContour(cx, cy, r, from, to, ry = r) {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / 90));
  const step = ((to - from) / n) * (Math.PI / 180);
  const k = (4 / 3) * Math.tan(step / 4);
  const pt = (t) => [cx + r * Math.cos(t), cy + ry * Math.sin(t)];
  const der = (t) => [-r * Math.sin(t), ry * Math.cos(t)];
  const segs = [];
  for (let i = 0; i < n; i++) {
    const t0 = from * (Math.PI / 180) + i * step;
    const t1 = t0 + step;
    const p0 = pt(t0), p1 = pt(t1);
    segs.push(C(p0, add(p0, mul(der(t0), k)), sub(p1, mul(der(t1), k)), p1));
  }
  return { closed: false, segs };
}

function ellipseContour(cx, cy, rx, ry) {
  const c = arcContour(cx, cy, rx, 0, 360, ry);
  const first = c.segs[0].a;
  c.segs[c.segs.length - 1].b = first; // kapanış tam aynı nokta
  return { closed: true, segs: c.segs };
}

/** Kırık çizgi; köşeler `r` ile yuvarlanır (açık çizgide uçlar hariç). */
function polyContour(points, closed, r) {
  const n = points.length;
  if (!r) {
    const segs = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) segs.push(L(points[i], points[(i + 1) % n]));
    return { closed, segs };
  }
  const corner = (i) => {
    const p = points[i], prev = points[(i - 1 + n) % n], next = points[(i + 1) % n];
    const d1 = Math.hypot(...sub(prev, p)), d2 = Math.hypot(...sub(next, p));
    const rr = Math.min(r, d1 / 2, d2 / 2);
    const inP = add(p, mul(sub(prev, p), rr / d1)), outP = add(p, mul(sub(next, p), rr / d2));
    return { inP, outP, c1: lerp(inP, p, KAPPA), c2: lerp(outP, p, KAPPA) };
  };
  const segs = [];
  if (closed) {
    const cs = points.map((_, i) => corner(i));
    for (let i = 0; i < n; i++) {
      const c = cs[i], nx = cs[(i + 1) % n];
      segs.push(C(c.inP, c.c1, c.c2, c.outP));
      segs.push(L(c.outP, nx.inP));
    }
  } else {
    let cur = points[0];
    for (let i = 1; i < n - 1; i++) {
      const c = corner(i);
      segs.push(L(cur, c.inP), C(c.inP, c.c1, c.c2, c.outP));
      cur = c.outP;
    }
    segs.push(L(cur, points[n - 1]));
  }
  return { closed, segs };
}

/** Yalın mutlak yol: M L C Q Z. Yay, göreli komut ve dönüşüm yok. */
function parsePath(d) {
  const tokens = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const contours = [];
  let cur = null, pos = null, start = null, i = 0;
  const num = () => {
    const v = Number(tokens[i++]);
    if (!Number.isFinite(v)) throw new Error(`path: sayı bekleniyordu (${tokens[i - 1]})`);
    return v;
  };
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (!/^[MLCQZ]$/.test(cmd)) throw new Error(`path: yalnız büyük harf M L C Q Z (${cmd})`);
    if (cmd === "M") {
      if (cur?.segs.length) contours.push(cur);
      pos = start = [num(), num()];
      cur = { closed: false, segs: [] };
    } else if (!cur) throw new Error("path: M ile başlamalı");
    else if (cmd === "L") { const b = [num(), num()]; cur.segs.push(L(pos, b)); pos = b; }
    else if (cmd === "C") { const c1 = [num(), num()], c2 = [num(), num()], b = [num(), num()]; cur.segs.push(C(pos, c1, c2, b)); pos = b; }
    else if (cmd === "Q") {
      const q = [num(), num()], b = [num(), num()];
      cur.segs.push(C(pos, lerp(pos, q, 2 / 3), lerp(b, q, 2 / 3), b));
      pos = b;
    } else if (cmd === "Z") {
      if (pos[0] !== start[0] || pos[1] !== start[1]) cur.segs.push(L(pos, start));
      cur.closed = true;
      contours.push(cur);
      cur = null;
    }
  }
  if (cur?.segs.length) contours.push(cur);
  return contours;
}

/** Konturu bir merkez etrafında döndürür (derece). */
function rotateContours(contours, [cx, cy], deg) {
  const a = (deg * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  const r = ([x, y]) => [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos];
  return contours.map((c) => ({ ...c, segs: c.segs.map((s) => (s.k === "L" ? L(r(s.a), r(s.b)) : C(r(s.a), r(s.c1), r(s.c2), r(s.b)))) }));
}

/** İşaretin merkezi: hizalama dönüşü bunun etrafında. */
const MARK_CENTER = { check: (g) => [g[0] + g[2] / 2, g[1] + g[2] / 2], cross: (g) => [g[0], g[1]], chevron: (g) => [g[0], g[1]] };

/**
 * Yatay yüzdeki işaret (tik, çarpı, köşeli ok) planda −45° döndürülür: ekranda
 * yatayı yatay, dikeyi dikey okunur (yalnız yüzün kısalmasıyla). Döndürülmezse
 * tik izdüşümde yassı bir "L" olur. `align: "plan"` dönüşü kapatır.
 */
function contoursOf(part) {
  const type = SHAPES.find((s) => s in part);
  const raw = rawContours(part, type);
  if (MARK_CENTER[type] && (part.plane ?? "xy") === "xy" && part.align !== "plan") return rotateContours(raw, MARK_CENTER[type](part[type]), -45);
  return raw;
}

function rawContours(part, type) {
  const g = part[type];
  switch (type) {
    case "rect": return [rectContour(g[0], g[1], g[2], g[3], part.r ?? DEFAULT_R.rect)];
    case "circle": return [ellipseContour(g[0], g[1], g[2], g[2])];
    case "ellipse": return [ellipseContour(g[0], g[1], g[2], g[3])];
    case "line": return [polyContour(g, Boolean(part.closed), part.r ?? DEFAULT_R.line)];
    case "arc": return [arcContour(g[0], g[1], g[2], g[3], g[4])];
    case "check": {
      // Kısa iniş, uzun ve dik çıkış: tik "kase" değil, işaret gibi okunur.
      const [x, y, s] = g;
      return [polyContour([[x, y + 0.5 * s], [x + 0.36 * s, y + 0.84 * s], [x + s, y + 0.12 * s]], false, part.r ?? 1.5)];
    }
    case "cross": {
      const [cx, cy, s] = g, h = s / 2;
      return [polyContour([[cx - h, cy - h], [cx + h, cy + h]], false, 0), polyContour([[cx + h, cy - h], [cx - h, cy + h]], false, 0)];
    }
    case "chevron": {
      const [cx, cy, s] = g, h = s / 2, q = s / 4;
      const dirs = {
        right: [[cx - q, cy - h], [cx + q, cy], [cx - q, cy + h]],
        left: [[cx + q, cy - h], [cx - q, cy], [cx + q, cy + h]],
        down: [[cx - h, cy - q], [cx, cy + q], [cx + h, cy - q]],
        up: [[cx - h, cy + q], [cx, cy - q], [cx + h, cy + q]],
      };
      return [polyContour(dirs[part.dir ?? "right"], false, part.r ?? 1.5)];
    }
    case "path": return parsePath(g);
    default: throw new Error("bilinmeyen parça");
  }
}

// ---------------------------------------------------------------------------
// Düzlem çerçevesi ve yansıtma
// ---------------------------------------------------------------------------

/**
 * xy: yatay plan (b aşağı = ileri), `z` yukarı kaldırır, kalınlık yukarı.
 * xz: dik, sol-ön yüze paralel; (a, b) = (x, yükseklik), `at` = y, kalınlık öne (+y).
 * yz: dik, sağ-ön yüze paralel; (a, b) = (y, yükseklik), `at` = x, kalınlık öne (+x).
 */
function frameOf(part) {
  const z = part.z ?? 0, at = part.at ?? 0;
  const F = {
    xy: { O: [0, 0, z], U: [1, 0, 0], V: [0, 1, 0], N: [0, 0, 1] },
    xz: { O: [0, at, z], U: [1, 0, 0], V: [0, 0, 1], N: [0, 1, 0] },
    yz: { O: [at, 0, z], U: [0, 1, 0], V: [0, 0, 1], N: [1, 0, 0] },
  }[part.plane ?? "xy"];
  return { ...F, hand: Math.sign(dot(cross(F.U, F.V), F.N)) };
}

const lift = (f, [a, b], off) => add(add(f.O, add(mul(f.U, a), mul(f.V, b))), mul(f.N, off));
const toScreen = (f, p, off) => project(lift(f, p, off));

function segPoint(s, t) {
  if (s.k === "L") return lerp(s.a, s.b, t);
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * s.a[i] + 3 * u * u * t * s.c1[i] + 3 * u * t * t * s.c2[i] + t * t * t * s.b[i]);
}

function splitCubic(s, t) {
  const p01 = lerp(s.a, s.c1, t), p12 = lerp(s.c1, s.c2, t), p23 = lerp(s.c2, s.b, t);
  const p012 = lerp(p01, p12, t), p123 = lerp(p12, p23, t), m = lerp(p012, p123, t);
  return [C(s.a, p01, p012, m), C(m, p123, p23, s.b)];
}

function signedArea(contour) {
  const pts = contour.segs.flatMap((s) => [0, 0.25, 0.5, 0.75].map((t) => segPoint(s, t)));
  let A = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    A += p[0] * q[1] - q[0] * p[1];
  }
  return A / 2;
}

/**
 * Konturu, yan yüzün kameraya baktığı ve bakmadığı parçalara böler.
 * Yan yüzün dış normali · VIEW = işaret × (teğet · (N × VIEW)); teğet kübikte
 * ikinci derece, kökleri bölme noktalarıdır (siluet kenarları).
 */
function facingPieces(contour, f) {
  const s = Math.sign(signedArea(contour)) * f.hand;
  const w = cross(f.N, VIEW);
  const q = [dot(f.U, w), dot(f.V, w)];
  const g = (v) => s * (v[0] * q[0] + v[1] * q[1]);
  const pieces = [];
  for (const seg of contour.segs) {
    if (seg.k === "L") { pieces.push({ seg, facing: g(sub(seg.b, seg.a)) > 1e-9 }); continue; }
    const d0 = g(sub(seg.c1, seg.a)), d1 = g(sub(seg.c2, seg.c1)), d2 = g(sub(seg.b, seg.c2));
    const A = d0 - 2 * d1 + d2, B = 2 * (d1 - d0), Cc = d0;
    let roots = [];
    if (Math.abs(A) < 1e-12) { if (Math.abs(B) > 1e-12) roots = [-Cc / B]; }
    else {
      const disc = B * B - 4 * A * Cc;
      if (disc >= 0) roots = [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)];
    }
    roots = roots.filter((t) => t > 1e-4 && t < 1 - 1e-4).sort((a, b) => a - b);
    let rest = seg, consumed = 0;
    const parts = [];
    for (const t of roots) {
      const [l, r] = splitCubic(rest, (t - consumed) / (1 - consumed));
      parts.push(l); rest = r; consumed = t;
    }
    parts.push(rest);
    for (const p of parts) {
      const mid = 0.5, u = 1 - mid;
      const der = [0, 1].map((i) => 3 * (u * u * (p.c1[i] - p.a[i]) + 2 * u * mid * (p.c2[i] - p.c1[i]) + mid * mid * (p.b[i] - p.c2[i])));
      pieces.push({ seg: p, facing: g(der) > 1e-9 });
    }
  }
  return pieces;
}

// ---------------------------------------------------------------------------
// Yol metni
// ---------------------------------------------------------------------------

const P = (pt) => `${round(pt[0])} ${round(pt[1])}`;

function segD(f, seg, off, reverse = false) {
  const m = (p) => P(toScreen(f, p, off));
  if (seg.k === "L") return `L${m(reverse ? seg.a : seg.b)}`;
  return reverse ? `C${m(seg.c2)} ${m(seg.c1)} ${m(seg.a)}` : `C${m(seg.c1)} ${m(seg.c2)} ${m(seg.b)}`;
}

function contourD(f, contour, off) {
  const start = toScreen(f, contour.segs[0].a, off);
  return `M${P(start)}` + contour.segs.map((s) => segD(f, s, off)).join("") + (contour.closed ? "Z" : "");
}

function arrowD(f, contour, which, size, off) {
  const out = [];
  const head = (tip, dir) => {
    const len = Math.hypot(...dir) || 1;
    const u = mul(dir, 1 / len);
    const rot = (a) => [u[0] * Math.cos(a) - u[1] * Math.sin(a), u[0] * Math.sin(a) + u[1] * Math.cos(a)];
    const l = add(tip, mul(rot(Math.PI - 0.5), size)), r = add(tip, mul(rot(Math.PI + 0.5), size));
    out.push(`M${P(toScreen(f, l, off))}L${P(toScreen(f, tip, off))}L${P(toScreen(f, r, off))}`);
  };
  const first = contour.segs[0], last = contour.segs[contour.segs.length - 1];
  if (which === "end" || which === "both") head(last.b, sub(last.b, last.k === "L" ? last.a : last.c2));
  if (which === "start" || which === "both") head(first.a, sub(first.a, first.k === "L" ? first.b : first.c1));
  return out.join("");
}

function lengthOf(d) {
  // Ekran yolunun yaklaşık uzunluğu: kendini çizme süresi buna göre bölünür.
  const nums = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const cmds = d.match(/[MLCZ]/g) ?? [];
  let i = 0, pos = [0, 0], start = [0, 0], total = 0;
  for (const c of cmds) {
    if (c === "M") { pos = start = [nums[i++], nums[i++]]; }
    else if (c === "L") { const b = [nums[i++], nums[i++]]; total += Math.hypot(...sub(b, pos)); pos = b; }
    else if (c === "C") {
      const seg = C(pos, [nums[i++], nums[i++]], [nums[i++], nums[i++]], [nums[i++], nums[i++]]);
      let prev = pos;
      for (let k = 1; k <= 12; k++) { const p = segPoint(seg, k / 12); total += Math.hypot(...sub(p, prev)); prev = p; }
      pos = seg.b;
    } else if (c === "Z") { total += Math.hypot(...sub(start, pos)); pos = start; }
  }
  return Math.round(total);
}

// ---------------------------------------------------------------------------
// Doğrulama
// ---------------------------------------------------------------------------

export function validate(spec) {
  const errors = [], warnings = [];
  const num = (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= LIMITS.coord;
  if (!spec || typeof spec !== "object") return { errors: ["kök nesne değil"], warnings };
  if (!/^[a-z0-9-]+$/.test(spec.name ?? "")) errors.push("name: küçük harf, rakam ve tire (dosya adına uygun)");
  const plan = spec.plan ?? {};
  if (!plan.nesne) errors.push("plan.nesne yok: başlıktan değil anlamdan seçilen nesne yazılmalı");
  if (!plan.ayiran) errors.push("plan.ayiran yok: en yakın benzeyenden ayıran özellik yazılmalı");
  if (spec.stroke !== undefined && !(num(spec.stroke) && spec.stroke >= LIMITS.stroke[0] && spec.stroke <= LIMITS.stroke[1]))
    errors.push(`stroke ${LIMITS.stroke[0]}-${LIMITS.stroke[1]} arası`);
  if (!Array.isArray(spec.parts) || !spec.parts.length) { errors.push("parts boş"); return { errors, warnings }; }
  let marks = 0;
  spec.parts.forEach((p, i) => {
    const at = `parts[${i}]`;
    const types = SHAPES.filter((s) => s in p);
    if (types.length !== 1) { errors.push(`${at}: tam bir şekil anahtarı olmalı (${SHAPES.join(", ")})`); return; }
    const t = types[0], g = p[t];
    const need = { rect: 4, circle: 3, ellipse: 4, arc: 5, check: 3, cross: 3, chevron: 3 }[t];
    if (need && !(Array.isArray(g) && g.length === need && g.every(num))) errors.push(`${at}.${t}: ${need} sayı, her biri |v| ≤ ${LIMITS.coord}`);
    if (t === "line" && !(Array.isArray(g) && g.length >= 2 && g.every((pt) => Array.isArray(pt) && pt.length === 2 && pt.every(num))))
      errors.push(`${at}.line: en az iki [x, y] noktası`);
    if (t === "path") {
      if (typeof g !== "string") errors.push(`${at}.path: metin`);
      else if (/[a-z]/.test(g.replace(/e-?\d/g, ""))) errors.push(`${at}.path: göreli komut yok, yalnız M L C Q Z`);
      else if (/[AHVST]/.test(g)) errors.push(`${at}.path: yay ve kısaltma komutu yok (A H V S T)`);
      else { try { parsePath(g).flat().forEach(() => 0); } catch (e) { errors.push(`${at}.path: ${e.message}`); } }
    }
    if (p.plane !== undefined && !PLANES.includes(p.plane)) errors.push(`${at}.plane: ${PLANES.join(" | ")}`);
    if (p.tone !== undefined && ![1, 2, 3].includes(p.tone)) errors.push(`${at}.tone: 1 | 2 | 3`);
    if (p.dir !== undefined && !["right", "left", "up", "down"].includes(p.dir)) errors.push(`${at}.dir: right | left | up | down`);
    if (p.align !== undefined && p.align !== "plan") errors.push(`${at}.align: yalnız "plan" (varsayılan ekrana hizalı)`);
    if (p.arrow !== undefined && !["start", "end", "both"].includes(p.arrow)) errors.push(`${at}.arrow: start | end | both`);
    for (const k of ["h", "z", "at", "r"]) if (p[k] !== undefined && !num(p[k])) errors.push(`${at}.${k}: sayı`);
    if (p.h !== undefined && (p.h < 0 || p.h > LIMITS.h)) errors.push(`${at}.h: 0-${LIMITS.h}`);
    const closed = ["rect", "circle", "ellipse"].includes(t) || (t === "line" && p.closed) || (t === "path" && typeof g === "string" && /Z\s*$/i.test(g.trim()));
    if (p.h && !closed) errors.push(`${at}: kalınlık (h) yalnız kapalı şekle verilir; açık çizgi katı olamaz`);
    if (p.solid && !closed) errors.push(`${at}: solid yalnız kapalı şekilde`);
    if (p.arrow && closed) errors.push(`${at}: ok yalnız açık çizgi ve yayda`);
    const tone = p.tone ?? (closed && (p.h || p.solid) ? 1 : 2);
    if (!p.h && !p.solid && tone <= 2) marks++;
  });
  if (marks > LIMITS.marks) warnings.push(`${marks} iç işaret: bütçe ${LIMITS.marks} (2-3 olağan); biri odak, gerisi ton 3`);
  if (!errors.length) {
    const c = compile(spec, { skipValidate: true });
    if (c.paths.length > LIMITS.paths) errors.push(`${c.paths.length} yol: tavan ${LIMITS.paths}; parçaları birleştir ya da detayı azalt`);
  }
  return { errors, warnings };
}

// ---------------------------------------------------------------------------
// Derleme
// ---------------------------------------------------------------------------

/**
 * Çıktı: yollar arkadan öne. Her yol `part` sırasını taşır; kendisinden SONRA
 * gelen parçaların örtücüleri (`occluders`) o yolu maskeler, arka kenar kaybolur.
 */
export function compile(spec, { skipValidate = false } = {}) {
  if (!skipValidate) {
    const { errors } = validate(spec);
    if (errors.length) throw new Error(`${spec?.name ?? "?"}: ${errors.join(" · ")}`);
  }
  const paths = [], occluders = [], probe = [];
  spec.parts.forEach((part, index) => {
    const f = frameOf(part);
    const contours = contoursOf(part);
    const closed = contours.every((c) => c.closed);
    const h = part.h ?? 0;
    const tone = part.tone ?? (closed && (h || part.solid) ? 1 : 2);
    const sample = (c, off) => c.segs.forEach((s) => [0, 0.25, 0.5, 0.75, 1].forEach((t) => probe.push(toScreen(f, segPoint(s, t), off))));
    if (h > 0) {
      for (const c of contours) {
        const frontOff = dot(f.N, VIEW) > 0 ? h : 0, backOff = h - frontOff;
        const pieces = facingPieces(c, f);
        // Kameraya bakan ardışık parçalar bir koşu; koşunun iki ucunda dik kenar.
        const n = pieces.length;
        let startAt = pieces.findIndex((p, i) => p.facing && !pieces[(i - 1 + n) % n].facing);
        const runs = [];
        if (startAt === -1 && pieces.every((p) => p.facing)) runs.push(pieces); // olağan değil, korunma
        else if (startAt !== -1) {
          let run = null;
          for (let k = 0; k < n; k++) {
            const p = pieces[(startAt + k) % n];
            if (p.facing) { (run ??= []).push(p); }
            else if (run) { runs.push(run); run = null; }
          }
          if (run) runs.push(run);
        }
        const side = runs.map((run) => {
          const a = run[0].seg.a, b = run[run.length - 1].seg.b;
          return `M${P(toScreen(f, a, frontOff))}L${P(toScreen(f, a, backOff))}` + run.map((p) => segD(f, p.seg, backOff)).join("") + `L${P(toScreen(f, b, frontOff))}`;
        }).join("");
        if (side) paths.push({ d: side, tone, part: index });
        paths.push({ d: contourD(f, c, frontOff), tone, part: index });
        occluders.push({ d: contourD(f, c, frontOff), part: index }, { d: contourD(f, c, backOff), part: index });
        for (const p of pieces.filter((x) => x.facing)) {
          occluders.push({
            d: `M${P(toScreen(f, p.seg.a, frontOff))}` + segD(f, p.seg, frontOff) + `L${P(toScreen(f, p.seg.b, backOff))}` + segD(f, p.seg, backOff, true) + "Z",
            part: index,
          });
        }
        sample(c, 0); sample(c, h);
      }
    } else {
      let d = contours.map((c) => contourD(f, c, 0)).join("");
      if (part.arrow && contours.length) d += arrowD(f, contours[contours.length - 1], part.arrow, part.arrowSize ?? 6, 0);
      paths.push({ d, tone, part: index });
      if (part.solid) contours.forEach((c) => occluders.push({ d: contourD(f, c, 0), part: index }));
      contours.forEach((c) => sample(c, 0));
    }
  });
  const xs = probe.map((p) => p[0]), ys = probe.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Her çizim kendi kutusunu aynı oranda doldursun: kenar payı uzun kenarın 1/16'sı.
  const pad = Math.max(x1 - x0, y1 - y0) / 16;
  const viewBox = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map(round);
  for (const p of paths) p.len = lengthOf(p.d);
  return { name: spec.name, stroke: spec.stroke ?? DEFAULT_STROKE, viewBox, paths, occluders };
}

/** Kendini çizme zamanlaması: süre uzunlukla orantılı, sonraki yol %85'te başlar. */
export function schedule(paths, total = INK.total) {
  const sum = paths.reduce((s, p) => s + p.len, 0) || 1;
  let t = 0;
  return paths.map((p) => {
    const dur = Math.max(INK.min, Math.round((p.len / sum) * total));
    const out = { delay: Math.round(t), dur };
    t += dur * INK.overlap;
    return out;
  });
}

// ---------------------------------------------------------------------------
// Çıktılar
// ---------------------------------------------------------------------------

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function toSvg(art, { animate = false, label = null } = {}) {
  const [vx, vy, vw, vh] = art.viewBox;
  const box = `x="${vx}" y="${vy}" width="${vw}" height="${vh}"`;
  const id = `k-${art.name}`;
  const times = schedule(art.paths);
  const defs = [], body = [];
  art.paths.forEach((p, i) => {
    const occ = art.occluders.filter((o) => o.part > p.part);
    const needMask = animate || occ.length;
    if (needMask) {
      const reveal = animate
        ? `<path class="r" d="${p.d}" pathLength="1" stroke="white" stroke-width="8" fill="none" style="animation-duration:${times[i].dur}ms;animation-delay:${times[i].delay}ms"/>`
        : `<rect ${box} fill="white"/>`;
      defs.push(`<mask id="${id}-${i}" maskUnits="userSpaceOnUse" ${box}>${reveal}${occ.map((o) => `<path d="${o.d}" fill="black"/>`).join("")}</mask>`);
    }
    const op = TONE_OPACITY[p.tone] === 1 ? "" : ` stroke-opacity="${TONE_OPACITY[p.tone]}"`;
    body.push(`<path d="${p.d}"${op}${needMask ? ` mask="url(#${id}-${i})"` : ""}/>`);
  });
  const style = animate
    ? `<style>.r{stroke-dasharray:1 2;stroke-dashoffset:1;animation-name:${id}-ink;animation-timing-function:var(--ease-move,cubic-bezier(.45,0,.55,1));animation-fill-mode:forwards}@keyframes ${id}-ink{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.r{animation:none;stroke-dashoffset:0}}</style>`
    : "";
  const a11y = label ? ` role="img" aria-label="${esc(label)}"` : ` aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${art.viewBox.join(" ")}" fill="none" stroke="currentColor" stroke-width="${art.stroke}" stroke-linecap="round" stroke-linejoin="round"${a11y}>` +
    `<g vector-effect="non-scaling-stroke">${style}${defs.length ? `<defs>${defs.join("")}</defs>` : ""}` +
    body.join("").replace(/<path d=/g, '<path vector-effect="non-scaling-stroke" d=') + `</g></svg>`;
}

/** Set incelemesi: başlıklar gizli, açık ve koyu yan yana; Canvas sistem renkleri (sabit renk yok). */
function toSheet(arts) {
  const cell = (a, size) => `<figure style="height:${size}px">${toSvg(a).replace("<svg ", `<svg style="height:100%;width:auto" `)}</figure>`;
  const row = (scheme) => `<section style="color-scheme:${scheme}">${arts.map((a) => cell(a, 80)).join("")}${arts.map((a) => cell(a, 160)).join("")}</section>`;
  return `<!doctype html><meta charset="utf-8"><title>Kalem Çizim Seti</title><style>
body{margin:0;font:14px system-ui}section{background:Canvas;color:CanvasText;display:flex;flex-wrap:wrap;gap:24px;padding:24px;align-items:flex-end}
figure{margin:0}details{padding:12px 24px}</style>
${row("light")}${row("dark")}
<details><summary>Adlar (önce adsız bak, sonra aç)</summary><ol>${arts.map((a) => `<li>${esc(a.name)}</li>`).join("")}</ol></details>`;
}

/** spot-art.tsx'in veri bloğu: kısa anahtarlar (d, t, p, l), örtücüler (o). */
function toTsx(arts) {
  const lines = arts.map((a) => {
    const paths = a.paths.map((p) => `{ d: ${JSON.stringify(p.d)}, t: ${p.tone}, p: ${p.part}, l: ${p.len} }`).join(",\n      ");
    const occ = a.occluders.map((o) => `{ d: ${JSON.stringify(o.d)}, p: ${o.part} }`).join(",\n      ");
    return `  ${JSON.stringify(a.name)}: {\n    viewBox: ${JSON.stringify(a.viewBox.join(" "))},\n    paths: [\n      ${paths},\n    ],\n    occluders: [\n      ${occ},\n    ],\n  },`;
  });
  return `// ÜRETİLDİ — elle düzenleme: node ~/dev-starter/machine/skills/pen-illustration/scripts/draw.mjs <plan...> --tsx\nconst ART = {\n${lines.join("\n")}\n} as const satisfies Record<string, ArtData>;\n`;
}

// ---------------------------------------------------------------------------
// Öz-sınama: her kuralın bir kötü ve bir iyi örneği
// ---------------------------------------------------------------------------

function selfTest() {
  const plan = { nesne: "kutu", ayiran: "kapak" };
  const good = { name: "kutu", plan, parts: [{ rect: [0, 0, 100, 80], h: 12 }, { check: [30, 20, 40], z: 12 }] };
  const cases = [
    ["iyi örnek geçer", () => validate(good).errors.length === 0],
    ["plan.nesne zorunlu", () => validate({ ...good, plan: { ayiran: "x" } }).errors.some((e) => e.startsWith("plan.nesne"))],
    ["plan.ayiran zorunlu", () => validate({ ...good, plan: { nesne: "x" } }).errors.some((e) => e.startsWith("plan.ayiran"))],
    ["açık çizgiye kalınlık verilmez", () => validate({ ...good, parts: [{ line: [[0, 0], [10, 10]], h: 4 }] }).errors.some((e) => e.includes("kalınlık"))],
    ["kapalı çizgiye kalınlık verilir", () => validate({ ...good, parts: [{ line: [[0, 0], [40, 0], [20, 30]], closed: true, h: 4 }] }).errors.length === 0],
    ["göreli yol komutu reddedilir", () => validate({ ...good, parts: [{ path: "M0 0 l10 10" }] }).errors.some((e) => e.includes("göreli"))],
    ["yay komutu reddedilir", () => validate({ ...good, parts: [{ path: "M0 0 A5 5 0 0 1 10 10" }] }).errors.some((e) => e.includes("yay"))],
    ["bilinmeyen şekil reddedilir", () => validate({ ...good, parts: [{ star: [0, 0, 4] }] }).errors.length > 0],
    ["sınır dışı koordinat reddedilir", () => validate({ ...good, parts: [{ rect: [0, 0, 900, 10] }] }).errors.length > 0],
    ["iç işaret bütçesi uyarır", () => validate({ ...good, parts: [good.parts[0], ...Array.from({ length: 5 }, (_, i) => ({ line: [[i * 10, 0], [i * 10, 20]] }))] }).warnings.length === 1],
    ["yol tavanı (24) aşılmaz", () => validate({ ...good, parts: Array.from({ length: 13 }, (_, i) => ({ rect: [i * 20, 0, 10, 10], h: 4 })) }).errors.some((e) => e.includes("tavan"))],
    ["kutu: yan şerit + üst kapak = 2 yol", () => compile(good).paths.filter((p) => p.part === 0).length === 2],
    ["üstteki tik kutunun örtücüsüyle maskelenmez", () => compile(good).occluders.every((o) => o.part === 0)],
    ["kutunun görünen yan şeridi iki dik kenar taşır", () => (compile(good).paths[0].d.match(/M/g) ?? []).length === 1],
    ["silindir siluetini ikiye böler", () => {
      const c = compile({ name: "s", plan, parts: [{ circle: [0, 0, 40], h: 30 }] });
      return c.paths.length === 2 && c.paths[0].d.startsWith("M");
    }],
    ["dik düzlem (xz) derlenir", () => compile({ name: "e", plan, parts: [{ rect: [0, 0, 60, 40], plane: "xz", at: 10, h: 4 }] }).paths.length === 2],
    ["SVG'de sabit renk yok, currentColor var", () => {
      const s = toSvg(compile(good), { animate: true });
      return s.includes('stroke="currentColor"') && !/#[0-9a-f]{3,8}\b/i.test(s) && !/rgb\(/.test(s);
    }],
    ["hareket azaltmada durağan", () => toSvg(compile(good), { animate: true }).includes("prefers-reduced-motion:reduce")],
    ["varsayılan süs, etiketle görüntü", () => toSvg(compile(good)).includes('aria-hidden="true"') && toSvg(compile(good), { label: "Kutu" }).includes('role="img"')],
    ["aynı girdi aynı çıktı", () => toSvg(compile(good)) === toSvg(compile(JSON.parse(JSON.stringify(good))))],
    ["zamanlama: sonraki yol öncekinin %85'inde başlar", () => {
      const t = schedule([{ len: 100 }, { len: 100 }], 1000);
      return t[1].delay === Math.round(t[0].dur * INK.overlap);
    }],
  ];
  let failed = 0;
  for (const [name, fn] of cases) {
    let ok = false;
    try { ok = fn(); } catch (e) { ok = false; console.error(`  hata: ${e.message}`); }
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${name}`);
  }
  console.log(failed ? `\n${failed}/${cases.length} kural kırık` : `\n${cases.length} kural geçti`);
  process.exit(failed ? 1 : 0);
}

// ---------------------------------------------------------------------------
// Komut satırı
// ---------------------------------------------------------------------------

const isMain = process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]));
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) selfTest();
  const flag = (k) => args.includes(k);
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  const consumed = new Set([value("--out"), value("--sheet"), value("--sync")].filter(Boolean));
  const files = args.filter((a) => !a.startsWith("--") && !consumed.has(a));
  if (!files.length) {
    console.error("kullanım: node draw.mjs <cizim.json...> [--out a.svg | --animate | --sheet set.html | --tsx | --json | --check] · --self-test");
    process.exit(2);
  }
  const specs = files.map((f) => ({ file: f, spec: JSON.parse(readFileSync(f, "utf8")) }));
  let bad = 0;
  for (const { file, spec } of specs) {
    const { errors, warnings } = validate(spec);
    for (const e of errors) console.error(`✗ ${file}: ${e}`);
    for (const w of warnings) console.error(`? ${file}: ${w}`);
    if (errors.length) bad++;
  }
  if (bad) process.exit(1);
  if (flag("--check")) { console.error(`${specs.length} çizim geçerli`); process.exit(0); }
  const arts = specs.map(({ spec }) => compile(spec));
  let out;
  if (value("--sheet")) { writeFileSync(value("--sheet"), toSheet(arts)); console.error(`set → ${value("--sheet")}`); process.exit(0); }
  if (value("--sync")) {
    // Bileşendeki ÜRETİLDİ satırından `} as const …;` satırına kadarki blok.
    const file = value("--sync"), text = readFileSync(file, "utf8");
    const re = /\/\/ ÜRETİLDİ — elle düzenleme: [^\n]*draw\.mjs[^\n]*\n[\s\S]*?\n\} as const satisfies Record<string, ArtData>;\n/;
    if (!re.test(text)) { console.error(`✗ ${file}: üretilmiş blok bulunamadı`); process.exit(1); }
    const next = text.replace(re, toTsx(arts));
    if (flag("--stale")) { const same = next === text; console.error(same ? `${file}: güncel` : `✗ ${file}: bayat, --sync ile yenile`); process.exit(same ? 0 : 1); }
    writeFileSync(file, next);
    console.error(`${file}: ${arts.length} çizim yazıldı`);
    process.exit(0);
  }
  if (flag("--tsx")) out = toTsx(arts);
  else if (flag("--json")) out = JSON.stringify(arts.length === 1 ? arts[0] : arts, null, 2);
  else out = arts.map((a) => toSvg(a, { animate: flag("--animate") })).join("\n");
  if (value("--out")) writeFileSync(value("--out"), out);
  else process.stdout.write(out + "\n");
}
