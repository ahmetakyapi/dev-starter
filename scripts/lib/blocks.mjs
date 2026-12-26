/**
 * blocks — every catalogued example (storybook/stories/examples/catalog.ts) as a
 * shadcn `registry:block`:
 *
 *   npx shadcn@latest add <base>/<example id>.json
 *   import { CalmHero } from "@/components/blocks/hero-calm";  →  <CalmHero />
 *
 * A block carries the example's own files; library components stay
 * `registryDependencies`; the shared `tokens` item brings the stylesheet, the
 * fonts and the motion provider.
 */

import { readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { FRAMEWORK_PACKAGES, REPO, SNIPPETS_UI, STORIES, TEMPLATE, analyzeFile, toPosix } from './ui-graph.mjs'
import { emitContent, kebab, templateTarget } from './emit.mjs'
import { tokensCss } from './tokens-css.mjs'

const CATALOG = join(STORIES, 'examples', 'catalog.ts')
export const loadCatalog = () => import(pathToFileURL(CATALOG).href)
const HERO_COPY = join(STORIES, 'examples', 'hero-copy.ts')
export const loadHeroCopy = () => import(pathToFileURL(HERO_COPY).href)
const loadPalettes = () => import(pathToFileURL(join(STORIES, 'examples', 'palettes.ts')).href)

/**
 * The catalog copy of one hero as a module of the installed project: the same
 * data its story renders. Icons are components, so they become lucide imports.
 */
export function copySource({ copy, scene }) {
  const icons = new Set()
  const literal = (value) =>
    JSON.stringify(
      value,
      (_, v) => {
        if (!v?.$$typeof) return v
        icons.add(v.displayName)
        return `icon:${v.displayName}`
      },
      2,
    ).replace(/"icon:(\w+)"/g, '$1')
  const body = [['copy', copy], ['scene', scene]]
    .filter(([, value]) => value)
    .map(([name, value]) => `export const ${name} = ${literal(value)} as const;\n`)
    .join('\n')
  const imports = icons.size ? `import { ${[...icons].sort().join(', ')} } from "lucide-react";\n\n` : ''
  return `/** Sample content of this example. Replace it with your own product's. */\n${imports}${body}`
}

/** Props the smallest usage has to supply: the arguments of the catalog story. */
const DEFAULT_PROPS = {
  'landing-support': '{ onSignIn: () => undefined }',
  'section-header': '{ initialTheme: "light" as const }',
  'screen-login': '{ mode: "giris" as const }',
  'screen-ai-chat': '{ start: "plan" as const }',
  'screen-multi-agent': '{ start: "conversation" as const }',
  'screen-error': '{ error: new Error("Sample error"), retry: () => window.location.reload() }',
}
/** Default exports get a name for the named import. */
const DEFAULT_EXPORT_NAMES = { 'screen-not-found': 'NotFound', 'screen-error': 'ErrorPage' }
/** A sticky header must not be boxed in by a wrapper of its own height. */
const UNBOXED = new Set(['section-header'])

const isLibraryUi = (file) => file.startsWith(SNIPPETS_UI)
const isTemplateUi = (file) => file.startsWith(join(TEMPLATE, 'components', 'ui'))

/** The entry's own files (transitive, stopping at library components) and those components. */
export function exampleClosure(entry) {
  const own = []
  const ui = new Set()
  const npm = new Set()
  const unresolved = []
  const queue = [entry]
  const seen = new Set()
  while (queue.length) {
    const file = queue.shift()
    if (seen.has(file)) continue
    seen.add(file)
    if (isLibraryUi(file) || isTemplateUi(file)) {
      ui.add(file)
      continue
    }
    own.push(file)
    if (file.endsWith('.css')) continue
    const a = analyzeFile(file)
    a.npm.forEach((p) => npm.add(p))
    unresolved.push(...a.unresolved.map((spec) => ({ file, spec })))
    queue.push(...a.files)
  }
  return { own, ui: [...ui], npm: [...npm].sort(), unresolved }
}

/** File name inside `components/blocks/<id>/`: no leading underscore, unique ignoring case. */
function blockNames(files, entry) {
  const bare = (file) => basename(file).replace(/^_/, '')
  const stem = (name) => name.replace(/\.[^.]+$/, '').toLowerCase()
  const names = new Map()
  const taken = new Set()
  const ordered = [...files].sort((a, b) => Number(dirname(b) === dirname(entry)) - Number(dirname(a) === dirname(entry)) || a.localeCompare(b))
  for (const file of ordered) {
    let name = bare(file)
    if (taken.has(stem(name))) name = `${basename(dirname(file)).replace(/^_/, '')}-${name}`
    if (taken.has(stem(name))) throw new Error(`Two files would land on ${name}: ${toPosix(relative(REPO, file))}`)
    taken.add(stem(name))
    names.set(file, name)
  }
  return names
}

/** Where each of the block's own files lands. Template files keep their place, except routes. */
function blockTargets(id, files, entry) {
  const inProject = (file) => (file.startsWith(TEMPLATE) ? toPosix(relative(TEMPLATE, file)) : null)
  const moved = files.filter((f) => !inProject(f) || inProject(f).startsWith('app/'))
  const names = blockNames(moved, entry)
  return new Map(files.map((f) => [f, names.has(f) ? `components/blocks/${id}/${names.get(f)}` : templateTarget(inProject(f))]))
}

/**
 * Story args of a project story, e.g. `demo-app--reports` → `initialPage: "reports"`.
 * Screens that live inside a project app are that app opened on one page.
 */
export function storyArgs(storyId) {
  const [metaId, story] = storyId.split('--')
  for (const dir of readdirSync(STORIES, { recursive: true })) {
    if (!String(dir).endsWith('.stories.tsx')) continue
    const src = readFileSync(join(STORIES, String(dir)), 'utf8')
    if (!new RegExp(`\\n\\s{2}id: "${metaId}"`).test(src)) continue
    for (const chunk of src.split(/\nexport const /).slice(1)) {
      if (kebab(chunk.match(/^\w+/)[0]).replace(/([a-z])(\d)/g, '$1-$2') !== story) continue
      const args = chunk.match(/\bargs: \{([^}]*)\}/)?.[1] ?? ''
      return Object.fromEntries([...args.matchAll(/(initialPage|initialPeriod): "([\w-]+)"/g)].map((m) => [m[1], m[2]]))
    }
  }
  throw new Error(`Story not found: ${storyId}`)
}

