import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Icons that stories and usage examples show: docs-source.ts writes their import line without shipping all of lucide. */
export function iconNames(): string[] {
  const names = new Set<string>();
  for (const root of [path.resolve(here, "../stories"), path.resolve(here, "../../snippets/ui")]) {
    for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".tsx")) continue;
      for (const [, list] of readFileSync(path.join(root, file), "utf8").matchAll(/import \{([^}]*)\} from ["']lucide-react["']/g))
        for (const name of list.split(",")) if (/^\s*[A-Z]\w*\s*$/.test(name)) names.add(name.trim());
    }
  }
  return [...names].sort();
}
