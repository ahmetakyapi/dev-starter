/**
 * The installable example blocks (storybook/public/r/<id>.json), checked without
 * a network: what `shadcn add` would write must be a closed set of files.
 * The real install is scripts/verify-install.mjs.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { EXAMPLES } from '../storybook/stories/examples/catalog'
import { HERO_CATALOG } from '../storybook/stories/examples/hero-copy'
import { rewriteClasses, templateTarget } from '../scripts/lib/emit.mjs'
import { boostSelectors } from '../scripts/lib/tokens-css.mjs'
import { FRAMEWORK_PACKAGES, packageName, parseExports, parseImports } from '../scripts/lib/ui-graph.mjs'

const R = join(fileURLToPath(new URL('..', import.meta.url)), 'storybook', 'public', 'r')

type File = { path: string; content: string; type: string; target?: string }
type Item = {
  name: string
  type: string
  files: File[]
  dependencies?: string[]
  registryDependencies?: string[]
  css?: Record<string, unknown>
  meta?: { example: string; storyId: string; usage: string; files: number; npm: string[] }
}

const cache = new Map<string, Item>()
function item(name: string): Item {
  if (!cache.has(name)) cache.set(name, JSON.parse(readFileSync(join(R, `${name}.json`), 'utf8')))
  return cache.get(name)!
}

/** The item and everything `shadcn add` pulls in with it. */
function closure(name: string): Item[] {
  const found = new Map<string, Item>()
  const queue = [name]
  while (queue.length) {
    const next = queue.shift()!
    if (found.has(next)) continue
    found.set(next, item(next))
    queue.push(...(item(next).registryDependencies ?? []).map((url) => posix.basename(url, '.json')))
  }
  return [...found.values()]
}

/** Where the shadcn CLI puts a file: explicit target, otherwise the alias of its type. */
const targetOf = (file: File) =>
  file.target ?? `${file.type === 'registry:ui' ? 'components/ui' : 'lib'}/${posix.basename(file.path)}`

const CANDIDATES = ['', '.tsx', '.ts', '/index.tsx', '/index.ts']

/** Problems in one block: duplicate targets and imports nothing installs. */
function problems(name: string): string[] {
  const items = closure(name)
  const files = items.flatMap((i) => i.files)
  const packages = new Set([...FRAMEWORK_PACKAGES, ...items.flatMap((i) => i.dependencies ?? []).map((d) => d.replace(/(?<=.)@[^@/]*$/, ''))])
  const out: string[] = []
  const lower = new Map<string, string>()
  for (const file of files) {
    const target = targetOf(file)
    const key = target.toLowerCase()
    if (lower.has(key)) out.push(`two files land on ${lower.get(key)} / ${target}`)
    lower.set(key, target)
  }
  const targets = new Set(files.map(targetOf))
  for (const file of files) {
    const from = targetOf(file)
    if (!/\.tsx?$/.test(from)) continue
    for (const { spec } of parseImports(file.content)) {
      let base: string | null = null
      if (spec.startsWith('@/')) base = spec.slice(2)
      else if (spec.startsWith('.')) base = posix.join(posix.dirname(from), spec)
      else if (packageName(spec) && !packages.has(packageName(spec)!)) out.push(`${from}: package "${spec}" is not a dependency`)
      if (base !== null && !CANDIDATES.some((ext) => targets.has(base + ext))) out.push(`${from}: "${spec}" is not installed`)
    }
  }
  return out
}

