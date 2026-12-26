// The code behind each example on a docs page, cut out of its story file.
//
//   node scripts/story-code.mjs            write public/story-code/<component>.json, type checked
//   node scripts/story-code.mjs --fast     the same without the type check (dev server)
//   node scripts/story-code.mjs --print=<story id>   one example, to the terminal
//
// Storybook prints a story as it was rendered: a component's data, icons and handlers are lost
// ("<Demo />", "[object Object]"), so "Kodu Kopyala" could only give the component's basic usage.
// This reads the story instead: its JSX without the catalog's frames, the arguments written as
// props, and every constant, helper and import it uses. What does not type check in a project is
// left out and the page falls back (copy-code.ts → pageSource).
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { templateTarget } from "../../scripts/lib/emit.mjs";
import { compileTexts } from "../../scripts/verify-usages.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STORIES = join(ROOT, "stories");
const OUT = join(ROOT, "public", "story-code");
const ts = createRequire(join(ROOT, "package.json"))("typescript");
const K = ts.SyntaxKind;

/** Frames of this catalog; what they hold is the example. */
const WRAPPERS = new Set(["Frame", "Screen", "Gallery", "Cell", "Sahne", "GrafikHucre"]);
/** `false` is what these mean when left out. */
const DEFAULT_OFF = new Set(["disabled", "loading", "invalid", "required", "readOnly", "busy", "pending"]);
/** Longer than this is a page, not an example. */
const LIMIT = 14_000;
const PACKAGES = /^(react|lucide-react|motion\/react|next\/[\w/-]+)$/;

class Skip extends Error {}

const isSpy = (node) => Boolean(node) && ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "fn";

/** Is this identifier a name of something (a property, an attribute) rather than a value being read? */
function isLabel(node) {
  const p = node.parent;
  return (
    (ts.isPropertyAccessExpression(p) && p.name === node) ||
    (ts.isQualifiedName(p) && p.right === node) ||
    (ts.isJsxAttribute(p) && p.name === node) ||
    ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p) || ts.isMethodSignature(p)) && p.name === node) ||
    (ts.isBindingElement(p) && p.propertyName === node)
  );
}

/** One argument as a JSX attribute; empty when leaving it out means the same. */
function attribute(name, value, print) {
  if (value.kind === K.TrueKeyword) return name;
  if (value.kind === K.FalseKeyword && DEFAULT_OFF.has(name)) return "";
  if (ts.isIdentifier(value) && value.text === "undefined") return "";
  if (ts.isStringLiteral(value) && !/["\\\n]/.test(value.text)) return `${name}="${value.text}"`;
  return `${name}={${dedent(print(value))}}`;
}

function openTag(tag, attrs, closed) {
  const line = [tag, ...attrs].join(" ");
  if (line.length < 100 && !line.includes("\n")) return `<${line}${closed ? " />" : ">"}`;
  return `<${tag}\n${attrs.map((a) => indent(a, "  ")).join("\n")}\n${closed ? "/>" : ">"}`;
}

function childText(node, print) {
  const value = unparen(node);
  if (ts.isStringLiteral(value) && !/[{}<>]/.test(value.text)) return value.text;
  const code = dedent(print(value));
  return ts.isJsxElement(value) || ts.isJsxSelfClosingElement(value) || ts.isJsxFragment(value) ? code : `{${code}}`;
}

const around = (open, tag, child) => (child.includes("\n") || open.includes("\n") ? `${open}\n${indent(child, "  ")}\n</${tag}>` : `${open}${child}</${tag}>`);

/**
 * `@live Button -done` above a helper: it only makes the example work in the catalog (a pretended
 * wait, a result line). The copied code uses the component itself, without the helper's own props.
 */
export function withoutLive(text) {
  const live = new Map();
  for (const [, target, drop, name] of text.matchAll(/@live (\w+)((?: -\w+)*)[^/]*\*\/\s*function (\w+)/g)) live.set(name, { target, drop: drop.split(" -").filter(Boolean) });
  if (!live.size) return text;
  const source = ts.createSourceFile("x.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const drops = new Set([...live.values()].flatMap((l) => l.drop));
  const edits = [];
  const visit = (node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxClosingElement(node)) && live.has(node.tagName.getText(source))) {
      const { target, drop } = live.get(node.tagName.getText(source));
      edits.push([node.tagName.getStart(source), node.tagName.end, target]);
      for (const a of node.attributes?.properties ?? []) if (ts.isJsxAttribute(a) && drop.includes(a.name.getText(source))) edits.push([a.getFullStart(), a.end, ""]);
    }
    // The same props in a story's `args`.
    if (ts.isPropertyAssignment(node) && node.name.getText(source) === "args" && ts.isObjectLiteralExpression(node.initializer))
      for (const p of node.initializer.properties)
        if (p.name && drops.has(p.name.getText(source))) edits.push([p.getFullStart(), text[p.end] === "," ? p.end + 1 : p.end, ""]);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return edits.sort((a, b) => b[0] - a[0]).reduce((out, [from, to, by]) => out.slice(0, from) + by + out.slice(to), text);
}

const modules = new Map();
/** Top-level names of a file: its declarations and its imports. */
function moduleOf(file) {
  if (modules.has(file)) return modules.get(file);
  const text = withoutLive(readFileSync(file, "utf8"));
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const decls = new Map();
  const imports = new Map();
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      const clause = node.importClause;
      if (clause?.name) imports.set(clause.name.text, { from, name: "default" });
      const named = clause?.namedBindings;
      if (named && ts.isNamespaceImport(named)) imports.set(named.name.text, { from, name: "*" });
      if (named && ts.isNamedImports(named))
        for (const e of named.elements) imports.set(e.name.text, { from, name: (e.propertyName ?? e.name).text, type: clause.isTypeOnly || e.isTypeOnly });
    } else if (ts.isVariableStatement(node)) {
      const bind = (name) => {
        if (ts.isIdentifier(name)) decls.set(name.text, node);
        else for (const e of name.elements) if (e.name) bind(e.name);
      };
      for (const d of node.declarationList.declarations) bind(d.name);
    } else if ((ts.isFunctionDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isClassDeclaration(node)) && node.name) decls.set(node.name.text, node);
  }
  const mod = { file, text, source, decls, imports };
  modules.set(file, mod);
  return mod;
}

