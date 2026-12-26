#!/usr/bin/env node
/**
 * impact: what a change reaches, before it is made.
 *
 *   npm run impact -- button date-picker          a library component or template part, by name
 *   npm run impact -- templates/landing/lib/motion.ts
 *   npm run impact -- --shadow-raised             a design token: who names it
 *   npm run impact -- --changed                   everything that differs from origin/main
 *   ... --projects <dir> <dir>                    also: which project holds a copy of it
 *   ... --json | --self-test
 *
 * Follows the same import rules as the installer (lib/ui-graph.mjs), backwards. It reads
 * source, so a component reached only through a string is not seen.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadCatalog } from './lib/blocks.mjs'
import { REPO, SNIPPETS_UI, STORIES, TEMPLATE, parseImports, resolveSpecifier, stripComments, toPosix } from './lib/ui-graph.mjs'

const SKIP = new Set(['node_modules', '.next', 'public', 'demos', 'tests'])
const CODE = /\.(tsx?|css)$/

export function walk(dir, skip = SKIP) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? (skip.has(d.name) || d.name.startsWith('.') ? [] : walk(join(dir, d.name), skip)) : CODE.test(d.name) ? [join(dir, d.name)] : [],
  )
}

/** file → files that import it. */
export function dependents(files, read = (f) => readFileSync(f, 'utf8'), resolveSpec = resolveSpecifier) {
  const back = new Map()
  for (const file of files) {
    if (file.endsWith('.css')) continue
    for (const { spec } of parseImports(read(file))) {
      const hit = resolveSpec(spec, file)
      if (hit?.kind !== 'file' || hit.file === file) continue
      if (!back.has(hit.file)) back.set(hit.file, new Set())
      back.get(hit.file).add(file)
    }
  }
  return back
}

/** Everything reached from `starts`, with the number of steps to it. */
export function reach(back, starts) {
  const steps = new Map(starts.map((f) => [f, 0]))
  const queue = [...starts]
  while (queue.length) {
    const file = queue.shift()
    for (const next of back.get(file) ?? []) {
      if (steps.has(next)) continue
      steps.set(next, steps.get(file) + 1)
      queue.push(next)
    }
  }
  return steps
}

