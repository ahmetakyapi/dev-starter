#!/usr/bin/env node
// Telefon taramasi (2026-12-18, sahibinin istegi: "bu detaylari bul, kullaniciya hicbir sey
// eksik hissettirmesin"). Belge sayfalarinda listelenen her hikayeyi telefon genisliginde
// acar ve olcer: yatay tasma (tasan oge), hata veren hikaye, 24 px altindaki dokunma hedefi.
// Dokunma olcusu WCAG 2.5.8: gorunmez ::before/::after buyutmesi sayilir, cumle ici baglanti
// muaf, aralik istisnasi uygulanir (hedefin merkezindeki 24 px daire baska hedefe degmiyorsa
// gecer), modal aciksa yalniz modalin ici sayilir. Ayni olcu "Mobil" gorunumundeki
// "Telefonda Olculen" kartinda da var (.storybook/install-block.tsx → audit).
//
// Kullanim: npm run scan:touch [-- --url http://localhost:6006] [--width 390] [--strict]
// Calisan Storybook ve Playwright ister; ag istemez. ~5 dk (1000+ hikaye, 6 sekme).

import { chromium } from "playwright";

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i === -1 ? d : (args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true); };
const base = String(flag("url", "http://localhost:6006")).replace(/\/$/, "");
const width = Number(flag("width", 390));
const strict = Boolean(flag("strict", false));

await (async () => {
  const idx = await (await fetch(`${base}/index.json`)).json();
  const ids = Object.values(idx.entries).filter(e => e.type === 'story' && e.tags.includes('autodocs') && !e.tags.includes('!autodocs')).map(e => e.id);
  // Bulut kabında Storybook Playwright sürümüne uyan tarayıcı yoksa: SB_CHROMIUM=/opt/pw-browsers/chromium
  const b = await chromium.launch(process.env.SB_CHROMIUM ? { executablePath: process.env.SB_CHROMIUM } : {});
  const out = [];
  let i = 0;
  const worker = async () => {
    const p = await b.newPage({ viewport: { width, height: 794 } });
    while (i < ids.length) {
      const id = ids[i++];
      try {
        await p.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { timeout: 30000 });
        await p.waitForFunction(() => document.body.classList.contains('sb-show-main') || document.body.classList.contains('sb-show-errordisplay'), null, { timeout: 15000 }).catch(() => {});
        // Long pages mount their parts near the viewport; this event mounts them all (stories/_lib/near.tsx).
        await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
        await p.waitForTimeout(900);
        const r = await p.evaluate(() => {
          const doc = document, win = window;
          const err = doc.body.classList.contains('sb-show-errordisplay');
          const root = doc.documentElement;
          const overflow = Math.max(0, root.scrollWidth - root.clientWidth);
          // taşan öğeyi bul
          let culprit = '';
          if (overflow > 1) {
            for (const el of doc.querySelectorAll('#storybook-root *')) {
              const r = el.getBoundingClientRect();
              if (r.right > root.clientWidth + 1 && r.width > 0) { const cs=getComputedStyle(el); if (cs.position==='fixed') continue; culprit = el.tagName + '.' + String(el.className).slice(0, 80); break; }
            }
          }
          const hit = (el, r) => {
            let w = r.width, h = r.height;
            for (const ps of ['::before', '::after']) {
              const s = win.getComputedStyle(el, ps);
              if (s.content === 'none' || s.position !== 'absolute') continue;
              const positioned = win.getComputedStyle(el).position !== 'static';
              let holder = positioned ? el : el.parentElement;
              while (holder && !positioned && win.getComputedStyle(holder).position === 'static') holder = holder.parentElement;
              const base = holder ? holder.getBoundingClientRect() : r;
              const px = v => v.endsWith('px') ? parseFloat(v) : NaN;
              const [t, rt, bt, l] = [px(s.top), px(s.right), px(s.bottom), px(s.left)];
              if ([t, rt, bt, l].some(Number.isNaN)) continue;
              w = Math.max(w, base.width - l - rt); h = Math.max(h, base.height - t - bt);
            }
            return Math.round(Math.min(w, h));
          };
          const small = []; const all = [];
          doc.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [role="menuitem"]').forEach(el => {
            const modal = doc.querySelector('[aria-modal="true"], dialog[open]:modal');
            if (el.closest('[inert], [aria-hidden="true"]') || (modal && !modal.contains(el))) return;
            if (el.matches('a') && getComputedStyle(el).display === 'inline') return;
            const t = el.matches('input') && el.closest('label') ? el.closest('label') : el;
            const r = t.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
            const cs = getComputedStyle(t); if (cs.visibility === 'hidden' || cs.opacity === '0') return;
            const s = hit(t, r);
            all.push({ r, s, name: (el.getAttribute('aria-label') || el.textContent || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 30) });
          });
          // WCAG 2.5.8 aralık istisnası: 24 px altı hedefin merkezindeki 24 px çaplı daire başka hedefe değmiyorsa geçer.
          const near = (a, b) => { const cx = a.r.left + a.r.width / 2, cy = a.r.top + a.r.height / 2; const dx = Math.max(b.r.left - cx, 0, cx - b.r.right), dy = Math.max(b.r.top - cy, 0, cy - b.r.bottom); return Math.hypot(dx, dy) < 12; };
          for (const a of all) if (a.s < 24 && all.some(b => b !== a && !(b.r.left===a.r.left&&b.r.top===a.r.top) && near(a, b))) small.push(a.s + ':' + a.name);
          const rootEl = doc.getElementById('storybook-root');
          const rootH = Math.ceil(rootEl.getBoundingClientRect().height);
          return { err, overflow, culprit, small: small.slice(0, 6), nSmall: small.length, rootH, vb: Math.abs(rootH - innerHeight) <= 1, inner: root.scrollHeight };
        });
        out.push({ id, ...r });
      } catch (e) { out.push({ id, fail: String(e).slice(0, 100) }); }
    }
    await p.close();
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  const bad = out.filter(o => o.fail || o.err || o.overflow > 1 || o.nSmall);
  for (const o of bad) {
    if (o.fail || o.err) console.log(`HATA       ${o.id} ${o.fail ?? "hikaye hata verdi"}`);
    if (o.overflow > 1) console.log(`TASMA      ${o.id} ${o.overflow} px (${o.culprit})`);
    if (o.nSmall) console.log(`DOKUNMA    ${o.id} ${o.nSmall} hedef 24 px altinda: ${o.small.join(" · ")}`);
  }
  console.log(`\n${out.length} hikaye, ${bad.length} bulgu (genislik ${width} px)`);
  await b.close();
  if (bad.length && strict) process.exit(1);
})();
