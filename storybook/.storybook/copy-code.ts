/**
 * "Kodu Kopyala" on a docs page has to paste into a project and work. Storybook
 * prints the story as rendered: with the catalog's own wrappers (Frame, Gallery,
 * Cell), dates as UTC strings and switches at their default. This turns that text
 * into code a visitor can use, with the import line the registry file needs.
 */

/** Wrappers from stories/_lib/Frame.tsx: they exist only in this catalog. */
const WRAPPERS = ["Frame", "Screen", "Gallery", "Cell"];
/** `false` is what these mean when left out. */
const DEFAULT_OFF = ["disabled", "loading", "invalid", "required", "readOnly", "busy", "pending"];

const REACT = ["useState", "useEffect", "useRef", "useMemo", "useCallback", "useId", "useReducer", "Suspense", "Fragment"].map((name): [string, string] => [name, "react"]);
export type CopyItem = { name: string; file: string; /** File name in the project when it is not `name`. */ installedAs?: string; storyId?: string | null; usage?: string; exports: { values: string[] }; registryDependencies?: string[]; templateFiles?: string[]; npm?: Record<string, string | null> };
const HTML_SHORT = ["a", "b", "p", "i", "u", "s", "q", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "dl", "dt", "dd", "em", "br", "hr", "tr", "td", "th"];

const dedent = (text: string) => {
  const lines = text.split("\n");
  const depth = Math.min(...lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return Number.isFinite(depth) ? lines.map((line) => line.slice(depth)).join("\n") : text;
};

/** Index just past the `>` that ends the tag starting at `from`; braces and strings may contain `>`. */
function tagEnd(code: string, from: number) {
  let depth = 0;
  let quote = "";
  for (let i = from; i < code.length; i++) {
    const c = code[i];
    if (quote) {
      if (c === quote && code[i - 1] !== "\\") quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return i + 1;
  }
  return -1;
}

/** Removes `<Name …>` and `</Name>`, keeps what is between them; a Cell's label stays as a comment. */
function unwrap(code: string, name: string) {
  const open = new RegExp(`^([ \\t]*)<${name}(?=[\\s>])`, "m");
  for (let guard = 0; guard < 200; guard++) {
    const hit = open.exec(code);
    if (!hit) return code;
    const start = hit.index;
    const end = tagEnd(code, start + hit[0].length);
    if (end < 0 || code[end - 2] === "/") return code;
    // The matching close tag has the same indentation: the printer guarantees it.
    const closeTag = `\n${hit[1]}</${name}>`;
    const inline = code.indexOf(`</${name}>`, end);
    const close = code.indexOf(closeTag, end - 1);
    if (close < 0 && inline < 0) return code;
    const label = /\blabel="([^"]+)"/.exec(code.slice(start, end))?.[1];
    const note = name === "Cell" && label ? `${hit[1]}{/* ${label} */}\n` : "";
    if (close >= 0) {
      const inner = dedent(code.slice(end, close).replace(/^\n/, "")).split("\n").map((line) => (line ? hit[1] + line : line)).join("\n");
      code = code.slice(0, start) + note + inner + code.slice(close + closeTag.length);
    } else {
      code = code.slice(0, start) + note + hit[1] + code.slice(end, inline).trim() + code.slice(inline + name.length + 3);
    }
  }
  return code;
}

/** Midnight in the visitor's time zone was written as a date, so show a date. */
const localDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getSeconds() || d.getMilliseconds()) return null;
  const parts = [d.getFullYear(), d.getMonth(), d.getDate()];
  if (d.getHours() || d.getMinutes()) parts.push(d.getHours(), d.getMinutes());
  return `new Date(${parts.join(", ")})`;
};

/** Elements next to each other at the top level need a fragment to be valid JSX. */
const needsFragment = (code: string) => /^\{\/\*/m.test(code) || code.split("\n").filter((line) => /^<[^/]/.test(line)).length > 1;

const IMPORT = /^import (type )?\{([^}]*)\} from "([^"]+)";?[ \t]*\n/;

const rank = (file: string) => (file === "react" ? 0 : file.startsWith("@/") ? 2 : 1);

/**
 * What the printer writes when it cannot print a value: an element created
 * elsewhere, a cut-off text, a component without a name, a function whose body
 * is gone. Handlers are the exception: an empty `onX` is for the reader to fill.
 */