describe('example blocks', () => {
  it('has a generated block with metadata for every catalog example', () => {
    const missing = EXAMPLES.filter((e) => !existsSync(join(R, `${e.id}.json`))).map((e) => e.id)
    expect(missing).toEqual([])
    for (const e of EXAMPLES) {
      const block = item(e.id)
      expect(block.type, e.id).toBe('registry:block')
      expect(block.meta, e.id).toMatchObject({ example: e.id, storyId: e.storyId })
      // The page lists `installs`: it must name every file the command writes, the block's own included.
      expect(block.meta!.installs, e.id).toEqual(expect.arrayContaining(block.files.map((f) => f.target)))
      expect(block.meta!.usage, e.id).toContain(`from "@/components/blocks/${e.id}"`)
      expect(block.files.every((f) => f.content.length > 0), e.id).toBe(true)
    }
  })

  it('installs a closed set of files: no duplicate target, no missing import', () => {
    const found = EXAMPLES.flatMap((e) => problems(e.id).map((p) => `${e.id}: ${p}`))
    expect(found.slice(0, 20)).toEqual([])
  })

  it('never writes over the files `shadcn init` owns', () => {
    const taken = ['lib/utils.ts', 'components/ui/button.tsx']
    const found = EXAMPLES.flatMap((e) => closure(e.id).flatMap((i) => i.files).map(targetOf).filter((t) => taken.includes(t.toLowerCase())))
    expect(found).toEqual([])
  })

  it('exports the name the usage imports, from an entry that has it', () => {
    for (const e of EXAMPLES) {
      const wrapper = item(e.id).files[0]
      const name = item(e.id).meta!.usage.match(/import \{ (\w+) \}/)![1]
      expect(parseExports(wrapper.content).values, e.id).toContain(name)
      const [, imported, from] = wrapper.content.match(/^import (?:\{ (\w+) as \w+ \}|\w+Base) from "@\/(components\/(?!blocks\/block-root)[^"]+)";$/m)!
      const base = closure(e.id)
        .flatMap((i) => i.files)
        .find((f) => CANDIDATES.some((ext) => targetOf(f) === from + ext))!
      if (imported) expect(parseExports(base.content).values, e.id).toContain(imported)
      else expect(base.content, e.id).toContain('export default')
    }
  })

  it('ships the stylesheet with the tokens item and defines every variable the rewritten classes use', () => {
    const tokens = item('tokens')
    expect(tokens.css).toHaveProperty(['@import "./dev-starter.css"'])
    const css = tokens.files.find((f) => f.target === 'app/dev-starter.css')!.content
    expect(css).not.toContain('@import "tailwindcss"')
    expect(css).toContain(':root:root[data-theme="dark"]')
    const used = new Set(EXAMPLES.flatMap((e) => closure(e.id).flatMap((i) => i.files).flatMap((f) => f.content.match(/--ds-radius-\w+/g) ?? [])))
    for (const variable of used) expect(css).toContain(`${variable}:`)
    for (const e of EXAMPLES) expect((item(e.id).registryDependencies ?? []).some((u) => u.endsWith('/tokens.json')), e.id).toBe(true)
  })

  it('opens a screen of a project app on its own page', () => {
    expect(item('screen-reports').files).toHaveLength(1)
    expect(item('screen-reports').files[0].content).toContain('initialPage: "reports"')
    expect(item('screen-invoices').files[0].content).toContain('initialPage: "invoices"')
  })
})

describe('hero sample copy', () => {
  const heroes = EXAMPLES.filter((e) => e.storyId.startsWith('landing-hero--'))
  const entryOf = (storyId: string) => HERO_CATALOG[storyId.split('--')[1] as keyof typeof HERO_CATALOG]

  it('gives at least fourteen catalog heroes their own headline and brand', () => {
    const entries = heroes.flatMap((e) => entryOf(e.storyId) ?? [])
    expect(entries.length).toBeGreaterThanOrEqual(14)
    expect(new Set(entries.map((entry) => entry.brand)).size).toBe(entries.length)
    expect(new Set(entries.map((entry) => entry.copy.title!.map((line) => line.text).join(' '))).size).toBe(entries.length)
  })

  it('installs the copy the story shows and passes it to the hero', () => {
    for (const e of heroes) {
      const entry = entryOf(e.storyId)
      if (!entry) continue
      const block = item(e.id)
      const sample = block.files.find((f) => f.target === `components/blocks/${e.id}/copy.ts`)
      expect(sample, e.id).toBeDefined()
      for (const line of entry.copy.title!) expect(sample!.content, e.id).toContain(JSON.stringify(line.text))
      expect(sample!.content, e.id).toContain(JSON.stringify(entry.copy.primary!.label))
      expect(block.files[0].content, e.id).toContain(`from "@/components/blocks/${e.id}/copy"`)
      expect(block.files[0].content, e.id).toContain('copy={copy} ')
      if (entry.scene) expect(block.files[0].content, e.id).toContain('scene={scene} ')
    }
  })
})

describe('install rewrites', () => {
  it('points radius and muted classes at variables shadcn does not redeclare', () => {
    expect(rewriteClasses('"md:rounded-t-xl bg-muted/40 text-muted rounded-full"')).toBe(
      '"md:rounded-t-(--ds-radius-xl) bg-(--text-muted)/40 text-muted rounded-full"',
    )
    expect(rewriteClasses('a.rounded-md {}', { css: true })).toBe('a.rounded-\\(--ds-radius-md\\) {}')
  })

  it('renames template files that would overwrite shadcn or library files', () => {
    expect(templateTarget('lib/utils.ts')).toBe('lib/ds-utils.ts')
    expect(templateTarget('components/ui/Skeleton.tsx')).toBe('components/ui/ds-skeleton.tsx')
    expect(templateTarget('components/heroes/Calm.tsx')).toBe('components/blocks/landing/heroes/Calm.tsx')
  })

  it('raises :root above the rules shadcn appends and adds a scoped form', () => {
    expect(boostSelectors(':root[data-theme="dark"]')).toBe(
      ':root[data-theme="dark"],\n:root:root[data-theme="dark"],\n[data-ds-theme="dark"]',
    )
  })
})
