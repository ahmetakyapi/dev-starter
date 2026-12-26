/**
 * scripts/lib/repo-facts.mjs: the check behind `npm run verify:readme`.
 * A wrong number or a dead link in the docs must be reported.
 */
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { applyFacts, brokenLinks, catalogIds, collectFacts } from '../scripts/lib/repo-facts.mjs'

const REPO = fileURLToPath(new URL('..', import.meta.url))
const facts = collectFacts(REPO)
const mark = (name: string, value: unknown) => `has <!-- fact:${name} -->${value}<!-- /fact --> items`

describe('fact markers', () => {
  it('counts something for every fact', () => {
    for (const [name, value] of Object.entries(facts)) expect(value, name).toBeTruthy()
  })

  it('reports a wrong number and fixes it', () => {
    const result = applyFacts(mark('components', facts.components + 1), facts)
    expect(result.drift).toHaveLength(1)
    expect(result.text).toBe(mark('components', facts.components))
  })

  it('accepts the right number', () => {
    const result = applyFacts(mark('heroes', facts.heroes), facts)
    expect(result.drift).toEqual([])
    expect(result.errors).toEqual([])
  })

  it.each([
    ['unknown name', mark('nope', 1)],
    ['unclosed marker', 'has <!-- fact:components -->1 items'],
    ['marker at line start', '<!-- fact:rules -->1<!-- /fact --> rules'],
    ['marker in a code block', `\`\`\`text\n${mark('rules', 1)}\n\`\`\``],
  ])('rejects %s', (_, text) => {
    expect(applyFacts(text, facts).errors).not.toEqual([])
  })
})

describe('links', () => {
  const ids = catalogIds(REPO)
  const site = 'https://dev-starter-storybook.vercel.app'
  const check = (text: string) => brokenLinks(REPO, 'README.md', text, ids)

  it('accepts existing files, story ids and planned pages', () => {
    expect(check(`[a](guides/) [b](LICENSE) [c](${site}/) [d](${site}/portal/customers) [e](${site}/heroes)`)).toEqual([])
  })

  it.each(['[a]({L}/)', '[a](guides/missing.md)', `[a](${site}/demo)`, `[a](${site}/portal/nope)`])('rejects %s', (text) => {
    expect(check(text)).toHaveLength(1)
  })
})