function wrapperSource({ id, exportName, importName, from, defaults, isDefault, sample }) {
  const contents = UNBOXED.has(id) ? ' contents' : ''
  const imported = isDefault ? `${importName}Base` : `{ ${importName} as ${importName}Base }`
  // A server file unless it must hand functions down: some template heroes read
  // the file system and would break inside a client module.
  const directive = defaults?.includes('=>') ? '"use client";\n\n' : ''
  const names = sample ? ['copy', 'scene'].filter((name) => sample[name]) : []
  const sampleImport = names.length ? `\nimport { ${names.join(', ')} } from "@/components/blocks/${id}/copy";` : ''
  const sampleProps = names.map((name) => `${name}={${name}} `).join('')
  return `${directive}import type { ComponentProps } from "react";
import { BlockRoot } from "@/components/blocks/block-root";
import ${imported} from "${from}";${sampleImport}

export function ${exportName}(props: Partial<ComponentProps<typeof ${importName}Base>>) {
  return (
    <BlockRoot${contents}>
      <${importName}Base ${sampleProps}${defaults ? `{...${defaults}} ` : ''}{...props} />
    </BlockRoot>
  );
}
${isDefault ? `\nexport default ${exportName};\n` : ''}`
}

const BLOCK_ROOT = `"use client";

import { Caveat, Instrument_Serif, Inter, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { MotionProvider } from "@/components/motion/MotionProvider";

const sans = Inter({ subsets: ["latin", "latin-ext"], axes: ["opsz"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const display = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const hand = Caveat({ subsets: ["latin", "latin-ext"], display: "swap", preload: false });

/* On :root, so dialogs rendered into <body> get the same faces. */
const FACES = \`:root{--font-sans-face:\${sans.style.fontFamily};--font-mono-face:\${mono.style.fontFamily};--font-display-face:\${display.style.fontFamily};--font-serif-face:\${serif.style.fontFamily};--font-hand-face:\${hand.style.fontFamily}}\`;

/** Shared root of the installed blocks: fonts, motion features, sample content language. */
export function BlockRoot({ children, contents = false }: { children: ReactNode; contents?: boolean }) {
  return (
    <MotionProvider>
      <style>{FACES}</style>
      <div lang="tr" className={contents ? "contents" : "w-full"}>
        {/* Sample apps read the clock while rendering; with \`cacheComponents\` that needs a boundary. */}
        <Suspense>{children}</Suspense>
      </div>
    </MotionProvider>
  );
}
`

