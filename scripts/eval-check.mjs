#!/usr/bin/env node
// Eval'in betikle olculebilen kontrolleri (yasak kalip, sayi korunumu, uzunluk).
// Model hakemin isi grader.md'de; bu betik ucuz ve kesin olani yapar.
//
// Kullanim:
//   node scripts/eval-check.mjs <eval-dizini> --self-test
//       Her ornekte great.md TUM kontrollerden gecmeli; input.md en az birine
//       takilmali (notes.md'de "tür: koru" yazan ornek haric: o zaten iyi metin,
//       girdisi de gecmeli). Kontrolu yakalamayan desen burada kirilir.
//   node scripts/eval-check.mjs <eval-dizini> <ornek-dizini> <cikti-dosyasi>
//       Tek ciktiyi o ornegin girdisine gore denetler; JSON basar, kalirsa exit 1.
//
// Ornek yapisi: <ornek>/input.md (## Bağlam + ## Metin), great.md, notes.md
// Ayar: <eval-dizini>/eval.json → checks { forbidden[], preserveNumbers, maxLengthRatio }
//
// checks.mode "answer": cikti girdinin duzeltilmisi degil, verilen isin CEVABI
// (rapor, kod, karar). Kirli ornek girdi degil <ornek>/bad.md'dir; beklenen ve
// yasak kaliplar eval.json (hepsi) ile <ornek>/expect.json (o ornek) { must[], mustNot[] }
// listelerinden gelir. Oz-sinamada great.md hepsinden gecer, bad.md en az birine takilir.

import fs from 'node:fs'
import path from 'node:path'

const [evalDir, ...rest] = process.argv.slice(2)
if (!evalDir) {
  console.error('kullanim: node scripts/eval-check.mjs <eval-dizini> (--self-test | <ornek> <cikti>)')
  process.exit(2)
}

const config = JSON.parse(fs.readFileSync(path.join(evalDir, 'eval.json'), 'utf8'))
const checks = config.checks ?? {}
const forbidden = (checks.forbidden ?? []).map((f) => ({
  id: f.id,
  // Turkce harfler \b ile calismaz (ç, ş, ü kelime karakteri sayilmaz): harf
  // olmayan bir karakterden sonra baslayan kok aranir, ekler serbest.
  re: new RegExp(`(?<!\\p{L})(?:${f.re})`, 'iu'),
}))

const NUMBER_RE = /\d+(?:[.,]\d+)?/g
// Turkce yazimda 10'a kadar sayilar yaziyla yazilabilir ("4 kez" -> "dort kez"):
// kaynaktaki 2-10 arasi tam sayi ciktida rakam YA DA kelime olarak bulunursa korunmus sayilir.
// 0 ve 1 haric: "bir" belirsiz artikel olarak her metinde gecer, kaybolan "1"i gizlerdi.
const NUMBER_WORDS = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on']
function numberKept(n, outSet, outputText) {
  if (outSet.has(n)) return true
  if (!/^\d+$/.test(n) || Number(n) < 2 || Number(n) > 10) return false
  return new RegExp(`(?<!\\p{L})${NUMBER_WORDS[Number(n)]}(?!\\p{L})`, 'iu').test(outputText)
}
const PICTO_RE = /\p{Extended_Pictographic}/u

const answerMode = checks.mode === 'answer'

function evaluateAnswer(dir, outputText) {
  const file = path.join(dir, 'expect.json')
  const own = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  const failures = []
  for (const rule of [...(checks.must ?? []), ...(own.must ?? [])]) {
    if (!new RegExp(rule.re, 'imu').test(outputText)) failures.push(`eksik:${rule.id}`)
  }
  for (const rule of [...(checks.mustNot ?? []), ...(own.mustNot ?? [])]) {
    const hit = outputText.match(new RegExp(rule.re, 'imu'))
    if (hit) failures.push(`yasak:${rule.id} ("${hit[0]}")`)
  }
  if (checks.maxLength && outputText.length > checks.maxLength) failures.push(`uzunluk:${outputText.length}`)
  return failures
}

