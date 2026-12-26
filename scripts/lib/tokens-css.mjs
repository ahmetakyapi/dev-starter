/**
 * tokens-css — the one stylesheet (`app/dev-starter.css`) every example block
 * needs, generated from the landing template's CSS.
 *
 * It is imported next to whatever the project already has, usually the output of
 * `shadcn init`, which declares `--primary`, `--muted`, `--radius-*` … later in
 * the file. Three things keep our look:
 *  - every `:root…` rule is repeated as `:root:root…` (higher specificity);
 *  - no `--color-*: initial` style resets: the project keeps its own utilities;
 *  - radius and muted text use names only we define (see emit.mjs).
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TEMPLATE } from './ui-graph.mjs'
import { rewriteClasses } from './emit.mjs'

const SOURCES = ['app/globals.css', 'app/palettes.css', 'app/landing.css']

/**
 * `:root[x]` → `:root[x], :root:root[x], [scoped x]`. The plain selector stays so
 * code that reads variables by selector still finds it. The scoped form lets a
 * subtree carry a theme (`data-ds-theme="dark"`), which the night studio page does.
 */
export function boostSelectors(selectorList) {
  const out = []
  for (const selector of selectorList.split(',').map((s) => s.trim()).filter(Boolean)) {
    out.push(selector)
    if (!selector.startsWith(':root')) continue
    out.push(selector.replace(/^:root/, ':root:root'))
    const attrs = selector.slice(':root'.length)
    if (/^(\[data-(theme|palette)="[\w-]+"\])*$/.test(attrs)) {
      out.push(attrs ? attrs.replace(/\[data-/g, '[data-ds-') : '[data-ds-theme]')
    }
  }
  return [...new Set(out)].join(',\n')
}

export function tokensCss() {
  const css = SOURCES.map((rel) => readFileSync(join(TEMPLATE, rel), 'utf8'))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^@import[^\n]*\n/gm, '')
    .replace(/^\s*--(color|text|radius|shadow)-\*: initial;\n/gm, '')

  const radius = [...css.matchAll(/--radius-(sm|md|lg|xl|2xl): ([^;]+);/g)].map(([, step, value]) => `  --ds-radius-${step}: ${value};`)
  const boosted = css.replace(/(^|[{};])(\s*)([^{};@]*:root[^{};]*?)\s*\{/g, (_, before, space, list) => `${before}${space}${boostSelectors(list)} {`)

  const bridge = `/* Our values for the names \`shadcn init\` also declares. */
:root:root,
[data-ds-theme] {
${radius.join('\n')}
  --background: var(--page-bg);
  --foreground: var(--text-body);
  --card: var(--overlay);
  --card-foreground: var(--text-strong);
  --popover: var(--overlay);
  --popover-foreground: var(--text-strong);
  --primary-foreground: var(--on-primary);
  --secondary: var(--surface);
  --secondary-foreground: var(--text-strong);
  --muted: var(--surface);
  --muted-foreground: var(--text-muted);
  --accent: var(--surface-raised);
  --accent-foreground: var(--text-strong);
  --destructive: var(--danger);
  --border: var(--line);
  --input: var(--line);
  --ring: var(--line-focus);
  --font-sans: var(--font-sans-face, ui-sans-serif), ui-sans-serif, system-ui, sans-serif;
  --font-geist-sans: var(--font-sans-face, ui-sans-serif);
  --font-geist-mono: var(--font-mono-face, ui-monospace), ui-monospace, monospace;
}

@theme inline {
  --text-color-muted: var(--text-muted);
}
`
  const header = `/*
 * dev-starter design tokens. GENERATED from the landing template
 * (globals.css + palettes.css + landing.css); edit your copy freely.
 * Dark theme: <html data-theme="dark">. Palettes: <html data-palette="jade">.
 * These values win over the ones in globals.css. Your own colour: at the end of this file,
 * :root:root { --primary: … } and :root:root[data-theme="dark"] { --primary: … }.
 */
`
  return `${header}${rewriteClasses(boosted, { css: true }).replace(/\n{3,}/g, '\n\n')}\n${bridge}`
}
