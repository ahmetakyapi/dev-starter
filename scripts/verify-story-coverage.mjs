#!/usr/bin/env node
/**
 * verify-story-coverage — her snippet iki vitrinde de kullanılıyor mu?
 *
 *   node scripts/verify-story-coverage.mjs   # npm run verify:coverage (ci:local)
 *
 * Storybook'un iki kapsam testinin TARAYICISIZ aynası (aynı kural, aynı kaynaklar):
 *   1. Pusula örnek uygulaması: storybook/stories/showcase/_*.tsx
 *      (Coverage.stories.tsx → "Kapsam Tablosu", %100 bekler)
 *   2. Her Şey Bir Arada: storybook/stories/flagship/*.tsx
 *      (AllInOne.stories.tsx → COVERED === TOTAL)
 * Bir bileşen `snippets/ui/`e eklenip bu sayfalara yerleştirilmezse CI'ın
 * "Storybook Tests" işi kırılır; o iş ~4 dakika ve gerçek Chromium ister, ci:local
 * varsayılanda koşmaz. 8 Aralık 2026: beş bileşen yalnız Her Şey Bir Arada'ya
 * kondu, Pusula'ya konmadı, main'de CI kırıldı (mistakes.md). Bu betik aynı
 * hatayı saniyede yakalar.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const SNIPPETS = readdirSync(join(ROOT, 'snippets/ui'))
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.replace(/\.tsx$/, ''))

function imported(dir, filter) {
  const used = new Set()
  for (const f of readdirSync(join(ROOT, dir)).filter(filter)) {
    const text = readFileSync(join(ROOT, dir, f), 'utf8')
    for (const m of text.matchAll(/from\s+["']@\/components\/ui\/([\w-]+)["']/g)) used.add(m[1])
  }
  return used
}

const SETS = [
  { name: 'Pusula (showcase/_*.tsx)', used: imported('storybook/stories/showcase', (f) => /^_.*\.tsx$/.test(f)) },
  { name: 'Her Şey Bir Arada (amiral/*.tsx)', used: imported('storybook/stories/flagship', (f) => f.endsWith('.tsx')) },
]

let failed = false
for (const { name, used } of SETS) {
  const missing = SNIPPETS.filter((s) => !used.has(s))
  if (missing.length) {
    failed = true
    console.error(`✗ ${name}: ${SNIPPETS.length - missing.length}/${SNIPPETS.length}, eksik: ${missing.join(', ')}`)
    console.error('  → bileşeni o sayfada GERÇEK bir yerde kullan (yalnız içe aktarmak yetmez; kuyu ya da bölüm).')
  } else {
    console.log(`✓ ${name}: ${SNIPPETS.length}/${SNIPPETS.length}`)
  }
}
process.exit(failed ? 1 : 0)
