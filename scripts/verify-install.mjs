#!/usr/bin/env node
/**
 * verify-install — proves that example blocks install and build in a real project.
 *
 *   node scripts/verify-install.mjs hero-calm section-pricing
 *   node scripts/verify-install.mjs all --src --dir /tmp/trial
 *   node scripts/verify-install.mjs hero-calm --shots http://localhost:6106
 *   node scripts/verify-install.mjs date-picker dialog --shots http://localhost:6106
 *
 * OPT-IN: needs the network (create-next-app, shadcn, npm, Google Fonts) and
 * takes minutes, so it is not part of check.sh or CI.
 *
 * What it does:
 *   1. makes a base project once per layout (`create-next-app@latest` + `shadcn init -d`),
 *   2. builds the registry against a local static server,
 *   3. copies the base and runs `npx shadcn@latest add <url> -y` for each id,
 *   4. writes `app/<id>/page.tsx` with only the smallest usage (meta.usage),
 *   5. runs `next build` and `tsc --noEmit`.
 *   A library component is installed the way its page tells: the tokens item once, the motion
 *   provider around the layout, then the component; its page is the code of its first story
 *   (`cd storybook && npm run story:code` writes it). A build is not enough for these: look at the shots.
 *   --shots <storybook url>  screenshots every page and its catalog story at
 *                            1440 and 390, light and dark (Playwright from storybook/).
 *
 * Options: --dir <work dir>  --src (use a src/ layout)  --name <run folder>  --port <n>
 */

