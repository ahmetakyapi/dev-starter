import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { storyNameFromExport, toId } from "./story-id";
import { EXAMPLES, storiesOf } from "../stories/examples/catalog";
import { SEARCH_ALIASES } from "./search-aliases";
import { buildCatalog, buildDocs, closest, fold, groupResults, search, stems, suggest, type Doc, type IndexEntry, type RegistryItem } from "./search-core";
import { EXPECTED } from "./search-queries";

/* Kök `npm test` koşar (derlenmiş katalog gerekmez): hikaye dosyalarının meta
   başlığı ve kimliğinden belge girdileri, kayıttan açıklamalar okunur. */
const here = path.dirname(fileURLToPath(import.meta.url));
const stories = path.join(here, "../stories");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? files(p) : p.endsWith(".stories.tsx") ? [p] : [];
  });
}

const entries: IndexEntry[] = [];
for (const f of files(stories)) {
  const s = readFileSync(f, "utf8");
  const m = s.match(/title: "([^"]+)",\s*\n\s*id: "([^"]+)"/);
  if (!m) continue;
  const [, title, id] = m;
  if (/tags: \[[^\]]*"autodocs"/.test(s)) entries.push({ id: `${id}--docs`, type: "docs", title, name: "Docs" });
  for (const ex of s.matchAll(/^export const (\w+)[^=]*=\s*\{[\s\S]*?name: "([^"]+)"/gm)) {
    entries.push({ id: `${id}--${ex[1].toLowerCase()}`, type: "story", title, name: ex[2] });
  }
}
const registry = (JSON.parse(readFileSync(path.join(here, "../public/r/registry.json"), "utf8")) as { items: RegistryItem[] }).items;
const docs = buildDocs(entries, registry, SEARCH_ALIASES);
const top = (q: string) => search(docs, q)[0]?.doc;

describe("katalog araması", () => {
  it("drops words found apart in a long description", () => {
    expect(search(docs, "date picker").map((r) => r.doc.code)).not.toContain("status-icon");
    expect(top("date picker")?.code).toBe("date-picker");
  });

  it("Türkçe harfleri katlar", () => {
    expect(fold("Iğdır İŞÇİ Çağrı")).toBe("igdir isci cagri");
  });

  it.each([
    ["combo", "combobox"],
    ["combobox", "combobox"],
    ["comobox", "combobox"], // iki harf yer değiştirmiş
    ["aramalı seçim", "combobox"],
    ["aramali secim", "combobox"],
    ["autocomplete", "combobox"],
    ["sidebar", "app-shell"],
    ["kenar çubuğu", "app-shell"],
    ["modal", "dialog"],
    ["drawer", "sheet"],
    ["hamburger", "sheet"],
    ["datepicker", "date-picker"],
    ["tarih seçici", "date-picker"],
    ["toast", "toast"],
    ["snackbar", "toast"],
    ["tablo", "data-table"],
    ["sekme", "tabs"],
    ["dropdown", "dropdown-menu"],
    ["login", "auth-card"],
    ["otp", "input-otp"],
    ["tooltp", "tooltip"], // eksik harf
  ])("%s → %s", (q, code) => {
    expect(top(q)?.code).toBe(code);
  });

  it("grup adıyla bütün grubu bulur", () => {
    const charts = search(docs, "chart").filter((r) => r.doc.group[0] === "Grafikler");
    expect(charts.length).toBeGreaterThan(10);
  });

  it("örnek adıyla bileşenin o örneğine gider ama bileşenin önüne geçmez", () => {
    const r = search(docs, "sekmeler alt çizgi");
    expect(r.some((x) => x.doc.variantOf === "Sekmeler")).toBe(true);
  });

  it("anlamsız sorguda sonuç yok, yakın ad önerilir", () => {
    expect(search(docs, "qqqzzz")).toHaveLength(0);
    expect(suggest(docs, "dilaog")?.code).toBe("dialog");
    expect(top("dialgo")?.code).toBe("dialog");
  });

  it("eş anlam listesindeki her kod bir belge sayfasına karşılık gelir", () => {
    // Pages have no code; they are named by their story id.
    const known = new Set(docs.flatMap((d) => [d.code, d.path.replace("/story/", "")]));
    expect(Object.keys(SEARCH_ALIASES).filter((k) => !known.has(k))).toEqual([]);
  });
});

/* The catalogue search asserts on the list the dialog renders, so it needs the
   real story ids: export names are turned into ids the way Storybook does it. */