/** Files that name a token: `var(--x)`, or a class made from it (`--shadow-raised` → `shadow-raised`). */
export function namesToken(source, token) {
  const bare = token.replace(/^--/, '').replace(/^color-/, '')
  const esc = bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const code = stripComments(source)
  return new RegExp(`var\\(${token}[,)]`).test(code) || new RegExp(`(?<![\\w-])(?:(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|divide|accent|caret)-)?${esc}(?![\\w-])`).test([...code.matchAll(/(["'`])(?:(?!\1)[^\\]|\\.)*\1/g)].map((m) => m[0]).join(' '))
}

function find(name) {
  const direct = resolve(REPO, name)
  if (/[/\\]/.test(name) && existsSync(direct)) return [direct]
  const hits = [join(SNIPPETS_UI, `${name}.tsx`), join(TEMPLATE, 'components/ui', `${name}.tsx`)].filter((f) => existsSync(f) && readdirSync(resolve(f, '..')).includes(basename(f)))
  return hits.length ? hits : walk(TEMPLATE).filter((f) => basename(f).replace(CODE, '') === name)
}

/** Same rule as CI: what this branch changed, committed or not. */
function changed() {
  const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean)
  const base = git('merge-base', 'HEAD', 'origin/main')[0]
  return [...new Set([...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')])].map((f) => join(REPO, f)).filter((f) => CODE.test(f) && existsSync(f))
}

/** The library file as it lies in a project, if it does. */
const copyIn = (project, name) => ['components/ui', 'src/components/ui'].map((d) => join(project, d, name)).find((f) => existsSync(f))

export async function impact(starts, { projects = [], token } = {}) {
  const files = [...walk(SNIPPETS_UI), ...walk(TEMPLATE), ...walk(STORIES)]
  const from = token ? files.filter((f) => f.endsWith('.tsx') && namesToken(readFileSync(f, 'utf8'), token)) : starts
  const steps = reach(dependents(files), from)
  const rel = (f) => toPosix(relative(REPO, f))
  const reached = [...steps].filter(([f]) => token || !starts.includes(f))
  const pick = (test) => reached.filter(([f]) => test(rel(f))).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map(([f, n]) => ({ file: rel(f), steps: n }))
  const { EXAMPLES } = await loadCatalog()
  const kit = join(REPO, 'packages/@ahmet/ui/src/kit')
  return {
    components: pick((f) => f.startsWith('snippets/ui/')),
    template: pick((f) => f.startsWith('templates/')),
    stories: pick((f) => f.endsWith('.stories.tsx')),
    examples: EXAMPLES.filter((e) => steps.has(join(REPO, e.source.file))).map((e) => ({ id: e.id, name: e.name, steps: steps.get(join(REPO, e.source.file)) })),
    published: token ? [] : from.map((f) => basename(f)).filter((n, i) => from[i].startsWith(SNIPPETS_UI) && existsSync(join(kit, n))),
    projects: projects.map((p) => ({ project: basename(resolve(p)), copies: from.map((f) => basename(f)).filter((n) => copyIn(p, n)) })).filter((p) => p.copies.length),
  }
}

function print(label, starts, r) {
  const list = (items, n = 8) => items.slice(0, n).join(', ') + (items.length > n ? ` … +${items.length - n}` : '')
  const name = (x) => basename(x.file).replace(/(\.stories)?\.tsx?$/, '')
  const total = r.components.length + r.examples.length + r.template.length
  console.log(`\n${label}`)
  if (!total && !r.stories.length) return console.log('  Kullanan yok: değişiklik yalnız kendisini etkiler.')
  const near = r.components.filter((c) => c.steps <= 1)
  if (r.components.length) console.log(`  Bileşen   ${r.components.length}  (doğrudan ${near.length}: ${list(near.map(name))})`)
  if (r.examples.length) console.log(`  Örnek     ${r.examples.length}  ${list(r.examples.map((e) => e.name))}`)
  if (r.template.length) console.log(`  Şablon    ${r.template.length} dosya  ${list(r.template.map(name))}`)
  if (r.published.length) console.log(`  Paket     @ahmetakyapi/ui içinde: ${list(r.published)} (yayın gerekir)`)
  for (const p of r.projects) console.log(`  Proje     ${p.project}: ${list(p.copies)} kopyası var, kendiliğinden güncellenmez`)
  console.log('\n  Önce bak:')
  // The nearest stories fail first; the full suite runs once at the end anyway.
  const near2 = r.stories.filter((s) => s.steps <= 2).slice(0, 12)
  if (near2.length) console.log(`  cd storybook && SB_VITEST=1 npx vitest run --project storybook ${near2.map((s) => s.file.replace('storybook/', '')).join(' ')}`)
  if (r.stories.length > near2.length) console.log(`  (toplam ${r.stories.length} hikaye dosyası etkilenir; tam takım sonda bir kez)`)
  if (r.template.length || starts.some((f) => f.startsWith(TEMPLATE))) console.log('  npm run verify:anatomy')
}

function selfTest() {
  const src = { '/a': 'export const A = 1', '/b': 'import { A } from "./a"', '/c': 'export * from "./b"', '/d': '// import "./a"\nexport {}' }
  const back = dependents(Object.keys(src), (f) => src[f], (spec) => ({ kind: 'file', file: `/${spec.slice(2)}` }))
  assert.deepEqual([...reach(back, ['/a'])], [['/a', 0], ['/b', 1], ['/c', 2]], 'follows re-exports, ignores comments')
  assert.ok(namesToken('<i className="p-2 shadow-raised" />', '--shadow-raised'))
  assert.ok(namesToken('const s = "color-mix(in oklab, var(--primary) 20%)"', '--primary'))
  assert.ok(namesToken('<i className="hover:bg-surface" />', '--color-surface'))
  assert.ok(!namesToken('<i className="bg-surface-raised" />', '--color-surface'), 'a longer name is another token')
  assert.ok(!namesToken('/* var(--primary) */', '--primary'))
  console.log('✓ impact self-test')
}

async function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) return selfTest()
  const at = args.indexOf('--projects')
  const projects = at < 0 ? [] : args.slice(at + 1).filter((a) => !a.startsWith('--'))
  const json = args.includes('--json')
  const names = (at < 0 ? args : args.slice(0, at)).filter((a) => a !== '--json' && a !== '--changed')
  const jobs = args.includes('--changed') ? [['Bu dalda değişenler', changed()]] : names.map((n) => (n.startsWith('--') ? [n, [], n] : [n, find(n)]))
  if (!jobs.length) {
    console.error('Kullanım: npm run impact -- <bileşen | dosya | --token> [--changed] [--projects <klasör...>] [--json]')
    process.exit(1)
  }
  for (const [label, starts, token] of jobs) {
    if (!token && !starts.length) {
      console.error(`✗ ${label}: böyle bir bileşen ya da dosya yok`)
      process.exitCode = 1
      continue
    }
    const r = await impact(starts, { projects, token })
    if (json) console.log(JSON.stringify({ name: label, ...r }))
    else print(label, starts, r)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