import { execFileSync, spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { REPO } from './lib/ui-graph.mjs'
import { loadCatalog } from './lib/blocks.mjs'

const argv = process.argv.slice(2)
const option = (name, fallback) => {
  const at = argv.indexOf(`--${name}`)
  return at < 0 ? fallback : argv.splice(at, 2)[1]
}
const flag = (name) => {
  const at = argv.indexOf(`--${name}`)
  if (at >= 0) argv.splice(at, 1)
  return at >= 0
}
const DIR = resolve(option('dir', join(tmpdir(), 'dev-starter-install')))
const SHOTS = option('shots')
const SRC = flag('src')
const RUN = option('name', 'run')
const PORT = Number(option('port', '6199'))

const { EXAMPLES, KINDS } = await loadCatalog()
const ids = argv[0] === 'all' ? EXAMPLES.map((e) => e.id) : argv
const STORY_CODE = join(REPO, 'storybook/public/story-code')
const COMPONENTS = new Map(JSON.parse(readFileSync(join(REPO, 'snippets/ui/registry.json'), 'utf8')).items.filter((i) => i.storyId).map((i) => [i.name, i.storyId]))
const isComponent = (id) => !EXAMPLES.some((e) => e.id === id) && COMPONENTS.has(id)
const unknown = ids.filter((id) => !EXAMPLES.some((e) => e.id === id) && !isComponent(id))
if (!unknown.length && ids.some(isComponent) && !existsSync(STORY_CODE)) {
  console.error('Story code is missing: cd storybook && npm run story:code')
  process.exit(1)
}
if (!ids.length || unknown.length) {
  console.error(unknown.length ? `Unknown example: ${unknown.join(', ')}` : 'Usage: node scripts/verify-install.mjs <id...|all>')
  process.exit(1)
}

const env = { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' }
const sh = (cwd, command, args) => execFileSync(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString()
/** Asynchronous, so the registry server in this process keeps answering. */
const run = (cwd, command, args) =>
  new Promise((done, fail) => {
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let output = ''
    child.stdout.on('data', (d) => (output += d))
    child.stderr.on('data', (d) => (output += d))
    child.on('close', (code) => (code ? fail(new Error(`${command} ${args.join(' ')}\n${output.slice(-6000)}`)) : done(output)))
  })

mkdirSync(DIR, { recursive: true })
const base = join(DIR, SRC ? 'base-src' : 'base-nosrc')
if (!existsSync(join(base, 'components.json'))) {
  console.log(`› base project ${basename(base)}`)
  // Built aside and renamed: parallel shards that share --dir must not write into the same folder.
  const draft = `${base}-${process.pid}`
  sh(DIR, 'npx', ['--yes', 'create-next-app@latest', basename(draft), '--ts', '--tailwind', '--app', SRC ? '--src-dir' : '--no-src-dir', '--eslint', '--import-alias', '@/*', '--use-npm', '--yes'])
  sh(draft, 'npx', ['--yes', 'shadcn@latest', 'init', '-d'])
  if (!existsSync(join(base, 'components.json'))) {
    rmSync(base, { recursive: true, force: true })
    renameSync(draft, base)
  }
}

const baseUrl = `http://localhost:${PORT}/r`
const registry = join(DIR, `registry-${PORT}`)
rmSync(registry, { recursive: true, force: true })
execFileSync('node', [join(REPO, 'scripts/build-ui-registry.mjs'), '--out', registry], { env: { ...env, UI_REGISTRY_URL: baseUrl }, stdio: ['ignore', 'ignore', 'inherit'] })
const server = createServer((req, res) => {
  const file = join(registry, basename(req.url.split('?')[0]))
  if (!existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': 'application/json' })
  createReadStream(file).pipe(res)
}).listen(PORT)

const project = join(DIR, RUN)
rmSync(project, { recursive: true, force: true })
// APFS clone on macOS: a full copy, node_modules included, in seconds.
execFileSync('cp', [process.platform === 'darwin' ? '-Rc' : '-R', base, project])
const root = join(project, SRC ? 'src' : '.')

const failed = []
/** Installs one component with everything its first story imports, and renders that story. */
async function addComponent(id) {
  const codes = Object.entries(JSON.parse(readFileSync(join(STORY_CODE, `${COMPONENTS.get(id)}.json`), 'utf8')))
  const [storyId, code] = codes[0] ?? []
  if (!code) throw new Error('no story code of its own')
  const used = [...code.matchAll(/from "@\/components\/ui\/(?:ds-)?([a-z0-9-]+)"/g)].map(([, name]) => name)
  const urls = [...new Set([id, ...used])].filter((name) => existsSync(join(registry, `${name}.json`))).map((name) => `${baseUrl}/${name}.json`)
  await run(project, 'npx', ['--yes', 'shadcn@latest', 'add', ...urls, '-y'])
  const name = code.match(/export (?:default )?function (\w+)/)?.[1]
  mkdirSync(join(root, 'app', id), { recursive: true })
  writeFileSync(join(root, 'app', id, 'sample.tsx'), code)
  writeFileSync(join(root, 'app', id, 'page.tsx'), `import { ${name} } from "./sample";\n\nexport default function Page() {\n  return <main className="min-h-dvh bg-page p-6 text-body"><${name} /></main>;\n}\n`)
  storyOf.set(id, storyId)
}
const storyOf = new Map()
if (ids.some(isComponent)) {
  await run(project, 'npx', ['--yes', 'shadcn@latest', 'add', `${baseUrl}/tokens.json`, '-y'])
  const layout = join(root, 'app/layout.tsx')
  writeFileSync(layout, `import { MotionProvider } from "@/components/motion/MotionProvider";\n${readFileSync(layout, 'utf8').replace('{children}', '<MotionProvider>{children}</MotionProvider>')}`)
}

for (const id of ids) {
  try {
    if (isComponent(id)) {
      await addComponent(id)
      console.log(`✓ add ${id}`)
      continue
    }
    const out = await run(project, 'npx', ['--yes', 'shadcn@latest', 'add', `${baseUrl}/${id}.json`, '-y'])
    if (/would you like to overwrite/i.test(out)) throw new Error('shadcn asked to overwrite a file')
    const { meta } = JSON.parse(readFileSync(join(registry, `${id}.json`), 'utf8'))
    const [importLine, element] = meta.usage.split('\n\n')
    mkdirSync(join(root, 'app', id), { recursive: true })
    writeFileSync(join(root, 'app', id, 'page.tsx'), `${importLine}\n\nexport default function Page() {\n  return ${element};\n}\n`)
    console.log(`✓ add ${id}`)
  } catch (error) {
    failed.push(id)
    console.error(`✖ add ${id}\n${error.message}`)
  }
}
server.close()

for (const [label, args] of [['next build', ['next', 'build']], ['tsc', ['tsc', '--noEmit']]]) {
  try {
    await run(project, 'npx', args)
    console.log(`✓ ${label}`)
  } catch (error) {
    failed.push(label)
    console.error(`✖ ${label}\n${error.message}`)
  }
}

if (SHOTS && !failed.includes('next build')) await screenshots()
console.log(failed.length ? `\n✖ failed: ${failed.join(', ')}` : `\n✓ ${ids.length} item(s) installed and built in ${project}`)
process.exit(failed.length ? 1 : 0)

async function screenshots() {
  const { chromium } = createRequire(join(REPO, 'storybook', 'package.json'))('playwright')
  const app = spawn('npx', ['next', 'start', '-p', String(PORT + 1)], { cwd: project, env, stdio: 'ignore', detached: true })
  const origin = `http://localhost:${PORT + 1}`
  for (let i = 0; i < 100; i++) {
    if (await fetch(origin).then(() => true, () => false)) break
    await new Promise((r) => setTimeout(r, 200))
  }
  const out = join(DIR, 'shots', RUN)
  mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  const errors = []
  for (const id of ids) {
    const example = EXAMPLES.find((e) => e.id === id) ?? { storyId: storyOf.get(id) }
    for (const width of [1440, 390]) {
      for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
        const log = (text) => errors.push(`${id} ${width} ${theme}: ${text.slice(0, 200)}`)
        page.on('pageerror', (e) => log(e.message))
        page.on('console', (m) => m.type() === 'error' && log(m.text()))
        const shoot = async (url, kind, apply) => {
          await page.goto(url, { waitUntil: 'load', timeout: 60_000 })
          // A dev server keeps a socket open; a quiet network is welcome, not required.
          await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {})
          if (apply) await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme)
          await page.waitForTimeout(1200)
          await page.screenshot({ path: join(out, `${id}-${width}-${theme}-${kind}.png`) })
        }
        await shoot(`${origin}/${id}`, 'installed', true)
        page.removeAllListeners('console')
        page.removeAllListeners('pageerror')
        await shoot(`${SHOTS}/iframe.html?id=${example.storyId}&viewMode=story&globals=theme:${theme}`, 'catalog', false)
        await page.close()
      }
    }
    console.log(`✓ shots ${id}${example.kind ? ` (${KINDS[example.kind].slug})` : ''}`)
  }
  await browser.close()
  process.kill(-app.pid)
  writeFileSync(join(out, 'console-errors.txt'), errors.join('\n'))
  console.log(`shots: ${out} (${errors.length} console error(s))`)
}