const unparen = (node) => {
  while (node && (ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node) || ts.isAsExpression(node))) node = node.expression;
  return node;
};
const propName = (p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : null);
const propOf = (object, name) => object?.properties.find((p) => propName(p) === name);

const dedent = (text) => {
  const lines = text.split("\n");
  // The first line starts at the node, so its own indentation is already gone.
  const depth = Math.min(...lines.slice(1).filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return Number.isFinite(depth) ? [lines[0], ...lines.slice(1).map((l) => l.slice(depth))].join("\n") : text;
};
const indent = (text, by) => text.split("\n").map((l) => (l ? by + l : l)).join("\n");

/** Arguments of a story as `name → initializer`; spreads of another story's `args` are followed. */
function readArgs(object, mod, into) {
  for (const p of object?.properties ?? []) {
    if (ts.isSpreadAssignment(p)) {
      const e = unparen(p.expression);
      const other = ts.isPropertyAccessExpression(e) && e.name.text === "args" && ts.isIdentifier(e.expression) ? storyObject(mod, e.expression.text) : null;
      if (!other) throw new Skip("spread arguments");
      readArgs(unparen(propOf(other, "args")?.initializer), mod, into);
    } else if (ts.isPropertyAssignment(p) && propName(p)) into.set(propName(p), p.initializer);
    else if (ts.isShorthandPropertyAssignment(p)) into.set(p.name.text, p.name);
    else throw new Skip("arguments of another shape");
  }
  return into;
}

function storyObject(mod, name) {
  const node = mod.decls.get(name);
  if (!node || !ts.isVariableStatement(node)) return null;
  const init = unparen(node.declarationList.declarations.find((d) => ts.isIdentifier(d.name) && d.name.text === name)?.initializer);
  return init && ts.isObjectLiteralExpression(init) ? init : null;
}

const isTag = (node, names) => (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) && names.has((node.openingElement ?? node).tagName.getText());

/** Prints a node of `mod` with the catalog's own parts removed; `scope` says what the story's arguments are called. */
function printer(mod, scope = { args: new Map(), rest: null }) {
  const { text } = mod;

  /** Attributes a `{...args}` stands for, without those the element sets itself further on. */
  const spread = (element, at) => {
    const own = new Set(element.attributes.properties.slice(at + 1).filter(ts.isJsxAttribute).map((a) => a.name.getText()));
    return [...scope.args].filter(([name]) => name !== "children" && !own.has(name) && !scope.taken?.has(name)).map(([name, value]) => attribute(name, value, print)).filter(Boolean);
  };
  const isArgs = (e) => ts.isIdentifier(e) && scope.rest && e.text === scope.rest;

  function opening(node, closed) {
    const attrs = node.attributes.properties;
    const at = attrs.findIndex((a) => ts.isJsxSpreadAttribute(a) && isArgs(a.expression));
    if (at < 0) return null;
    const tag = node.tagName.getText() + (node.typeArguments ? `<${node.typeArguments.map((t) => t.getText()).join(", ")}>` : "");
    return openTag(tag, attrs.flatMap((a, i) => (i === at ? spread(node, i) : [dedent(print(a))])), closed);
  }

  /** What a wrapper holds, as children of whatever comes around it. */
  function inside(node) {
    const kids = node.children.filter((c) => !(ts.isJsxText(c) && !c.text.trim()));
    const label = node.openingElement.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === "label")?.initializer;
    const lines = kids.flatMap((c) => (isTag(c, WRAPPERS) && ts.isJsxElement(c) ? inside(c) : [{ code: dedent(print(c)).trim(), element: !ts.isJsxExpression(c) && !ts.isJsxText(c) }]));
    return label && ts.isStringLiteral(label) ? [{ code: `{/* ${label.text} */}`, element: false }, ...lines] : lines;
  }

  /**
   * The text of a node. Its first line starts at the node, the lines after it keep the
   * indentation of the file: a rewritten part gets that of the line it stood on.
   */
  function print(node) {
    const code = rewrite(node);
    if (code === null) return copy(node);
    if (!code.includes("\n")) return code;
    const start = node.getStart(mod.source);
    const line = text.slice(text.lastIndexOf("\n", start - 1) + 1, start);
    const margin = line.slice(0, line.length - line.trimStart().length);
    return code.split("\n").map((l, i) => (i && l ? margin + l : l)).join("\n");
  }

  /** New text for the parts that only make sense in the catalog; null for everything else. */
  function rewrite(node) {
    if (ts.isJsxElement(node) && isTag(node, WRAPPERS)) {
      const parts = inside(node);
      const nested = ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent);
      if (nested) return parts.map((p) => p.code).join("\n");
      if (parts.length === 1 && parts[0].element) return parts[0].code;
      return `<>\n${parts.map((p) => indent(p.code, "  ")).join("\n")}\n</>`;
    }
    if (ts.isJsxSelfClosingElement(node)) {
      const children = node.attributes.properties.some((a) => ts.isJsxSpreadAttribute(a) && isArgs(a.expression)) && !scope.taken?.has("children") ? scope.args.get("children") : null;
      if (children) {
        return around(opening(node, false), node.tagName.getText(), childText(children, print));
      }
      const open = opening(node, true);
      if (open) return open;
    }
    if (ts.isJsxOpeningElement(node)) {
      const open = opening(node, false);
      if (open) return open;
    }
    // `args.onSelect?.(id)` only told the test runner; `args.value ?? x` is one or the other.
    const spied = (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && isArgs(n.expression.expression) && isSpy(scope.args.get(n.expression.name.text));
    if (ts.isExpressionStatement(node) && spied(node.expression)) return "";
    if (spied(node)) return "undefined";
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === K.QuestionQuestionToken && ts.isPropertyAccessExpression(node.left) && isArgs(node.left.expression)) {
      const value = scope.args.get(node.left.name.text);
      const nothing = !value || value.kind === K.NullKeyword || value.getText() === "undefined";
      return dedent(print(nothing ? node.right : node.left));
    }
    if (ts.isPropertyAccessExpression(node) && isArgs(node.expression)) {
      const value = scope.args.get(node.name.text);
      return value ? (ts.isIdentifier(value) || ts.isLiteralExpression(value) || /^\w+$/.test(value.getText()) ? dedent(print(value)) : `(${dedent(print(value))})`) : "undefined";
    }
    if (isArgs(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) {
      const list = [...scope.args].filter(([name]) => !scope.taken?.has(name)).map(([name, value]) => `${/^\w+$/.test(name) ? name : `"${name}"`}: ${dedent(print(value))}`);
      return list.join(", ").length < 80 && !list.join("").includes("\n") ? `{ ${list.join(", ")} }` : `{\n${list.map((l) => indent(l, "  ")).join(",\n")},\n}`;
    }
    const read = ts.isIdentifier(node) && !isLabel(node) ? scope.names?.get(node.text) : undefined;
    if (read) return ts.isIdentifier(read) || ts.isLiteralExpression(read) || ts.isJsxExpression(node.parent) || ts.isPropertyAssignment(node.parent) ? dedent(print(read)) : `(${dedent(print(read))})`;
    // A spy of the test runner is an empty handler here.
    if (isSpy(node) && mod.imports.get("fn")?.from === "storybook/test")
      return node.arguments[0] ? dedent(print(node.arguments[0])) : ts.isVariableDeclaration(node.parent) ? "(..._: unknown[]) => {}" : "() => {}";
    // Arguments a story changes while it runs are plain state in a project.
    if (ts.isVariableStatement(node)) {
      const d = node.declarationList.declarations[0];
      const call = d.initializer;
      if (call && ts.isCallExpression(call) && call.expression.getText() === "useLocalArgs") {
        const [live, update] = d.name.elements.map((e) => e.name);
        const typed = isArgs(call.arguments[0]) ? `<ComponentProps<typeof ${scope.component}>>` : "";
        const target = ts.isIdentifier(live) ? live.text : "state";
        return [
          `const [${target}, setState] = useState${typed}(${dedent(print(call.arguments[0]))});`,
          `const ${update.text} = (patch: Partial<typeof ${target}>) => setState((now) => ({ ...now, ...patch }));`,
          ...(target === "state" ? [`const ${live.getText()} = state;`] : []),
        ].join("\n");
      }
    }
    if (ts.isJsxAttribute(node) && node.initializer && ts.isJsxExpression(node.initializer)) {
      const plain = copy(node);
      return /^[\w-]+=\{"[^"\\\n]*"\}$/.test(plain) ? plain.replace(/=\{("[^"]*")\}$/, "=$1") : null;
    }
    return null;
  }

  function copy(node) {
    let out = "";
    let at = node.getStart(mod.source);
    ts.forEachChild(node, (child) => {
      const start = child.getStart(mod.source);
      if (start < at) return;
      out += text.slice(at, start) + print(child);
      at = child.end;
    });
    return out + text.slice(at, node.end);
  }
  return print;
}

