// Is every import of a shown example installed by a command shown with it? Coverage is read
// from the built registry (`/r/<name>.json`, what `shadcn add` writes), not from the code that
// prints the command.
import { createRequire } from "node:module";
import registry from "../../snippets/ui/registry.json" with { type: "json" };
import { templateTarget } from "../../scripts/lib/emit.mjs";
import { createCopyCode } from "../.storybook/copy-code.ts";

const ts = createRequire(new URL("../package.json", import.meta.url))("typescript");
const items = [...registry.items, ...registry.templateItems];
const pageOf = (id) => items.find((i) => i.storyId === id) ?? items.find((i) => i.name === id);
export const { withParts } = createCopyCode(items, [], registry.shadcnBase);

const nameOf = (url) => url.split("/").pop().replace(/\.json$/, "");

export function importChecker(base) {
  const cache = new Map();
  const load = (name) => {
    if (!cache.has(name)) cache.set(name, fetch(`${base}/r/${name}.json`).then((res) => (res.ok ? res.json() : null)));
    return cache.get(name);
  };
  async function installed(names) {
    const modules = new Set();
    const packages = new Set(["react", "react-dom", "next"]);
    const queue = [...names];
    const seen = new Set();
    while (queue.length) {
      const name = queue.shift();
      if (seen.has(name)) continue;
      seen.add(name);
      const item = await load(name);
      if (!item) continue;
      for (const dep of item.dependencies ?? []) packages.add(dep.replace(/(?<=.)@[^@/]*$/, ""));
      for (const file of item.files ?? []) {
        const target = file.target ?? templateTarget(file.path.replace(/^templates\/landing\//, "").replace(/^snippets\//, "components/"));
        modules.add(`@/${target.replace(/\.tsx?$/, "")}`);
      }
      queue.push(...(item.registryDependencies ?? []).map(nameOf));
    }
    return { modules, packages };
  }
  /** Error lines for one shown text of the docs page `id`. */
  return async function uncovered(id, label, text) {
    const names = [...text.matchAll(/^\/\/ npx shadcn@latest add (.+)$/gm)].flatMap((m) => m[1].trim().split(/\s+/).map(nameOf));
    const page = pageOf(id);
    const { modules, packages } = await installed([...(page ? [page.name] : []), ...names]);
    for (const [, list] of text.matchAll(/npm install (.+)$/gm)) for (const name of list.trim().split(/\s+/)) packages.add(name);
    const problems = [];
    for (const { fileName: spec } of ts.preProcessFile(text, true, true).importedFiles) {
      if (spec.startsWith(".")) continue;
      const pkg = spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");
      if (spec.startsWith("@/") ? !modules.has(spec) : !packages.has(pkg)) problems.push(`✗ ${id} › ${label}: imports "${spec}" that no shown command installs`);
    }
    return problems;
  };
}
