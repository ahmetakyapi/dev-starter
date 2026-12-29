import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/nextjs-vite";
import tailwindcss from "@tailwindcss/vite";
import { iconNames } from "./icon-names";
import { resolveAt } from "./resolve-at";
import type { Plugin } from "vite";

/**
 * Şablonun sunucu tarafı küçük dosya denetimleri (ör. `HeroMedia`:
 * `existsSync(path.join(process.cwd(), "public", …))`) tarayıcıda çalışmaz.
 * Yalnızca `templates/` altından gelen `node:fs` / `node:path` içe aktarımları
 * sahte modüle gider: dosya "yok" sayılır, şablon görselsiz yedeğini çizer
 * (gerçek şablonda görsel dosyası olmadığında yaptığının aynısı).
 */
function serverShims(repoRoot: string): Plugin {
  const templates = path.join(repoRoot, "templates");
  const ids: Record<string, string> = {
    "node:fs": "\0shim:fs",
    fs: "\0shim:fs",
    "node:path": "\0shim:path",
    path: "\0shim:path",
  };
  return {
    name: "dev-starter:server-shims",
    enforce: "pre",
    resolveId(source, importer) {
      if (!importer || !ids[source]) return null;
      return path.normalize(importer).startsWith(templates + path.sep) ? ids[source] : null;
    },
    load(id) {
      if (id === "\0shim:fs") return "export const existsSync = () => false; export default { existsSync };";
      if (id === "\0shim:path")
        return "export const join = (...p) => p.filter(Boolean).join('/'); export default { join };";
      return null;
    },
  };
}

/**
 * Landing şablonunun site sabitleri (`templates/landing/lib/site.ts`) yer
 * tutucu taşır (`PROJECT_NAME`); `/new-project` onları değiştirir, dosyaya
 * dokunulmaz. Katalogda ham yer tutucu görünmesin diye bu modül hangi yoldan
 * istenirse istensin (`@/lib/site`, `./site`) kurgusal markalı stub'a gider.
 * Önce normal çözülür, sonuç şablon dosyasıysa değiştirilir: yol yazımı ne
 * olursa olsun kaçmaz.
 */
function landingSiteStub(repoRoot: string, stub: string): Plugin {
  const siteFile = path.join(repoRoot, "templates/landing/lib/site.ts");
  return {
    name: "dev-starter:landing-site-stub",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!/(^|\/)site(\.ts)?$/.test(source)) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      return resolved && path.normalize(resolved.id.split("?")[0]) === siteFile ? stub : null;
    },
  };
}

/**
 * The cover and the showcase count stories by reading every story file as raw text,
 * which shipped 1.9 MB of source to the first screen. They only parse three `meta` fields,
 * the `export const X: Story` lines and the snippet imports, so ship just those.
 * The flagship coverage badge reads its sibling files the same way.
 */