/** Names a piece of code reads that it does not declare as a property or an attribute. */
function namesIn(code) {
  const source = ts.createSourceFile("x.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = new Set();
  const visit = (node) => {
    if (ts.isIdentifier(node)) {
      if (!isLabel(node)) names.add(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

function resolveRelative(from, file) {
  const base = resolve(dirname(file), from);
  const hit = [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((f) => /\.tsx?$/.test(f) && existsSync(f));
  if (!hit) throw new Skip(`cannot follow ${from}`);
  return hit;
}

/** Where an import of the catalog lands in a project that installed the component. */
function installed(from) {
  if (PACKAGES.test(from)) return from;
  if (from.startsWith("@/components/ui/") || from === "@/lib/utils" || from === "@/lib/motion") return `@/${templateTarget(`${from.slice(2)}.tsx`).replace(/\.tsx$/, "")}`.replace("@/lib/utils", "@/lib/ds-utils");
  throw new Skip(`imports ${from}`);
}

export function storyCode(file, exportName, name) {
  const mod = moduleOf(file);
  const meta = storyObject(mod, "meta");
  const story = storyObject(mod, exportName);
  if (!meta || !story) throw new Skip("story of another shape");
  const args = new Map();
  readArgs(unparen(propOf(meta, "args")?.initializer), mod, args);
  readArgs(unparen(propOf(story, "args")?.initializer), mod, args);

  const renderProp = propOf(story, "render") ?? propOf(meta, "render");
  const statements = [];
  let result;
  if (!renderProp) {
    const component = propOf(meta, "component")?.initializer;
    if (!component) throw new Skip("no component");
    result = element(component.getText(), args, printer(mod));
  } else {
    const render = ts.isMethodDeclaration(renderProp) ? renderProp : unparen(renderProp.initializer);
    if (!render || !(ts.isArrowFunction(render) || ts.isFunctionExpression(render) || ts.isMethodDeclaration(render))) throw new Skip("render of another shape");
    if (render.parameters.length > 1) throw new Skip("render reads the catalog's settings");
    const param = render.parameters[0]?.name;
    const scope = { args, rest: null, taken: new Set(), component: propOf(meta, "component")?.initializer.getText() };
    if (param && ts.isIdentifier(param)) scope.rest = param.text;
    else if (param) {
      for (const e of param.elements) {
        if (e.dotDotDotToken) {
          scope.rest = e.name.text;
          continue;
        }
        const key = (e.propertyName ?? e.name).text;
        scope.taken.add(key);
        const value = args.get(key) ?? e.initializer;
        const uses = render.body.getText().match(new RegExp(`(?<![\\w.])${e.name.text}(?!\\w|:)`, "g"))?.length ?? 0;
        // Written where it is read keeps its type; read twice it needs a name.
        if (uses === 1 && value) (scope.names ??= new Map()).set(e.name.text, value);
        else if (uses) statements.push(`const ${e.name.text} = ${value ? dedent(printer(mod)(value)) + (/^[[{]/.test(value.getText()) ? " as const" : "") : "undefined"};`);
      }
    }
    const print = printer(mod, scope);
    if (ts.isBlock(render.body)) {
      for (const s of render.body.statements) {
        if (ts.isReturnStatement(s) && s.expression) result = dedent(print(unparen(s.expression)));
        else statements.push(dedent(print(s)));
      }
      if (!result || statements.some((s) => /\breturn\b/.test(s) && /^if\b/.test(s))) throw new Skip("render with several ways out");
    } else result = dedent(print(unparen(render.body)));
  }

  const imports = new Map();
  const decls = [];
  const owner = new Map();
  const addImport = (from, imported, local, type) => {
    const key = `${from}`;
    if (!imports.has(key)) imports.set(key, new Map());
    imports.get(key).set(local, { imported, type });
  };
  const need = (code, from) => {
    for (const id of namesIn(code)) {
      const decl = from.decls.get(id);
      if (decl) {
        if (owner.has(id)) {
          if (owner.get(id) !== decl) throw new Skip(`two things called ${id}`);
          continue;
        }
        if (decl === from.decls.get("meta") || /\bStoryObj\b/.test(decl.getText().slice(0, 200))) throw new Skip("reads another story");
        for (const [n, d] of from.decls) if (d === decl) owner.set(n, decl);
        const printed = dedent(printer(from)(decl)).replace(/^export (default )?/, "");
        need(printed, from);
        decls.push(printed);
        continue;
      }
      const entry = from.imports.get(id) ?? (["useState", "ComponentProps"].includes(id) ? { from: "react", name: id, type: id === "ComponentProps" } : null);
      if (!entry) continue;
      if (entry.from.startsWith(".")) {
        const target = moduleOf(resolveRelative(entry.from, from.file));
        if (entry.name !== id || !target.decls.has(id)) throw new Skip(`${id} comes under another name`);
        need(id, target);
      } else {
        const owned = owner.get(id);
        if (owned && owned !== entry.from) throw new Skip(`two things called ${id}`);
        owner.set(id, entry.from);
        addImport(installed(entry.from), entry.name, id, entry.type);
      }
    }
  };
  need([...statements, `(${result})`].join("\n"), mod);
  if (owner.has(name)) name += "Example";

  const lines = [...imports]
    .sort(([a], [b]) => rank(a) - rank(b))
    .flatMap(([from, names]) => {
      const list = [...names];
      const named = list.filter(([, i]) => i.imported !== "default" && i.imported !== "*");
      const onlyTypes = named.length > 0 && named.every(([, i]) => i.type);
      const spec = named.map(([local, i]) => `${i.type && !onlyTypes ? "type " : ""}${i.imported === local ? local : `${i.imported} as ${local}`}`).join(", ");
      return [
        ...list.filter(([, i]) => i.imported === "default").map(([local]) => `import ${local} from "${from}";`),
        ...list.filter(([, i]) => i.imported === "*").map(([local]) => `import * as ${local} from "${from}";`),
        ...(named.length ? [`import ${onlyTypes ? "type " : ""}{ ${spec} } from "${from}";`] : []),
      ];
    });
  const body = [...statements, `return (\n${indent(result, "  ")}\n);`].map((s) => indent(s, "  ")).join("\n");
  const code = [lines.join("\n"), ...decls, `export function ${name}() {\n${body}\n}`].filter(Boolean).join("\n\n").replace(/\n[ \t]+(?=\n)/g, "");
  if (code.length > LIMIT) throw new Skip("longer than an example");
  // A handler or a hook runs in the browser; the file has to say so.
  return /=>|\buse[A-Z]\w*\(/.test(code) ? `"use client";\n\n${code}\n` : `${code}\n`;
}

const rank = (from) => (from === "react" ? 0 : from.startsWith("@/") ? 2 : 1);

/** `<Component …args />` for a story that has no `render`. */
function element(tag, args, print) {
  const attrs = [...args].filter(([name]) => name !== "children").map(([name, value]) => attribute(name, value, print)).filter(Boolean);
  const children = args.get("children");
  return children ? around(openTag(tag, attrs, false), tag, childText(children, print)) : openTag(tag, attrs, true);
}

/** Story files of the documented pages: what "Kodu Kopyala" can be pressed on. */
function storyFiles() {
  return readdirSync(STORIES, { recursive: true })
    .map((f) => join(STORIES, String(f)))
    .filter((f) => f.endsWith(".stories.tsx"));
}

const pascal = (s) => s.split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
/** Story id from the export name, as Storybook writes it. */
const storyId = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-z])(\d)/g, "$1-$2").toLowerCase();

export function allStoryCode({ only } = {}) {
  const codes = {};
  const skipped = {};
  for (const file of storyFiles()) {
    const mod = moduleOf(file);
    const meta = storyObject(mod, "meta");
    const id = propOf(meta, "id")?.initializer.text;
    const title = propOf(meta, "title")?.initializer.text ?? "";
    if (!id || !/^(Bileşenler|Grafikler|Bloklar)\//.test(title)) continue;
    for (const [name, node] of mod.decls) {
      if (!ts.isVariableStatement(node) || !node.modifiers?.some((m) => m.kind === K.ExportKeyword)) continue;
      const key = `${id}--${storyId(name)}`;
      if (only && key !== only) continue;
      const own = pascal(id);
      try {
        codes[key] = storyCode(file, name, name.startsWith(own) ? name : own + name);
      } catch (error) {
        if (!(error instanceof Skip)) throw new Error(`${key}: ${error.message}`, { cause: error });
        skipped[key] = error.message;
      }
    }
  }
  return { codes, skipped };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const only = args.find((a) => a.startsWith("--print="))?.slice(8);
  const { codes, skipped } = allStoryCode({ only });
  if (!args.includes("--fast")) {
    const failed = compileTexts(codes);
    for (const [key, problems] of Object.entries(failed)) {
      skipped[key] = problems[0];
      if (!only) delete codes[key];
    }
  }
  if (only) {
    console.log(codes[only] ?? "", skipped[only] ?? "");
  } else {
    // A page without examples of its own gets an empty file: the catalog asks every page, and a 404 is noise.
    const pages = {};
    for (const file of readdirSync(STORIES, { recursive: true })) {
      if (!String(file).endsWith(".stories.tsx")) continue;
      const id = /title: "[^"]+",\s*id: "([^"]+)"/.exec(readFileSync(join(STORIES, String(file)), "utf8"))?.[1];
      if (id) pages[id] = {};
    }
    for (const [key, code] of Object.entries(codes)) (pages[key.split("--")[0]] ??= {})[key] = code;
    mkdirSync(OUT, { recursive: true });
    for (const f of readdirSync(OUT)) if (!pages[basename(f, ".json")]) rmSync(join(OUT, f));
    for (const [id, page] of Object.entries(pages)) writeFileSync(join(OUT, `${id}.json`), JSON.stringify(page));
    if (args.includes("--why")) for (const [key, why] of Object.entries(skipped)) console.log(`- ${key}: ${why}`);
    console.log(`✓ ${Object.keys(codes).length} examples written with their own code, ${Object.keys(skipped).length} left to the fallback`);
  }
}