function metinOf(inputText) {
  const m = inputText.match(/##\s*Metin\s*\n([\s\S]*)$/)
  return (m ? m[1] : inputText).trim()
}

function evaluate(sourceText, outputText) {
  const failures = []
  for (const f of forbidden) {
    const hit = outputText.match(f.re)
    if (hit) failures.push(`yasak:${f.id} ("${hit[0]}")`)
  }
  if (checks.noEmoji && PICTO_RE.test(outputText)) failures.push('emoji')
  if (checks.preserveNumbers) {
    const out = new Set(outputText.match(NUMBER_RE) ?? [])
    for (const n of new Set(sourceText.match(NUMBER_RE) ?? [])) {
      if (!numberKept(n, out, outputText)) failures.push(`sayi-kayboldu:${n}`)
    }
  }
  if (checks.maxLengthRatio && sourceText.length > 0) {
    const ratio = outputText.length / sourceText.length
    if (ratio > checks.maxLengthRatio) failures.push(`uzunluk:${ratio.toFixed(2)}x`)
  }
  return failures
}

function caseDirs(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((d) => fs.statSync(path.join(dir, d)).isDirectory()).map((d) => path.join(dir, d))
}

if (rest[0] === '--self-test') {
  const all = [...caseDirs(path.join(evalDir, 'cases')), ...caseDirs(path.join(evalDir, 'holdout'))]
  const problems = []
  for (const c of all) {
    for (const f of ['input.md', 'great.md', 'notes.md', ...(answerMode ? ['bad.md', 'expect.json'] : [])]) {
      if (!fs.existsSync(path.join(c, f))) problems.push(`${c}: ${f} yok`)
    }
    if (problems.length) continue
    const great = fs.readFileSync(path.join(c, 'great.md'), 'utf8')
    if (answerMode) {
      const good = evaluateAnswer(c, great)
      if (good.length) problems.push(`${c}: great.md kontrolden gecmiyor → ${good.join(', ')}`)
      if (!evaluateAnswer(c, fs.readFileSync(path.join(c, 'bad.md'), 'utf8')).length) problems.push(`${c}: bad.md hicbir kontrole takilmiyor`)
      continue
    }
    const source = metinOf(fs.readFileSync(path.join(c, 'input.md'), 'utf8'))
    const keep = /^tür:\s*koru/m.test(fs.readFileSync(path.join(c, 'notes.md'), 'utf8'))
    const g = evaluate(source, great)
    if (g.length) problems.push(`${c}: great.md kontrolden gecmiyor → ${g.join(', ')}`)
    const i = evaluate(source, source)
    if (keep && i.length) problems.push(`${c}: "koru" ornegi girdisi kontrole takiliyor → ${i.join(', ')}`)
    if (!keep && !i.length) problems.push(`${c}: girdi hicbir kontrole takilmiyor (kontrol eksik ya da ornek "tür: koru" olmali)`)
  }
  const cases = caseDirs(path.join(evalDir, 'cases')).length
  const holdout = caseDirs(path.join(evalDir, 'holdout')).length
  if (problems.length) {
    console.error(`FAIL ${evalDir}\n  - ${problems.join('\n  - ')}`)
    process.exit(1)
  }
  console.log(`PASS ${evalDir}: ${cases} ornek + ${holdout} saklı; great.md hepsinde temiz, kirli girdiler yakalaniyor`)
  process.exit(0)
}

const [caseDir, outputFile] = rest
if (!caseDir || !outputFile) {
  console.error('kullanim: node scripts/eval-check.mjs <eval-dizini> <ornek-dizini> <cikti-dosyasi>')
  process.exit(2)
}
// Kisa ad ("03-ui-labels") verilince ornegin kendi kurallari hic yuklenmez ve
// cevap bos yere "gecti" gorunurdu; yanlis yol bir sonuc degil, hatadir.
if (!fs.existsSync(path.join(caseDir, 'input.md'))) {
  console.error(`ornek bulunamadi: ${caseDir}/input.md (tam yol ver: evals/<ad>/cases/<ornek>)`)
  process.exit(2)
}
const output = fs.readFileSync(outputFile, 'utf8')
const failures = answerMode
  ? evaluateAnswer(caseDir, output)
  : evaluate(metinOf(fs.readFileSync(path.join(caseDir, 'input.md'), 'utf8')), output)
console.log(JSON.stringify({ case: path.basename(caseDir), pass: failures.length === 0, failures }))
process.exit(failures.length ? 1 : 0)
