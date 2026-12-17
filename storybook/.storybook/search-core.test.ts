import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SEARCH_ALIASES } from "./search-aliases";
import { buildDocs, fold, search, suggest, type IndexEntry, type RegistryItem } from "./search-core";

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
    const codes = new Set(docs.map((d) => d.code).filter(Boolean));
    expect(Object.keys(SEARCH_ALIASES).filter((k) => !codes.has(k))).toEqual([]);
  });
});
