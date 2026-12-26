#!/usr/bin/env node
/**
 * system-pulse: how the library lives in real projects.
 *
 *   npm run pulse -- <project dir...>        [--json]
 *   npm run pulse -- --self-test
 *
 * audit-project.sh asks "is a rule broken"; this asks "where did a project walk around the
 * library". Four answers per project: a copy as it is today, a copy of an older version, a copy the
 * project edited, and a part written by hand although the library has one. The same detour
 * in two projects is probably a gap in the library, not a mistake in the projects.
 *
 * Reads only, writes nothing: project names never enter this public repository by themselves.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { walk } from './impact.mjs'
import { kebab, rewriteClasses } from './lib/emit.mjs'
import { REPO, SNIPPETS_UI, TEMPLATE, parseImports, stripComments, toPosix } from './lib/ui-graph.mjs'

/** Written the way the installer writes it, so an install is not an edit. */
const code = (src) => rewriteClasses(stripComments(src).replace(/\{\s*\}/g, ''))

/** Lines that carry code. */
export const lines = (src) => code(src).split('\n').map((l) => l.trim()).filter((l) => /\w/.test(l))

/** Only what a formatter leaves alone: no spaces, quote style, commas, semicolons or wrapping brackets. */
const squeeze = (text) => text.replace(/['`]/g, '"').replace(/[\s;,(){}]/g, '')

/** Lines of `a` whose code is nowhere in `b`, however `b` is wrapped. */
export function minus(a, b) {
  const all = squeeze(code(b))
  return lines(a).filter((l) => !all.includes(squeeze(l)))
}

/** `versions` newest first. */
export function compare(copy, versions) {
  let best = null
  versions.forEach((source, age) => {
    const added = minus(copy, source)
    const removed = minus(source, copy)
    const cost = added.length + removed.length
    if (!best || cost < best.cost) best = { cost, age, added, removed }
  })
  return { ...best, state: best.cost ? 'edited' : best.age ? 'older' : 'same' }
}

/** `ConfirmInline` and `inline-confirm` are the same idea in another order. */
export const idea = (name) => kebab(name).split('-').sort().join('-')

function versionsOf(file) {
  const rel = toPosix(relative(REPO, file))
  const git = (...args) => execFileSync('git', args, { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] })
  const out = [readFileSync(file, 'utf8')]
  for (const hash of git('log', '--format=%H', '--', rel).split('\n').filter(Boolean)) {
    try {
      const old = git('show', `${hash}:${rel}`)
      if (old !== out.at(-1)) out.push(old)
    } catch {
      /* The commit that deleted or moved it. */
    }
  }
  return out
}

function library() {
  const own = walk(SNIPPETS_UI).filter((f) => f.endsWith('.tsx'))
  return new Map([...walk(join(TEMPLATE, 'components/ui')).filter((f) => f.endsWith('.tsx')), ...own].map((f) => [basename(f, '.tsx'), f]))
}

export function pulse(project, lib = library()) {
  const root = existsSync(join(project, 'src')) ? join(project, 'src') : project
  const files = walk(root).filter((f) => f.endsWith('.tsx'))
  const uses = new Map()
  let fromPackage = 0
  for (const file of files) {
    for (const { spec } of parseImports(readFileSync(file, 'utf8'))) {
      if (spec.startsWith('@ahmetakyapi/ui')) fromPackage++
      else if (/^[@.~]/.test(spec)) uses.set(basename(spec), (uses.get(basename(spec)) ?? 0) + 1)
    }
  }
  const ideas = new Map([...lib.keys()].map((n) => [idea(n), n]))
  const copies = []
  const own = []
  for (const file of files.filter((f) => f.includes('/components/'))) {
    const name = basename(file, '.tsx')
    const at = toPosix(relative(project, file))
    const twin = lib.get(name)
    const diff = twin && file.includes('/components/ui/') ? compare(readFileSync(file, 'utf8'), versionsOf(twin)) : null
    // Same name, other code: the project wrote its own.
    const share = diff ? diff.added.length / Math.max(1, lines(readFileSync(file, 'utf8')).length) : 1
    if (diff && share < 0.5) copies.push({ name, at, uses: uses.get(name) ?? 0, state: diff.state, age: diff.age, added: diff.added, removed: diff.removed })
    else if (ideas.has(idea(name))) own.push({ name, at, uses: uses.get(name) ?? 0, library: ideas.get(idea(name)) })
  }
  return { project: basename(resolve(project)), files: files.length, fromPackage, copies, own }
}

/** The same detour in two projects or more. */
export function gaps(reports) {
  const seen = new Map()
  for (const r of reports) for (const n of new Set([...r.copies.filter((c) => c.state === 'edited').map((c) => c.name), ...r.own.map((o) => o.library)])) seen.set(n, [...(seen.get(n) ?? []), r.project])
  return [...seen].filter(([, projects]) => projects.length > 1).map(([name, projects]) => ({ name, projects }))
}

function print(reports) {
  for (const r of reports) {
    console.log(`\n${r.project}  (${r.files} dosya${r.fromPackage ? `, paketten ${r.fromPackage} içe aktarma` : ''})`)
    const of = (state) => r.copies.filter((c) => c.state === state)
    if (!r.copies.length && !r.own.length) console.log('  Kütüphaneden iz yok.')
    if (of('same').length) console.log(`  Güncel kopya      ${of('same').map((c) => c.name).join(', ')}`)
    for (const c of of('older')) console.log(`  Eski sürüm        ${c.name}: ${c.age} sürüm geride, değiştirilmemiş; güvenle yenilenir`)
    for (const c of of('edited')) {
      console.log(`  Değiştirilmiş     ${c.name}: +${c.added.length} −${c.removed.length} satır${c.age ? `, ${c.age} sürüm geriden` : ''}`)
      for (const line of c.added.filter((l) => l.length > 12).slice(0, 2)) console.log(`                      + ${line.slice(0, 96)}`)
    }
    for (const o of r.own) console.log(`  Kendi yazmış      ${o.at} (${o.uses} yerde), kütüphanede ${o.library} var`)
    const idle = r.copies.filter((c) => !c.uses)
    if (idle.length) console.log(`  Kullanılmayan     ${idle.map((c) => c.name).join(', ')}`)
  }
  const list = gaps(reports)
  console.log(list.length ? '\nBirden çok projede aynı sapma: kütüphanenin eksiği olabilir' : '\nBirden çok projede tekrar eden sapma yok.')
  for (const g of list) console.log(`  ${g.name}: ${g.projects.join(', ')}`)
  if (reports.some((r) => r.own.length || r.copies.some((c) => c.state === 'edited'))) console.log('\nHer sapma için sor: neden kütüphanedeki yetmedi? Cevap ya bir prop, ya yeni bir varyant, ya da "böyle kalsın".')
}

function selfTest() {
  const now = 'const a = 1\nconst b = 2\nconst c = 3'
  const old = 'const a = 1\nconst b = 2'
  assert.equal(compare(now, [now, old]).state, 'same')
  assert.equal(compare(`/** note */\n${now}\n`, [now, old]).state, 'same', 'comments and blank lines are not edits')
  assert.equal(compare('f({\n  a,\n  b,\n});', ['f({ a, b })']).state, 'same', 'a formatter is not an edit')
  assert.equal(compare('<Tag\n  a="1"\n  b\n/>', ['<Tag a="1" b />']).state, 'same', 'a wrapped tag is not an edit')
  assert.deepEqual([compare(old, [now, old]).state, compare(old, [now, old]).age], ['older', 1])
  const edited = compare(`${old}\nconst mine = 4`, [now, old])
  assert.deepEqual([edited.state, edited.age, edited.added], ['edited', 1, ['const mine = 4']], 'measured against the version it came from')
  assert.equal(compare('<i className="rounded-(--ds-radius-md)" />', ['<i className="rounded-md" />']).state, 'same', 'the installer rewrites classes')
  assert.equal(idea('ConfirmInline'), idea('inline-confirm'))
  const report = (project, own) => ({ project, copies: [], own: own.map((library) => ({ library })) })
  assert.deepEqual(gaps([report('a', ['slider', 'kbd']), report('b', ['slider'])]), [{ name: 'slider', projects: ['a', 'b'] }])
  console.log('✓ system-pulse self-test')
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) return selfTest()
  const dirs = args.filter((a) => !a.startsWith('--'))
  const missing = dirs.filter((d) => !existsSync(d) || !statSync(d).isDirectory())
  if (!dirs.length || missing.length) {
    console.error(missing.length ? `✗ Klasör yok: ${missing.join(', ')}` : 'Kullanım: npm run pulse -- <proje klasörü...> [--json]')
    process.exit(1)
  }
  const lib = library()
  const reports = dirs.map((d) => pulse(d, lib))
  if (args.includes('--json')) console.log(JSON.stringify({ reports, gaps: gaps(reports) }))
  else print(reports)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
