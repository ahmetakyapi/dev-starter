/**
 * emit — how a source file looks once it lands in somebody else's project.
 *
 * The registry does not copy files byte for byte: a project set up with
 * `shadcn init` already owns some names and some theme variables. Every rewrite
 * that protects the look of the catalog from that lives here, so library items,
 * template items and example blocks agree with each other.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { REPO, TEMPLATE, parseImports, resolveSpecifier, toPosix } from './ui-graph.mjs'

const SITE = (process.env.UI_REGISTRY_URL ?? 'https://dev-starter-storybook.vercel.app/r').replace(/\/r\/?$/, '')
const SITE_STUB = join(REPO, 'storybook', '.storybook', 'stubs', 'landing-site.ts')

export const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/**
 * Target of a template file in the installed project (posix, relative to the
 * project root or `src/`).
 *  - `lib/utils.ts` → `lib/ds-utils.ts`: `shadcn init` writes its own `lib/utils.ts`
 *    whose `cn` does not know our text sizes, and `add` never overwrites it.
 *  - `components/ui/Button.tsx` → `components/ui/ds-button.tsx`: on a
 *    case-insensitive disk `Button.tsx` IS shadcn's `button.tsx` (same for
 *    `Skeleton` and the library's `skeleton`).
 *  - a page part or a file with the site's own words (name, address, copy) never
 *    lands on the path a project made from our template keeps its own version in:
 *    `add --overwrite` replaced the site's name and address with the sample's.
 */
export function templateTarget(rel) {
  const own = rel.match(/^lib\/(utils|site|content|theme)\.ts$/)
  if (own) return `lib/ds-${own[1]}.ts`
  if (/^components\/(demos|heroes|layout|scene|sections)\//.test(rel) || /^components\/motion\/(RollingNumber\.tsx|rolling-number\.module\.css)$/.test(rel))
    return rel.replace(/^components\//, 'components/blocks/landing/')
  const ui = rel.match(/^components\/ui\/([A-Z]\w*)\.tsx$/)
  if (ui) return `components/ui/ds-${kebab(ui[1])}.tsx`
  return rel
}

/**
 * Classes that collide with the theme `shadcn init` writes AFTER our stylesheet:
 * its `--radius-*` and `--color-muted` would win. Both are pointed at variables
 * only we define, in a form tailwind-merge still understands.
 */
export function rewriteClasses(src, { css = false } = {}) {
  // In a stylesheet `.rounded-md` is a selector: the parentheses must be escaped there.
  const value = (utility, variable, before) => (css && before === '.' ? `${utility}-\\(${variable}\\)` : `${utility}-(${variable})`)
  return src
    .replace(/(?<![\w-])rounded(-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?-(sm|md|lg|xl|2xl)(?![\w-])/g, (_, side = '', step, at, all) =>
      value(`rounded${side}`, `--ds-radius-${step}`, all[at - 1]))
    .replace(/var\(--radius-(sm|md|lg|xl|2xl)\)/g, 'var(--ds-radius-$1)')
    .replace(/(?<![\w-])(bg|border(?:-[trblxy])?|fill|stroke|ring|from|to|via|outline|decoration|divide|caret|accent)-muted(?![\w-])/g, (_, utility, at, all) =>
      value(utility, '--text-muted', all[at - 1]))
    .replace(/var\(--color-muted\)/g, 'var(--text-muted)')
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Replaces one module specifier wherever it is imported or re-exported. */
function replaceSpecifier(src, from, to) {
  return src.replace(new RegExp(`((?:\\bfrom|\\bimport)\\s*\\(?\\s*)(["'])${escape(from)}\\2`, 'g'), `$1$2${to}$2`)
}

const importPath = (target) => `@/${/\.(tsx|ts)$/.test(target) ? target.replace(/\.(tsx|ts)$/, '') : target}`

/**
 * File content as installed. `targetOf(absoluteFile)` returns where an imported
 * file lands; relative imports and renamed template files become `@/` imports
 * of that place.
 */
export function emitContent(file, targetOf) {
  if (file === join(TEMPLATE, 'lib/site.ts')) {
    // The template file holds PROJECT_NAME placeholders; ship the catalog's brand instead.
    const body = readFileSync(SITE_STUB, 'utf8').replace(/^\/\*\*[\s\S]*?\*\/\n/, '')
    return `/** Site constants. Replace the sample name and description with your own. */\n${body}`
  }
  let src = readFileSync(file, 'utf8')
  // The registry carries text only: images kept in a `public` folder are read from the catalog.
  src = src.replace(/const IMAGES = "(\/[\w-]+)"/, (_, path) => {
    if (![join(TEMPLATE, 'public'), join(REPO, 'storybook/public')].some((dir) => existsSync(join(dir, path)))) throw new Error(`${file}: public${path} yok`)
    return `const IMAGES = "${SITE}${path}"`
  }).replace("the project's `public` folder.", "the catalog. For your own copy, download them into `public` and shorten this path.")
  if (/\.(tsx?|mts)$/.test(file)) {
    for (const { spec } of parseImports(src)) {
      const r = resolveSpecifier(spec, file)
      if (r?.kind !== 'file') continue
      const relativeSpec = spec.startsWith('.')
      const target = targetOf(r.file)
      const next = importPath(target)
      // Library imports (`@/components/ui/x`) already read the right way.
      if (relativeSpec || (spec !== next && !next.startsWith(`${spec}/`))) src = replaceSpecifier(src, spec, next)
    }
  }
  // With `cacheComponents` (the create-next-app default) a server component that
  // reads the clock fails the build.
  if (file.startsWith(TEMPLATE)) src = src.replaceAll('new Date().getFullYear()', 'Number(process.env.NEXT_PUBLIC_COPYRIGHT_YEAR ?? 2026)')
  return rewriteClasses(src, { css: file.endsWith('.css') })
}

/** Default target for files the library itself owns: snippets and template. */
export function libraryTarget(file) {
  const posix = toPosix(relative(REPO, file))
  if (posix.startsWith('snippets/ui/')) return `components/ui/${posix.slice('snippets/ui/'.length)}`
  if (posix.startsWith('templates/landing/')) return templateTarget(posix.slice('templates/landing/'.length))
  throw new Error(`No install target for ${toPosix(relative(REPO, resolve(dirname(file), file)))}`)
}