/**
 * @param {object} ctx
 * @param {string} ctx.baseUrl
 * @param {string} ctx.schema registry-item schema URL
 * @param {Map<string, object>} ctx.items every item built so far (name → item); blocks are added to it
 * @param {(file: string) => string} ctx.dependencyName ensures the item for a ui file exists and returns its name
 * @param {(pkg: string) => string} ctx.npmSpec
 * @param {string[]} ctx.errors
 */
export async function addBlocks({ baseUrl, schema, items, dependencyName, npmSpec, errors }) {
  const { EXAMPLES } = await loadCatalog()
  const { HERO_CATALOG } = await loadHeroCopy()
  const { examplePalette } = await loadPalettes()
  const url = (name) => `${baseUrl}/${name}.json`
  const nameOf = (dependencyUrl) => dependencyUrl.slice(baseUrl.length + 1, -'.json'.length)
  const specName = (spec) => spec.replace(/(?<=.)@[^@/]*$/, '')

  /** Every item reachable from these names, including themselves. */
  const reachable = (names) => {
    const found = new Set()
    const queue = [...names]
    while (queue.length) {
      const name = queue.shift()
      if (found.has(name)) continue
      found.add(name)
      queue.push(...(items.get(name)?.registryDependencies ?? []).map(nameOf))
    }
    return [...found]
  }
  const targetsOf = (item) => item.files.map((f) => f.target ?? templateTarget(f.path.replace(/^templates\/landing\//, '').replace(/^snippets\//, 'components/')))

  const motionProvider = join(TEMPLATE, 'components', 'motion', 'MotionProvider.tsx')
  items.set('tokens', {
    $schema: schema,
    name: 'tokens',
    type: 'registry:block',
    title: 'Design Tokens',
    description: 'app/dev-starter.css (colour, type and shadow tokens), fonts and the motion provider every example block uses.',
    dependencies: [npmSpec('motion')],
    files: [
      { path: 'app/dev-starter.css', content: tokensCss(), type: 'registry:file', target: 'app/dev-starter.css' },
      { path: 'components/blocks/block-root.tsx', content: BLOCK_ROOT, type: 'registry:component', target: 'components/blocks/block-root.tsx' },
      {
        path: 'templates/landing/components/motion/MotionProvider.tsx',
        content: emitContent(motionProvider, () => 'components/motion/MotionProvider.tsx'),
        type: 'registry:component',
        target: 'components/motion/MotionProvider.tsx',
      },
    ],
    // The `shadcn` CLI appends the import to the project's global stylesheet.
    css: { '@import "./dev-starter.css"': {} },
  })

  const projects = new Map(EXAMPLES.filter((e) => e.kind === 'project').map((e) => [`${e.source.file}#${e.source.export}`, e]))
  // Projects first: the screens inside them depend on their items.
  const ordered = [...EXAMPLES].sort((a, b) => Number(b.kind === 'project') - Number(a.kind === 'project'))

  for (const example of ordered) {
    const { id, storyId } = example
    if (items.has(id)) {
      errors.push(`Example id "${id}" is already a registry item name`)
      continue
    }
    const entry = join(REPO, example.source.file)
    const isDefault = example.source.export === 'default'
    const exportName = isDefault ? DEFAULT_EXPORT_NAMES[id] : example.source.export
    const project = example.kind === 'project' ? null : projects.get(`${example.source.file}#${example.source.export}`)

    const files = []
    let dependencies = []
    let registry = ['tokens']
    let from
    let defaults = DEFAULT_PROPS[id]
    let screenFile

    if (project) {
      registry.push(project.id)
      from = `@/components/blocks/${project.id}`
      const args = storyArgs(storyId)
      const pairs = Object.entries(args).map(([k, v]) => `${k}: "${v}" as const`)
      defaults = pairs.length ? `{ ${pairs.join(', ')} }` : undefined
      // The page of the app this screen shows: what its "Kod" tab opens first.
      const page = args.initialPage ?? 'dashboard'
      screenFile = targetsOf(items.get(project.id)).find((t) => [`${page}.tsx`, `${page}-view.tsx`].includes(basename(t)))
      if (!screenFile) errors.push(`${id}: no file for the "${page}" page in ${project.id}`)
    } else {
      const closure = exampleClosure(entry)
      for (const u of closure.unresolved) errors.push(`${id}: ${toPosix(relative(REPO, u.file))} cannot resolve "${u.spec}"`)
      registry.push(...closure.ui.map(dependencyName))
      // A helper a dependency already installs is not shipped a second time.
      const provided = new Set(reachable(registry).flatMap((name) => targetsOf(items.get(name))))
      const targets = blockTargets(id, closure.own, entry)
      const targetOf = (file) => targets.get(file) ?? (isLibraryUi(file) ? `components/ui/${basename(file)}` : templateTarget(toPosix(relative(TEMPLATE, file))))
      from = `@/${targets.get(entry).replace(/\.tsx?$/, '')}`
      for (const file of closure.own) {
        const target = targets.get(file)
        if (provided.has(target)) continue
        const type = file.endsWith('.css') ? 'registry:file' : target.startsWith('lib/') ? 'registry:lib' : 'registry:component'
        files.push({ path: toPosix(relative(REPO, file)), content: emitContent(file, targetOf), type, target })
      }
      dependencies = closure.npm.filter((p) => !FRAMEWORK_PACKAGES.has(p)).map(npmSpec)
    }

    const sample = storyId.startsWith('landing-hero--') ? HERO_CATALOG[storyId.split('--')[1]] : undefined
    if (sample) {
      const target = `components/blocks/${id}/copy.ts`
      files.push({ path: target, content: copySource(sample), type: 'registry:component', target })
    }

    files.unshift({
      path: `components/blocks/${id}.tsx`,
      content: wrapperSource({ id, exportName, importName: exportName, from, defaults, isDefault: isDefault && !project, sample }),
      type: 'registry:component',
      target: `components/blocks/${id}.tsx`,
    })

    const npm = [...new Set([...dependencies, ...reachable(registry).flatMap((n) => items.get(n)?.dependencies ?? [])].map(specName))].sort()
    items.set(id, {
      $schema: schema,
      name: id,
      type: 'registry:block',
      title: example.name,
      description: example.summary,
      ...(dependencies.length ? { dependencies } : {}),
      ...(npm.includes('three') ? { devDependencies: [npmSpec('@types/three')] } : {}),
      registryDependencies: [...new Set(registry)].map(url),
      files,
      categories: [example.kind],
      // `shadcn add` prints this after writing: the colour is the one step the files cannot take.
      ...(examplePalette(id) === 'signature' ? {} : { docs: `Önizlemedeki renk için app/layout.tsx içinde <html data-palette="${examplePalette(id)}"> yaz.` }),
      meta: {
        storyId,
        example: id,
        usage: `import { ${exportName} } from "@/components/blocks/${id}";\n\n<${exportName} />`,
        npm,
        ...(project ? { project: project.id, screenFile } : {}),
        // Everything the command writes, dependencies included.
        installs: [...new Set([...targetsOf({ files }), ...reachable(registry).flatMap((n) => targetsOf(items.get(n)))])],
      },
    })
  }
  return EXAMPLES
}

/** The "## Örnekler" part of llms.txt, grouped by kind. */
export async function exampleIndex({ home, baseUrl }) {
  const { EXAMPLES, KINDS } = await loadCatalog()
  const lines = [
    '',
    '## Örnekler',
    '',
    'Katalogdaki bütün hero, landing, bölüm, ekran ve projeler tek komutla kurulur (Next.js + Tailwind v4):',
    `\`npx shadcn@latest add ${baseUrl}/<id>.json\`, sonra \`import { Ad } from "@/components/blocks/<id>"\` ve \`<Ad />\`.`,
    'Tasarım token\'ları `app/dev-starter.css` olarak gelir; koyu tema `<html data-theme="dark">`.',
  ]
  for (const [kind, info] of Object.entries(KINDS)) {
    lines.push('', `### ${info.title}`, '')
    for (const e of EXAMPLES.filter((x) => x.kind === kind))
      lines.push(`- [${e.name}](${home}/${info.slug}?example=${e.id}): ${e.summary} Kurulum: \`npx shadcn@latest add ${baseUrl}/${e.id}.json\``)
  }
  return lines
}