const UNPRINTABLE = /\$\$typeof|Symbol\(react|\[object |function \w*\(\)\s*\{\}|\b(?!on[A-Z])\w+=\{\(\) => \{\}\}|\bundefined\b|<Unknown|<Component\b|<No Display Name|<(?:Context|Styled|ForwardRef|Memo)\(/;
/** `…` inside braces is a cut-off value; in a text or an attribute it is a sentence. */
const CUT_OFF = /[[{(,:]\s*…|…\s*[\]})]/;

/**
 * Pages whose printed examples read well but do not compile: a handler has to return
 * something, a render function or a CSS variable is lost in print. Kept by hand, checked
 * by `storybook/scripts/check-copied-code.mjs`.
 */
const USAGE_ONLY = ["stateful-button", "session-list", "note-card", "password-field", "feedback-widget", "type-poster", "metric-tabs"];

/** The functions below, for one set of components and icon names. Kept free of the registry file so Node can load it too. */
export function createCopyCode(items: readonly CopyItem[], iconNames: readonly string[], shadcnBase = "") {
  const EXPORTS = new Map([
    ...items.flatMap((item) => item.exports.values.map((name): [string, string] => [name, `@/components/ui/${item.installedAs ?? item.name}`])),
    ...REACT,
  ]);
  const BY_PAGE = new Map(items.map((item) => [item.storyId ?? item.name, item]));
  const ICONS = new Set(iconNames);
  const BY_NAME = new Map(items.map((item) => [item.name, item]));
  const BY_FILE = new Map(items.map((item) => [item.installedAs ?? item.name, item]));

  /** The files (under `components/ui/`) an item's own command writes. */
  function written(item: CopyItem, files = new Set<string>(), seen = new Set<string>()) {
    if (seen.has(item.name)) return files;
    seen.add(item.name);
    files.add(item.installedAs ?? item.name);
    // Template parts arrive as `ds-<name>.tsx`.
    for (const path of item.templateFiles ?? []) {
      const part = /^components\/ui\/(.+)\.tsx$/.exec(path)?.[1];
      if (part) files.add(/^[A-Z]/.test(part) ? `ds-${part.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}` : part);
    }
    for (const name of item.registryDependencies ?? []) {
      const next = BY_NAME.get(name);
      if (next) written(next, files, seen);
    }
    return files;
  }

  /**
   * An example may use more parts than its page installs (a button that opens the
   * dialog, a badge in a row). Those are named above the code, in one command.
   */
  function withParts(code: string, componentId?: string): string {
    const page = componentId ? BY_PAGE.get(componentId) : undefined;
    const have = page ? written(page) : new Set<string>();
    const imported = [...code.matchAll(/^(?:import\b[^;'"]*?\bfrom|\} from) "([^"]+)"/gm)].map((m) => m[1]);
    const missing = [...new Set(imported.filter((spec) => spec.startsWith("@/components/ui/")).map((spec) => spec.slice("@/components/ui/".length)))]
      .filter((file) => !have.has(file))
      .flatMap((file) => BY_FILE.get(file) ?? []);
    const lines: string[] = [];
    if (missing.length) {
      const urls = [...(page ? [page] : []), ...missing].map((item) => `${shadcnBase}/${item.name}.json`);
      lines.push("// Bu örnek, sayfadaki komutun getirmediği parçalar da kullanıyor. Hepsi tek komutta:", `// npx shadcn@latest add ${urls.join(" ")}`);
    }
    const icons = imported.includes("lucide-react") && ![...(page ? [page] : []), ...missing].some((item) => "lucide-react" in (item.npm ?? {}));
    if (icons) lines.push("// Örnekteki ikonlar için: npm install lucide-react");
    const moves = [...(page ? [page] : []), ...missing].some((item) => "motion" in (item.npm ?? {}));
    if (moves) lines.push("// Hareketli: kök layout'ta {children} bir kez <BlockRoot contents> ile sarılır, yoksa içerik görünmez kalır (bkz. Projeye Ekle).");
    return lines.length ? `${lines.join("\n")}\n${code}` : code;
  }

  function cleanSource(input: string): string {
    let code = input.trim();
    // Raw story code (functions, objects) is shown as it was written.
    if (!code.startsWith("<")) return input;
    for (const name of WRAPPERS) code = unwrap(code, name);
    code = dedent(code).trim();
    code = code.replace(new RegExp(`\\s+(?:${DEFAULT_OFF.join("|")})=\\{false\\}`, "g"), "");
    code = code.replace(/new Date\("(\d{4}-\d{2}-\d{2}T[\d:.]+Z)"\)/g, (whole, iso: string) => localDate(iso) ?? whole);
    code = code.replace(/<React\.Fragment(?: key="[^"]*")?>/g, "<>").replace(/<\/React\.Fragment>/g, "</>");
    // The printer writes every function as `function x(){}`; a handler left for the reader is an empty arrow.
    code = code.replace(/\b(on[A-Z]\w*)=\{function \w*\(\)\{\}\}/g, "$1={() => {}}");
    if (needsFragment(code)) code = `<>\n${code.split("\n").map((line) => (line ? `  ${line}` : line)).join("\n")}\n</>`;

    return withImports(code);
  }

  /** Tags and calls of the code that a project can import, by file; `unknown` holds the tags nobody exports (helpers local to a story). */
  function resolveNames(code: string) {
    const files = new Map<string, string[]>();
    const unknown: string[] = [];
    const add = (file: string, name: string) => {
      if (!files.get(file)?.includes(name)) files.set(file, [...(files.get(file) ?? []), name]);
    };
    const declared = new Set([...code.matchAll(/\b(?:const|let|function)\s+(\w+)/g)].map((m) => m[1]));
    // `<v` and `<t`: a component whose name the production build has shortened.
    for (const [, tag] of code.matchAll(/<([A-Z][\w.]*|[a-z][\w$]?(?=[\s/>]))/g)) {
      const root = tag.split(".")[0];
      if (HTML_SHORT.includes(tag) || declared.has(root)) continue;
      const file = EXPORTS.get(root) ?? (ICONS.has(root) ? "lucide-react" : undefined);
      if (file) add(file, root);
      else unknown.push(tag);
    }
    for (const [, name] of code.matchAll(/(?<![\w.])([a-z]\w*)(?:<[^()]*>)?\(/g)) {
      const file = EXPORTS.get(name);
      if (file && !declared.has(name)) add(file, name);
    }
    return { files, unknown };
  }

  /** Adds the import lines the code needs to those it already has, one line per file. */
  function withImports(input: string) {
    const files = new Map<string, string[]>();
    let code = input;
    for (let hit = IMPORT.exec(code); hit; hit = IMPORT.exec(code)) {
      const names = hit[2].split(",").map((name) => name.trim()).filter(Boolean);
      files.set(hit[3], [...(files.get(hit[3]) ?? []), ...names.map((name) => (hit![1] ? `type ${name}` : name))]);
      code = code.slice(hit[0].length).replace(/^\n+/, "");
    }
    // Imports of another shape stay where they are, above the code.
    for (const [file, names] of resolveNames(code).files) files.set(file, [...new Set([...(files.get(file) ?? []), ...names])]);
    const lines = [...files].sort(([a], [b]) => rank(a) - rank(b)).map(([file, names]) => `import { ${names.join(", ")} } from "${file}";`);
    return lines.length ? `${lines.join("\n")}${code.startsWith("import ") ? "\n" : "\n\n"}${code}` : code;
  }
  /**
   * The text of one example on a docs page. A story built from its own helper would
   * print `<Demo />`, which nobody can paste: such a page shows the usage written at
   * the top of the component's file instead. `scripts/verify-usages.mjs` type checks both.
   */
  function pageSource(input: string, componentId?: string, storyName?: string): string {
    const clean = cleanSource(input);
    const item = componentId ? BY_PAGE.get(componentId) : undefined;
    if (!item?.usage) return clean;
    const body = clean.replace(/^(?:import .*\n)+\n/, "");
    const usable = !USAGE_ONLY.includes(item.storyId ?? item.name) && body.startsWith("<") && body.length < 4500 && !UNPRINTABLE.test(body) && !CUT_OFF.test(body) && resolveNames(body).unknown.length === 0 && item.exports.values.some((name) => new RegExp(`<${name}\\b`).test(body));
    if (usable) return clean;
    // Say so when the example on screen is another one: its data lives in the catalog.
    const note = storyName && storyName !== "Varsayılan" ? `// "${storyName}" örneği katalogdaki veriyle çizildi. Bu, bileşenin temel kullanımı.\n` : "";
    return note + withImports(item.usage);
  }

  return { cleanSource, withImports, pageSource, withParts };
}
