#!/usr/bin/env node
// pick-direction.mjs davranis testi: puanlama, son-5 dislamasi, kayit ayristirma.
// Kullanim: node scripts/test-pick-direction.mjs   (npm run verify:direction)
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCatalog, parseLog, recentDirections, score, normalizeAnswers } from "./pick-direction.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dirs = parseCatalog(readFileSync(join(root, "knowledge/design-directions.md"), "utf8"));
let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`  ✅ ${name}`); };

t("katalog en az 8 yon ve benzersiz kimlik tasir", () => {
  assert.ok(dirs.length >= 8);
  assert.equal(new Set(dirs.map((d) => d.id)).size, dirs.length);
});
t("oyun sektoru oyuncul-canli'yi one cikarir", () => {
  const best = dirs.map((d) => ({ id: d.id, ...score(d, { sektor: ["oyun"] }) })).sort((a, b) => b.total - a.total)[0];
  assert.equal(best.id, "oyuncul-canli");
});
t("enerji + yuksek yogunluk veri-yogun'u one cikarir", () => {
  const best = dirs.map((d) => ({ id: d.id, ...score(d, { sektor: ["enerji"], yogunluk: ["yuksek"], kitle: ["uzman"] }) })).sort((a, b) => b.total - a.total)[0];
  assert.equal(best.id, "veri-yogun");
});
t("kayit ayristirma: yorum satiri ve baslik sayilmaz", () => {
  const rows = parseLog("| Tarih | Proje | Yön | Palet | Hero | Kabuk | Not |\n|---|---|---|---|---|---|---|\n| 2026-01 | A | veri-yogun | s | h | k | n |\n<!--\n| 2026-02 | B | luks-minimal | s | h | k | n |\n-->");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].direction, "veri-yogun");
});
t("son 5 yon dislanir, '—' sayilmaz", () => {
  const mk = (d) => ({ direction: d });
  const rows = ["—", "a", "b", "c", "d", "e", "f"].map(mk);
  assert.deepEqual(recentDirections(rows), ["b", "c", "d", "e", "f"]);
});
t("es adlar katalog degerine cevrilir", () => {
  assert.deepEqual(normalizeAnswers(dirs, { tema: ["light", "dark"], tur: ["app"] }), { tema: ["acik", "koyu"], tur: ["uygulama"] });
});
t("bilinmeyen deger izinli listeyle reddedilir", () => {
  assert.throws(() => normalizeAnswers(dirs, { sektor: ["zzz"] }), /--sector: bilinmeyen deger 'zzz'\. Izinli: .*enerji/);
});
const cli = (...args) => spawnSync(process.execPath, [join(root, "scripts/pick-direction.mjs"), ...args], { encoding: "utf8" });
t("CLI bilinmeyen degerde 2 ile cikar ve aday basmaz", () => {
  const r = cli("--sector", "zzz", "--theme", "light", "--kind", "app");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Izinli/);
  assert.equal(r.stdout, "");
});
t("CLI es adlarla aday dondurur", () => {
  const r = cli("--theme", "dark", "--kind", "app", "--json");
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).candidates.length, 3);
});
t("CLI puan alan aday yoksa soyler ve 1 ile cikar", () => {
  // Every direction tagged with this sector is in the recent log window.
  const recent = recentDirections(parseLog(readFileSync(join(root, "knowledge/direction-log.md"), "utf8")));
  const sector = dirs.flatMap((d) => d.tags.sektor).find((s) => dirs.every((d) => !d.tags.sektor.includes(s) || recent.includes(d.id)));
  assert.ok(sector, "no sector is exclusive to recently used directions");
  const r = cli("--sector", sector);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Eslesme yok/);
  assert.equal(JSON.parse(cli("--sector", sector, "--json").stdout).matched, false);
});
console.log(`  ── ${n} pick-direction testi gecti`);
