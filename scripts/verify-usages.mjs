#!/usr/bin/env node
/**
 * verify-usages — the code a visitor copies must compile.
 *
 *   node scripts/verify-usages.mjs [name …]        the usage example in each component's header comment
 *   node scripts/verify-usages.mjs --copied <dir>  the *.tsx files in <dir> (texts read from "Kodu Kopyala")
 *
 * Each text is type checked with the options of storybook/tsconfig.json, where `@/components/ui/…`
 * points at the real component files. A name nobody declares, a missing import or a wrong prop
 * is an error, exactly as in the project it is pasted into. A hook called outside a component
 * is one too. Import lines come from storybook/.storybook/copy-code.ts, the same code the
 * docs pages run. Exit 1 when anything fails.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { kebab } from './lib/emit.mjs'
import { createCopyCode } from '../storybook/.storybook/copy-code.ts'
import { iconNames } from '../storybook/.storybook/icon-names.ts'
import { REPO, parseUsage } from './lib/ui-graph.mjs'

const STORYBOOK = join(REPO, 'storybook')
const ts = createRequire(join(STORYBOOK, 'package.json'))('typescript')

/** Hooks called at the top of the file: they type check and then throw. */
function looseHooks(source) {
  const found = []
  const visit = (node) => {
    if (ts.isFunctionLike(node)) return
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && /^use[A-Z]/.test(node.expression.text)) found.push(node.expression.text)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

/** Type checks `{ name: code }`; returns `{ name: ["line: message", …] }` for those with errors. */
export function compileTexts(texts) {
  const { config } = ts.readConfigFile(join(STORYBOOK, 'tsconfig.json'), ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, STORYBOOK)
  // The path `shadcn add` gives the template's parts (scripts/lib/emit.mjs).
  for (const part of ['Button', 'Field', 'ThemeToggle', 'EmptyState', 'PageHeader', 'Panel']) options.paths[`@/components/ui/ds-${kebab(part)}`] = [`../templates/landing/components/ui/${part}`]
  options.paths['@/lib/ds-utils'] = ['../templates/landing/lib/utils']
  const files = new Map(Object.entries(texts).map(([name, code]) => [join(STORYBOOK, 'stories', '__usage__', `${name}.tsx`), /^import |^export /m.test(code) ? code : `${code}\nexport {};\n`]))
  const host = ts.createCompilerHost(options)
  const { getSourceFile, fileExists, readFile } = host
  host.fileExists = (file) => files.has(file) || fileExists(file)
  host.readFile = (file) => files.get(file) ?? readFile(file)
  host.getSourceFile = (file, ...rest) => (files.has(file) ? ts.createSourceFile(file, files.get(file), rest[0], true) : getSourceFile(file, ...rest))
  const program = ts.createProgram({ rootNames: [...files.keys()], options: { ...options, noEmit: true, incremental: false, noUnusedLocals: false, noUnusedParameters: false }, host })
  const failed = {}
  for (const file of files.keys()) {
    const source = program.getSourceFile(file)
    const problems = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
    const found = problems.map((d) => `${source.getLineAndCharacterOfPosition(d.start ?? 0).line + 1}: TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, ' ').slice(0, 200)}`)
    for (const hook of looseHooks(source)) found.push(`${hook} is called outside a component`)
    if (found.length) failed[basename(file, '.tsx')] = found
  }
  return failed
}

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname.replaceAll('%20', ' ')) {
  const at = process.argv.indexOf('--copied')
  const texts = {}
  const missing = []
  if (at > 0) {
    const dir = resolve(process.argv[at + 1])
    for (const file of readdirSync(dir)) if (file.endsWith('.tsx')) texts[basename(file, '.tsx')] = readFileSync(join(dir, file), 'utf8')
  } else {
    const registry = JSON.parse(readFileSync(join(REPO, 'snippets/ui/registry.json'), 'utf8'))
    const items = [...registry.items, ...registry.templateItems]
    const { withImports } = createCopyCode(items, iconNames())
    const only = process.argv.slice(2)
    for (const item of items) {
      if (only.length && !only.includes(item.name)) continue
      const usage = parseUsage(readFileSync(join(REPO, item.file), 'utf8'), item.exports.values)
      if (usage) texts[item.name] = withImports(usage)
      else if (item.exports.values.some((name) => /^[A-Z][a-z]/.test(name))) missing.push(item.name)
    }
  }
  const failed = compileTexts(texts)
  for (const [name, problems] of Object.entries(failed)) console.log(`✗ ${name}\n    ${problems.slice(0, 6).join('\n    ')}`)
  for (const name of missing) console.log(`✗ ${name}: no usage example in its header comment`)
  const bad = Object.keys(failed).length + missing.length
  console.log(`${bad ? '✗' : '✓'} ${Object.keys(texts).length + missing.length - bad}/${Object.keys(texts).length + missing.length} compile`)
  process.exit(bad ? 1 : 0)
}
