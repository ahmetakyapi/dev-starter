/**
 * repo-facts: the single place that counts things in this repo, fills those
 * numbers into Markdown and checks the links written there.
 *
 * Markdown marks a generated value like this (the comments are invisible on GitHub):
 *
 *   The kit has <!-- fact:kit-components -->226<!-- /fact --> components.
 *
 * Do not open a line with a marker (GitHub would treat the whole line as raw
 * HTML) and do not put one inside a code block (it would show as text).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { palettes } from '../../packages/@ahmet/theme/tokens.ts'

export const CATALOG_URL = 'https://dev-starter-storybook.vercel.app'

const read = (root, path) => readFileSync(join(root, path), 'utf8')
const list = (root, dir, re) => readdirSync(join(root, dir)).filter((f) => re.test(f))
const walk = (root, dir, re) =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir), { recursive: true })
        .map((f) => join(dir, String(f)))
        .filter((f) => re.test(f))
    : []

export function heroVariants(root) {
  const block = read(root, 'templates/landing/lib/content.ts').match(/HERO_VARIANTS = \[([\s\S]*?)\]/)?.[1]
  if (!block) throw new Error('HERO_VARIANTS not found in templates/landing/lib/content.ts')
  return [...block.matchAll(/["']([\w-]+)["']/g)].map((m) => m[1])
}

export function collectFacts(root) {
  const count = (dir, re) => list(root, dir, re).length
  const heroes = heroVariants(root)
  return {
    components: count('snippets/ui', /\.tsx$/),
    'kit-components': read(root, 'packages/@ahmet/ui/src/kit/index.ts').match(/^export \* from/gm)?.length ?? 0,
    heroes: heroes.length,
    'hero-list': heroes.map((name) => `\`${name}\``).join(', '),
    commands: count('.claude/commands', /\.md$/),
    agents: count('.claude/agents', /\.md$/),
    roles: count('agents', /-agent\.md$/),
    guides: count('guides', /^\d{2}-.*\.md$/),
    rules: count('rules', /\.md$/),
    themes: count('knowledge/themes', /\.md$/),
    mistakes: read(root, 'knowledge/mistakes.md').match(/^### \d+\./gm)?.length ?? 0,
    palettes: Object.keys(palettes).length,
  }
}

/** The Markdown files whose numbers and links are kept true. */
export function documentFiles(root) {
  return ['README.md', 'storybook/README.md', ...walk(root, 'docs', /\.md$/), ...walk(root, 'guides', /\.md$/)]
}

const MARKER = /<!-- fact:([a-z-]+) -->([\s\S]*?)<!-- \/fact -->/g
const FENCE = /^ {0,3}(```|~~~)[\s\S]*?^ {0,3}\1[^\n]*$/gm

/** Fills every marker. `drift` lists wrong values, `errors` lists broken markers. */
export function applyFacts(text, facts) {
  const drift = []
  const errors = []
  const next = text.replace(MARKER, (whole, name, value) => {
    if (!(name in facts)) {
      errors.push(`unknown fact "${name}"`)
      return whole
    }
    const expected = String(facts[name])
    if (value !== expected) drift.push(`${name}: written "${value}", source says "${expected}"`)
    return `<!-- fact:${name} -->${expected}<!-- /fact -->`
  })
  const opened = text.match(/<!-- fact:/g)?.length ?? 0
  if (opened !== [...text.matchAll(MARKER)].length) errors.push('unclosed or malformed fact marker')
  if (/^\s*<!-- fact:/m.test(text)) errors.push('a line starts with a fact marker')
  if ((text.match(FENCE) ?? []).some((block) => block.includes('<!-- fact:'))) errors.push('fact marker inside a code block')
  return { text: next, drift, errors }
}

/** Story export name to URL part, the way Storybook does it (`Last7Days` → `last-7-days`). */
const slug = (name) =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-zA-Z])([0-9])/g, '$1 $2')
    .replace(/([0-9])([a-zA-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/\s+/)
    .join('-')

/** Map of story meta id to its story slugs, read from storybook/stories. */
export function catalogIds(root) {
  const ids = new Map()
  for (const file of walk(root, 'storybook/stories', /\.stories\.tsx$/)) {
    const text = read(root, file)
    const id = text.match(/const meta[^=]*=\s*\{([\s\S]*?)\n\}/)?.[1].match(/\bid:\s*["']([^"']+)["']/)?.[1]
    if (id) ids.set(id, new Set([...text.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].map((m) => slug(m[1]))))
  }
  return ids
}

/** Relative links must point at a file; catalog links must point at a story id. */
export function brokenLinks(root, file, text, ids) {
  const broken = []
  const prose = text.replace(FENCE, '').replace(/`[^`\n]*`/g, '')

  for (const m of prose.matchAll(/\]\(\s*([^)\s]+)[^)]*\)|\b(?:href|src|srcset)="([^"]+)"/g)) {
    const target = m[1] ?? m[2]
    // Skips external links, same-page anchors and `<name>` placeholders.
    if (/^([a-z][a-z0-9+.-]*:|#)/i.test(target) || target.includes('<')) continue
    const path = decodeURIComponent(target.split(/[#?]/)[0])
    const full = path.startsWith('/') ? join(root, path) : join(root, dirname(file), path)
    if (!existsSync(full)) broken.push(`missing file: ${target} (${relative(root, full)})`)
  }

  const catalog = new RegExp(`${CATALOG_URL.replaceAll('.', '\\.')}/([^\\s"')\\]?#<]*)`, 'g')
  for (const m of prose.matchAll(catalog)) {
    const path = m[1].replace(/[.,;:/]+$/, '')
    if (!path || path.includes('.')) continue // home page or a static file
    const [id, story, ...rest] = path.split('/')
    const known = ids.get(id)
    if (rest.length || !known || (story && !known.has(story)))
      broken.push(`unknown catalog page: /${path}`)
  }
  return broken
}