const catalogEntries: IndexEntry[] = files(stories).flatMap((f) => {
  const source = readFileSync(f, "utf8");
  // Story args carry `title:` too: read only the meta object.
  const meta = source.match(/^const meta\b[^{]*\{[\s\S]*?^\}/m)?.[0] ?? source.match(/^export default \{[\s\S]*?^\}/m)?.[0] ?? "";
  const title = meta.match(/\btitle: "([^"]+)"/)?.[1];
  if (!title) return [];
  const id = meta.match(/\bid: "([^"]+)"/)?.[1] ?? title;
  const list: IndexEntry[] = /tags: \[[^\]]*"autodocs"/.test(source) ? [{ id: `${toId(id, "x").replace(/--x$/, "")}--docs`, type: "docs", title, name: "Docs" }] : [];
  for (const [, key, body] of source.matchAll(/^export const (\w+)[^=]*=\s*(.*(?:\n(?!export ).*)*)/gm)) {
    const name = body.match(/(?:^\{\s*|^ {2})name: "([^"]+)"/m)?.[1] ?? storyNameFromExport(key);
    list.push({ id: toId(id, storyNameFromExport(key)), type: "story", title, name });
  }
  return list;
});
const catalog = buildCatalog(catalogEntries, registry, SEARCH_ALIASES);
const target = (d: Doc) => {
  if (d.example) return `example:${d.example}`;
  if (d.kind === "gallery") return `gallery:${d.exampleKind}`;
  return d.kind === "component" ? `code:${d.code}` : `story:${d.path.replace(/^\/\w+\//, "")}`;
};
const rendered = (q: string) => groupResults(search(catalog, q)).flatMap((section) => section.docs).map(target);

describe("catalogue search", () => {
  it("has at least 60 expectations", () => {
    expect(EXPECTED.length).toBeGreaterThanOrEqual(60);
  });

  it.each(EXPECTED.map((c) => [c.q, c] as const))("%s", (q, { first, all, any }) => {
    const list = rendered(q);
    const top = list.slice(0, 3);
    if (first) expect(list[0]).toBe(first);
    for (const t of all ?? []) expect(top).toContain(t);
    if (any) expect(top.filter((t) => any.includes(t)), top.join(", ")).not.toHaveLength(0);
  });

  it("lists an example once, not again as a story page", () => {
    const covered = new Set(EXAMPLES.filter((x) => x.kind !== "project").flatMap((x) => storiesOf(x).map((s) => s.storyId)));
    const again = catalog.filter((d) => d.kind === "page" && covered.has(d.path.replace(/^\/story\//, "")));
    expect(again.map((d) => d.path)).toEqual([]);
    expect(catalog.filter((d) => d.kind === "page" && /\/(heroes|landings|sections|screens|projects)--overview$/.test(d.path))).toEqual([]);
    expect(catalog.filter((d) => d.group[0] === "Ekranlar" && /landing-|sample-heroes|inbox-page|sign-in-page/.test(d.path))).toEqual([]);
  });

  it("keeps single screens of the demo apps reachable", () => {
    const paths = catalog.map((d) => d.path);
    expect(paths).toContain("/story/demo-app--ticket-detail");
    expect(paths).toContain("/story/portal--customers");
  });

  it("caps each group and counts what it hides, without losing results", () => {
    const results = search(catalog, "chart");
    const closed = groupResults(results);
    expect(closed.every((s) => s.docs.length <= 5)).toBe(true);
    expect(closed.reduce((n, s) => n + s.docs.length + s.hidden, 0)).toBe(results.length);
    const key = closed.find((s) => s.hidden > 0)!.key;
    expect(groupResults(results, new Set([key])).find((s) => s.key === key)!.hidden).toBe(0);
  });

  it("cuts Turkish endings only down to whole words", () => {
    expect(stems("fiyatlar")).toContain("fiyat");
    expect(stems("menusu")).toContain("menu");
    expect(stems("girisi")).toContain("giris");
    expect(search(catalog, "qqqlar")).toHaveLength(0);
    // No synonym and no prefix hit: only the stripped ending finds the page.
    const page: Doc = { path: "/story/x--y", kind: "page", name: "Renk", group: [], aliases: [], variants: [] };
    expect(search([page], "renkleri")).toHaveLength(1);
    expect(search([page], "rengarenk")).toHaveLength(0);
  });

  it("does not offer pages that only share a few letters", () => {
    expect(closest(catalog, "uzaylı gemisi").map((d) => d.name)).toEqual([]);
  });

  it("offers up to four close pages when nothing matches", () => {
    expect(search(catalog, "takvimmzz")).toHaveLength(0);
    const near = closest(catalog, "takvimmzz");
    expect(near.length).toBeGreaterThan(0);
    expect(near.length).toBeLessThanOrEqual(4);
  });
});