function storyOutlines(): Plugin {
  return {
    name: "dev-starter:story-outlines",
    enforce: "pre",
    load(id) {
      if (!/(\.stories|\/stories\/flagship\/[^/]+)\.tsx\?raw$/.test(id)) return null;
      const file = id.slice(0, id.indexOf("?"));
      const text = readFileSync(file, "utf8");
      // Of the `meta` object only its own `title`, `id`, `tags` and `component` lines are read.
      const meta = text.match(/^const meta[\s\S]*?\n\}/m)?.[0] ?? "";
      const fields = meta.match(/^  (?:title|id|tags|component):.*$/gm) ?? [];
      const parts = [
        ...(text.match(/^import\b[^;]*?from\s*["']@\/components\/ui\/[\w-]+["'];?/gm) ?? []),
        ...(fields.length ? ["const meta = {", ...fields, "}"] : []),
        ...(text.match(/^export const \w+\s*:\s*Story\b/gm) ?? []),
      ];
      this.addWatchFile(file);
      return `export default ${JSON.stringify(parts.join("\n"))};`;
    },
  };
}

/**
 * The prop tables showed `unknown` for every `readonly X[]`: the documentation parser does not
 * know the `readonly` operator. It reads the same source without it; the types are gone from
 * the output anyway, and equal length keeps the source map right.
 */
function readablePropTypes(repoRoot: string): Plugin {
  const parts = [path.join(repoRoot, "snippets/ui"), path.join(repoRoot, "templates/landing/components/ui")];
  return {
    name: "dev-starter:readable-prop-types",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith(".tsx") || !parts.some((dir) => path.normalize(id).startsWith(dir + path.sep))) return null;
      return { code: code.replace(/(?<=\?: |: |\| )readonly (?=[\w({["'])/g, " ".repeat(9)), map: null };
    },
  };
}

// Accessibility and component tests run while developing and in Vitest. In the published
// build they ran on every visit and visitors paid for axe.
const PUBLISHED = process.argv.includes("build");

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");

/**
 * Vitest koşusunda (`SB_VITEST=1`) hikaye klasörleri tek tek sayılır; dışlananlar
 * `storybook/TEST-DURUMU.md`de gerekçesiyle yazılıdır. Klasör adı eklemek yeterli.
 */
const TEST_EXCLUDED_DIRS: string[] = [];
function vitestStories(): string[] {
  const root = path.resolve(here, "../stories");
  const dirs = readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory() && !TEST_EXCLUDED_DIRS.includes(e.name));
  return [
    ...dirs.map((d) => `../stories/${d.name}/**/*.stories.@(ts|tsx)`),
    "../stories/*.stories.@(ts|tsx)",
  ];
}

/** Date of the newest dated entry in CHANGELOG.md; the cover shows it as "Güncellendi". */
function lastUpdate(): string {
  const dates = [...readFileSync(path.join(repoRoot, "CHANGELOG.md"), "utf8").matchAll(/^#{2,3} .*(\d{4}-\d{2}-\d{2})\s*$/gm)].map((m) => m[1]);
  if (!dates.length) throw new Error("CHANGELOG.md has no dated entry");
  return dates.sort().at(-1) as string;
}

const config: StorybookConfig = {
  framework: { name: "@storybook/nextjs-vite", options: {} },
  // SB_STORIES: yalnızca bir klasörü derlemek için (paralel çalışırken başkasının
  // yarım dosyası derlemeyi kırmasın). Örn. SB_STORIES=Grafikler
  stories: process.env.SB_VITEST
    ? vitestStories()
    : process.env.SB_STORIES
      ? [`../stories/${process.env.SB_STORIES}/**/*.mdx`, `../stories/${process.env.SB_STORIES}/**/*.stories.@(ts|tsx)`]
      : ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", ...(PUBLISHED ? [] : ["@storybook/addon-a11y", "@storybook/addon-vitest"])],
  // public/r: shadcn kaydı (scripts/build-ui-registry.mjs üretir) → /r/<ad>.json
  // The landing template's own images (/vista) are served from their one place.
  staticDirs: ["../public", "../../templates/landing/public"],
  // Katalog kendi kapağıyla açılır: Storybook'un tanıtım kartları ve
  // güncelleme bildirimi bu yüzü örtmesin.
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  features: { sidebarOnboardingChecklist: false },
  async viteFinal(config) {
    config.plugins = [
      serverShims(repoRoot),
      readablePropTypes(repoRoot),
      storyOutlines(),
      landingSiteStub(repoRoot, path.join(here, "stubs/landing-site.ts")),
      resolveAt(repoRoot), tailwindcss(), ...(config.plugins ?? [])];
    config.define = { ...config.define, "process.cwd": '(() => "")', __CATALOG_UPDATED__: JSON.stringify(lastUpdate()), __ICON_NAMES__: JSON.stringify(iconNames()) };
    // Component names survive minifying: the docs print them ("<ChatComposer …>", not "<d …>").
    const output = config.build?.rolldownOptions?.output;
    config.build = {
      ...config.build,
      rolldownOptions: { ...config.build?.rolldownOptions, output: Array.isArray(output) ? output.map((o) => ({ ...o, keepNames: true })) : { ...output, keepNames: true } },
    };
    // Depo kökündeki snippet ve şablon dosyaları storybook/ dışında: Vite'ın
    // dosya sunucusu onlara izin vermeli.
    config.server = { ...config.server, fs: { ...config.server?.fs, allow: [repoRoot] } };
    // Depo kökündeki dosyalar çıplak paketleri (lucide-react, @base-ui/react…)
    // kendi konumlarından, yani kökteki node_modules'tan arar; orada yoklar ya
    // da başka sürümdeler. dedupe hepsini storybook/node_modules'tan çözer
    // (tek React kopyası da buna bağlı).
    config.resolve = {
      ...config.resolve,
      dedupe: [
        ...(config.resolve?.dedupe ?? []),
        "react",
        "react-dom",
        "next",
        "motion",
        "lucide-react",
        "@base-ui/react",
        "clsx",
        "tailwind-merge",
        "three",
        "@react-three/fiber",
        "zod",
      ],
    };
    return config;
  },
};

export default config;
