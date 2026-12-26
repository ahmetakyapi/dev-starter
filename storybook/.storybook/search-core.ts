/**
 * Katalog araması: veri ve puanlama (DOM yok; `search-core.test.ts` sınar).
 *
 * Neden kendi aramamız (2026-12-17, sahibinin geri bildirimi: "combo yazınca
 * bulamıyoruz, hangi bileşen nerede anlaşılmıyor"): Storybook'un araması yalnız
 * görünen ada ve yola bakar. Adlar Türkçe ("Aramalı Liste"), insanlar çoğu zaman
 * İngilizce ya da kısaltma yazar ("combo", "modal", "sidebar"). Burada her
 * sayfa şu alanlardan bulunur: Türkçe ad, kod adı (combobox, date-picker),
 * eş anlamlar (search-aliases.ts), grup yolu, örnek adları ve açıklama.
 * Türkçe harfler katlanır (ı=i, ş=s…), tek harf yazım hatası affedilir.
 *
 * Catalogue examples and the five galleries are results too (`buildCatalog`),
 * and `groupResults` is the one list both the dialog and the tests read.
 */
import { EXAMPLES, KINDS, SECTORS, exampleByStory, type Example, type ExampleKind } from "../stories/examples/catalog";
import { SYNONYMS } from "./search-aliases";

export type IndexEntry = { id: string; type: "story" | "docs" | string; title: string; name: string; tags?: string[] };
export type RegistryItem = { name: string; title?: string; description?: string; meta?: { storyId?: string } };

export type Doc = {
  /** Gidilecek adres: `/docs/<id>` ya da `/story/<id>`. */
  path: string;
  kind: "component" | "page" | "example" | "gallery";
  /** Catalogue example id; the address is its gallery plus `?example=`. */
  example?: string;
  /** Kind of an example or of a gallery page. */
  exampleKind?: ExampleKind;
  /** Kind type, sector and kind words of an example. */
  facets?: string;
  name: string;
  /** Grup yolu: ["Bileşenler", "Form"]. */
  group: string[];
  code?: string;
  desc?: string;
  aliases: string[];
  variants: string[];
  /** Hikaye örneği sonucu: "Sekmeler" sayfasındaki "Alt Çizgi" gibi. */
  variantOf?: string;
};

export type Result = { doc: Doc; score: number };

const FOLD: Record<string, string> = { ı: "i", i̇: "i", ş: "s", ğ: "g", ü: "u", ö: "o", ç: "c", â: "a", î: "i", û: "u" };

/** Küçük harf (Türkçe kuralıyla), Türkçe harfler katlı, yalnız harf-rakam ve boşluk. */
export function fold(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .normalize("NFC")
    .replace(/i̇|[ışğüöçâîû]/g, (c) => FOLD[c] ?? c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export const words = (text: string) => (text ? fold(text).split(" ").filter(Boolean) : []);

/** Gruba göre genel eş anlamlar: "chart" yazan bütün grafikleri bulsun. */
const GROUP_ALIASES: Record<string, string> = {
  Grafikler: "chart graph grafik plot",
  "Yapay Zeka": "ai llm agent ajan asistan chat",
  Form: "form input girdi alan",
  Gezinme: "navigation nav menu",
  "Menü ve Pencereler": "overlay katman popup",
  "Durum ve Geri Bildirim": "feedback status loading",
  "Veri ve Listeler": "data list liste",
  Bloklar: "block blok hazir",
  Pusula: "ornek uygulama demo app",
  Portal: "ornek uygulama demo app",
  Ekranlar: "ekran sayfa screen page template",
  Tema: "theme token renk",
};

export function buildDocs(entries: IndexEntry[], registry: RegistryItem[], aliases: Record<string, string>): Doc[] {
  const reg = new Map<string, RegistryItem>();
  for (const item of registry) reg.set(item.meta?.storyId ?? item.name, item);

  const byTitle = new Map<string, IndexEntry[]>();
  for (const e of entries) {
    const list = byTitle.get(e.title) ?? [];
    list.push(e);
    byTitle.set(e.title, list);
  }

  const docs: Doc[] = [];
  for (const [title, list] of byTitle) {
    const parts = title.split("/");
    const group = parts.slice(0, -1);
    const groupAliases = parts.map((p) => GROUP_ALIASES[p] ?? "").join(" ");
    const docsEntry = list.find((e) => e.type === "docs");
    const stories = list.filter((e) => e.type === "story");
    if (docsEntry) {
      const code = docsEntry.id.replace(/--docs$/, "");
      const item = reg.get(code);
      const name = parts[parts.length - 1];
      const library = ["Bileşenler", "Grafikler", "Bloklar"].includes(parts[0]);
      docs.push({
        path: `/docs/${docsEntry.id}`,
        kind: library ? "component" : "page",
        name,
        group,
        code,
        desc: item?.description,
        aliases: words(`${aliases[code] ?? ""} ${groupAliases}`),
        variants: stories.map((s) => s.name).filter((n) => n !== "Varsayılan" && n !== "Bütün Varyantlar"),
      });
      // Örnekler ayrı sonuç (düşük puanla): "alt çizgi" yazan Sekmeler'in o örneğine gider.
      for (const s of stories) {
        if (s.name === "Varsayılan" || s.name === "Bütün Varyantlar") continue;
        docs.push({ path: `/story/${s.id}`, kind: "page", name: s.name, group: parts, aliases: [], variants: [], variantOf: name });
      }
    } else {
      for (const s of stories) {
        const single = stories.length === 1;
        const code = s.id.replace(/--.*$/, "");
        docs.push({
          path: `/story/${s.id}`,
          kind: "page",
          // Tek hikayeli sayfa kendi başlığıyla ("Renkler"); çok hikayelide hikaye adıyla ("Gelen Kutusu").
          name: single && parts.length > 1 ? parts[parts.length - 1] : s.name,
          group: single && parts.length > 1 ? group : parts,
          aliases: words(`${aliases[s.id] ?? aliases[code] ?? ""} ${groupAliases}`),
          variants: [],
        });
      }
    }
  }
  return docs;
}

const LIBRARY = ["Bileşenler", "Grafikler", "Bloklar"];
const KIND_ORDER: ExampleKind[] = ["hero", "landing", "section", "screen", "project"];
const galleryStory = (kind: ExampleKind) => `${KINDS[kind].slug}--overview`;
const componentId = (storyId: string) => storyId.replace(/--.*$/, "");

/**
 * Index entries a catalogue result already answers for. A story of an example
 * would otherwise show up twice. Single screens of the two demo apps stay
 * reachable: only their project entry lists them.
 */
function coveredEntries(entries: IndexEntry[], examples: readonly Example[]): (e: IndexEntry) => boolean {
  const stories = new Set<string>();
  const components = new Set<string>();
  for (const x of examples) {
    components.add(componentId(x.storyId));
    stories.add(x.storyId);
    if (x.kind !== "project") for (const state of x.states ?? []) stories.add(state.storyId);
  }
  const galleries = new Set(KIND_ORDER.map(galleryStory));
  const screenTitles = new Set(entries.filter((e) => e.title.startsWith("Ekranlar/") && components.has(componentId(e.id))).map((e) => e.title));
  // A screen group nothing in the catalogue points to stays searchable: never a dead end.
  return (e) => galleries.has(e.id) || screenTitles.has(e.title) || stories.has(e.id) || !!exampleByStory(e.id)?.id.startsWith("hero-");
}

/** Index pages plus catalogue examples and gallery pages. */
export function buildCatalog(
  entries: IndexEntry[],
  registry: RegistryItem[],
  aliases: Record<string, string>,
  examples: readonly Example[] = EXAMPLES,
): Doc[] {
  const covered = coveredEntries(entries, examples);
  const pages = buildDocs(entries.filter((e) => !covered(e)), registry, aliases).map((doc) =>
    // A story of an app page is a screen of its own, not a component variant.
    doc.variantOf && !LIBRARY.includes(doc.group[0]) ? { ...doc, variantOf: undefined } : doc,
  );
  const fromExamples: Doc[] = examples.map((x) => ({
    path: `/story/${galleryStory(x.kind)}`,
    kind: "example",
    example: x.id,
    exampleKind: x.kind,
    name: x.name,
    group: [KINDS[x.kind].title, x.type],
    facets: `${x.type} ${KINDS[x.kind].terms} ${SECTORS[x.sector]} ${x.id.replace(/-/g, " ")}`,
    desc: x.summary,
    aliases: words(x.terms),
    variants: (x.states ?? []).map((state) => state.name),
  }));
  const galleries: Doc[] = KIND_ORDER.map((kind) => ({
    path: `/story/${galleryStory(kind)}`,
    kind: "gallery",
    exampleKind: kind,
    name: KINDS[kind].title,
    group: ["Galeri"],
    facets: KINDS[kind].slug,
    desc: KINDS[kind].lead,
    aliases: words(KINDS[kind].terms),
    variants: [],
  }));
  return [...galleries, ...fromExamples, ...pages];
}

/** Kısıtlı Damerau-Levenshtein (yer değiştiren iki harf tek hata), en çok `max`a kadar. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, before[j - 2] + 1);
      cur[j] = v;
      best = Math.min(best, v);
    }
    if (best > max) return false;
    before = prev;
    prev = cur;
  }
  return prev[b.length] <= max;
}

type Field = { words: string[]; joined: string; weight: number; fuzzy: boolean };

/** Turkish case, plural and possessive endings, in folded form. */
const SUFFIXES = ["larinin", "lerinin", "lari", "leri", "lar", "ler", "sinin", "sunun", "nin", "nun", "den", "dan", "in", "un", "si", "su", "de", "da", "li", "lu", "ye", "ya", "i", "u", "e", "a"];

/** Possible roots of a suffixed word ("menusu" → "menu"). Only whole-word hits count, so a wrong cut finds nothing. */
export function stems(token: string): string[] {
  const out = new Set<string>();
  let layer = [token];
  for (let depth = 0; depth < 2; depth++) {
    const next: string[] = [];
    for (const word of layer) {
      for (const suffix of SUFFIXES) {
        if (word.length - suffix.length >= 3 && word.endsWith(suffix)) next.push(word.slice(0, -suffix.length));
      }
    }
    for (const stem of next) out.add(stem);
    layer = next;
  }
  return [...out];
}

/** Bir sözcüğün bir alanla eşleşme gücü: tam 3, ek atılınca 2,5, baş 2, iç 1, yazım hatası 0,8. */
function matchField(token: string, f: Field, strict: boolean): number {
  let best = 0;
  for (const w of f.words) {
    if (w === token) return 3;
    if (w.startsWith(token)) best = Math.max(best, 2);
    else if (strict) continue;
    else if (token.length >= 4 && w.includes(token)) best = Math.max(best, 1);
    else if (f.fuzzy && token.length >= 4 && w.length >= 3) {
      const max = token.length >= 8 ? 2 : 1;
      // Sözcüğün başıyla da karşılaştır: "comobo" → "combobox". Short words are too loose for
      // that: "çerez" (cookie) is one letter from the start of "çerçeve" (frame).
      if (within(token, w, max) || (token.length >= 6 && w.length > token.length && within(token, w.slice(0, token.length), max))) best = Math.max(best, 0.8);
    }
  }
  if (!strict && best < 2.5 && stems(token).some((stem) => f.words.includes(stem))) best = 2.5;
  // Bitişik yazılan çok sözcüklü ad: "datepicker", "kenarcubugu".
  if (best < 2 && token.length >= 5 && f.joined.startsWith(token)) best = 2;
  return best;
}

const cache = new WeakMap<Doc, Field[]>();
function fieldsOf(doc: Doc): Field[] {
  let f = cache.get(doc);
  if (f) return f;
  const mk = (text: string, weight: number, fuzzy: boolean): Field => {
    const ws = words(text);
    return { words: ws, joined: ws.join(""), weight, fuzzy };
  };
  f = [
    mk(doc.name, 10, true),
    mk((doc.code ?? "").replace(/-/g, " ") + " " + (doc.code ?? "").replace(/-/g, ""), 8, true),
    { words: doc.aliases, joined: doc.aliases.join(""), weight: 8, fuzzy: true },
    mk(doc.facets ?? "", 5, false),
    mk(doc.group.join(" ") + " " + (doc.variantOf ?? ""), 4, false),
    mk(doc.variants.join(" "), 3, false),
    mk(doc.desc ?? "", 2, false),
  ];
  cache.set(doc, f);
  return f;
}

/** One thing the person asked for: the words typed, or any synonym of them. */
type Slot = { typed: string[]; others: string[][] };

const SYNONYM_ROWS = SYNONYMS.map((row) => row.map((entry) => words(entry)));

function slotsOf(tokens: string[]): Slot[] {
  const slots: Slot[] = [];
  for (let i = 0; i < tokens.length; ) {
    let taken = 1;
    let others: string[][] = [];
    for (let size = Math.min(3, tokens.length - i); size >= 1 && !others.length; size--) {
      const part = tokens.slice(i, i + size);
      const forms = [part, ...stems(part[size - 1]).map((stem) => [...part.slice(0, -1), stem])].map((form) => form.join(" "));
      for (const row of SYNONYM_ROWS) {
        if (!row.some((entry) => forms.includes(entry.join(" ")))) continue;
        others = others.concat(row.filter((entry) => entry.join(" ") !== part.join(" ")));
        taken = size;
      }
    }
    slots.push({ typed: tokens.slice(i, i + taken), others });
    i += taken;
  }
  return slots;
}

/** Words that name a kind of thing: "pricing section", "login page", "dashboard ekranı". */
const INTENT: [ExampleKind, string[]][] = [
  ["hero", ["hero", "kahraman"]],
  ["landing", ["landing", "acilis"]],
  ["section", ["bolum", "bolumu", "bolumleri", "section", "sections"]],
  ["project", ["proje", "projesi", "project", "projects"]],
  ["screen", ["ekran", "ekrani", "ekranlari", "screen", "screens", "page", "sayfa", "sayfasi", "sayfalari"]],
];
/** Words that, typed alone, ask for the gallery of that kind. */
const GALLERY_WORDS: Record<ExampleKind, string> = {
  hero: "hero heroes kahraman",
  landing: "landing landings",
  section: "bolum bolumler section sections",
  screen: "ekran ekranlar screen screens",
  project: "proje projeler project projects",
};

export function search(docs: Doc[], query: string, limit = 60): Result[] {
  const tokens = words(query);
  if (!tokens.length) return [];
  const q = tokens.join(" ");
  const slots = slotsOf(tokens);
  const intentOf = (slot: Slot) => (slot.typed.length === 1 ? INTENT.find(([, list]) => list.includes(slot.typed[0]))?.[0] : undefined);
  // With one word only, that word is the thing searched, not a hint about its kind.
  const intents = slots.length > 1 ? slots.map(intentOf) : [];
  const wanted = INTENT.map(([kind]) => kind).find((kind) => intents.includes(kind));
  const out: Result[] = [];
  for (const doc of docs) {
    const fields = fieldsOf(doc);
    const score = (word: string, strict: boolean) => {
      let best = 0;
      for (const f of fields) best = Math.max(best, matchField(word, f, strict) * f.weight);
      return best;
    };
    let total = 0;
    let ok = true;
    let synonymInName = false;
    slots.forEach((slot, i) => {
      if (!ok) return;
      const typed = slot.typed.map((t) => score(t, false));
      let best = typed.every(Boolean) ? typed.reduce((sum, n) => sum + n, 0) : 0;
      for (const other of slot.others) {
        const found = other.map((t) => score(t, true));
        if (!found.every(Boolean)) continue;
        best = Math.max(best, (found.reduce((sum, n) => sum + n, 0) / found.length) * 0.8 * slot.typed.length);
        if (other.every((t) => matchField(t, fields[0], true) > 0)) synonymInName = true;
      }
      if (!best && !intents[i]) ok = false;
      total += best;
    });
    if (!ok || !total) continue;
    const name = fold(doc.name);
    if (name === q) total += 40;
    else if (name.startsWith(q)) total += 20;
    if (synonymInName) total += 8;
    // Eş anlam listesinde aynen geçen sorgu bilinçli bir eşleme: "tablo" → Veri Tablosu, "combo" → Aramalı Liste.
    if ((" " + doc.aliases.join(" ") + " ").includes(" " + q + " ")) total += 15;
    // "kurulum", "install": the question is how to set the kit up, not which part looks like a setup.
    if (doc.path === "/story/start--overview" && doc.aliases.includes(q)) total += 40;
    if (doc.code && (doc.code === q.replace(/ /g, "-") || doc.code.replace(/-/g, "") === q.replace(/ /g, ""))) total += 40;
    else if (doc.code?.startsWith(q.replace(/ /g, "-") + "-") && q.length >= 4) total += 10; // "dashboard" → dashboard-analytics
    else if (doc.code && q.length >= 4) {
      // Kod adının tamamı yazılmış ama bir harf şaşmış ("dialgo"): o bileşen, adında "dialog" geçenlerin önünde.
      const flat = q.replace(/ /g, "");
      if (within(flat, doc.code.replace(/-/g, ""), flat.length >= 8 ? 2 : 1)) total += 10;
    }
    if (wanted && doc.exampleKind === wanted) total += 25;
    if (doc.kind === "gallery") {
      const own = words(GALLERY_WORDS[doc.exampleKind as ExampleKind]);
      // The kind word itself ("hero", "bölümler") asks for the whole gallery first.
      if (tokens.every((t) => own.includes(t))) total += 80;
      // Otherwise a gallery stays behind the examples that match as well.
      else total *= 0.6;
    }
    // Örnek sonucu, bileşenin kendisinin önüne geçmesin.
    if (doc.variantOf) total *= 0.55;
    else if (doc.kind === "example") total += 2;
    // A component the query names ("tablo" → Veri Tablosu) comes before an example that only shows one.
    else if (doc.kind === "component") total += tokens.every((t) => matchField(t, fields[0], false) > 0) ? 4 : 1;
    out.push({ doc, score: total });
  }
  // On a tie examples come first, in catalogue order (the plain variant is listed first there).
  const tie = (a: Doc, b: Doc) => Number(!a.example) - Number(!b.example) || (a.example ? 0 : a.name.localeCompare(b.name, "tr"));
  out.sort((a, b) => b.score - a.score || tie(a.doc, b.doc));
  // "date picker" is one thing: words found apart in a long description (under an eighth of the best) are noise.
  if (slots.length > 1) while (out.length > 1 && out[out.length - 1].score < out[0].score / 8) out.pop();
  return out.slice(0, limit);
}

export type SectionKey = "best" | ExampleKind | "component" | "page" | "variant";
export const SECTION_TITLES: Record<SectionKey, string> = {
  best: "En İyi Eşleşmeler",
  hero: "Hero",
  landing: "Landing",
  section: "Bölümler",
  screen: "Uygulama Ekranları",
  project: "Örnek Projeler",
  component: "Bileşenler",
  page: "Sayfalar",
  variant: "Bileşen Örnekleri",
};

export const sectionOf = (doc: Doc): SectionKey =>
  doc.exampleKind ?? (doc.variantOf ? "variant" : doc.kind === "component" ? "component" : "page");

export type Section = { key: SectionKey; title: string; docs: Doc[]; hidden: number };

const BEST = 3;
const BEST_PER_KIND = 2;
const CAP = 4;
const VARIANT_CAP = 3;

/**
 * The list as the dialog renders it: the three strongest hits (at most two of
 * one kind), then the rest by kind, ordered by each kind's best hit and capped.
 */
export function groupResults(results: Result[], expanded: ReadonlySet<SectionKey> = new Set()): Section[] {
  const best: Doc[] = [];
  const rest = new Map<SectionKey, Doc[]>();
  const perKind = new Map<SectionKey, number>();
  for (const { doc } of results) {
    const key = sectionOf(doc);
    if (best.length < BEST && (perKind.get(key) ?? 0) < BEST_PER_KIND) {
      best.push(doc);
      perKind.set(key, (perKind.get(key) ?? 0) + 1);
    } else {
      const list = rest.get(key);
      if (list) list.push(doc);
      else rest.set(key, [doc]);
    }
  }
  const sections: Section[] = best.length ? [{ key: "best", title: SECTION_TITLES.best, docs: best, hidden: 0 }] : [];
  for (const [key, list] of rest) {
    const cap = expanded.has(key) ? list.length : key === "variant" ? VARIANT_CAP : CAP;
    // Never hide a single row behind a "show all" row.
    const shown = list.length === cap + 1 ? list.length : cap;
    sections.push({ key, title: SECTION_TITLES[key], docs: list.slice(0, shown), hidden: Math.max(0, list.length - shown) });
  }
  return sections;
}

/** Edit distance, stopping above `max`. */
function distance(a: string, b: string, max: number): number {
  for (let d = 0; d <= max; d++) if (within(a, b, d)) return d;
  return max + 1;
}

/** Up to `limit` pages closest in spelling, for a query that found nothing. */
export function closest(docs: Doc[], query: string, limit = 4): Doc[] {
  const wanted = words(query).filter((t) => t.length >= 3);
  const scored: { doc: Doc; rate: number }[] = [];
  for (const doc of docs) {
    if (doc.variantOf) continue;
    const near = [...words(doc.name), ...words(doc.code ?? ""), ...doc.aliases];
    // Every word has to be near something: in "uzaylı gemisi" only "gemisi" is near "Geçmişi".
    let rate = 0;
    for (const t of wanted) {
      const max = Math.floor(t.length * 0.34);
      let nearest = 1;
      for (const word of near) {
        if (word.length < 3) continue;
        const d = distance(t, word.slice(0, t.length + 1), max);
        if (d <= max) nearest = Math.min(nearest, d / t.length + Math.abs(word.length - t.length) / 100);
      }
      rate = Math.max(rate, nearest);
    }
    if (wanted.length && rate < 1) scored.push({ doc, rate });
  }
  scored.sort((a, b) => a.rate - b.rate || a.doc.name.localeCompare(b.doc.name, "tr"));
  return scored.slice(0, limit).map((s) => s.doc);
}

/** Sonuç yoksa en yakın ad: "Şunu mu demek istediniz?" */
export function suggest(docs: Doc[], query: string): Doc | undefined {
  const q = fold(query).replace(/ /g, "");
  if (q.length < 3) return undefined;
  let best: Doc | undefined;
  let bestD = Infinity;
  for (const doc of docs) {
    if (doc.variantOf) continue;
    for (const cand of [fold(doc.name).replace(/ /g, ""), (doc.code ?? "").replace(/-/g, "")]) {
      if (!cand) continue;
      for (let d = 1; d <= 3 && d < bestD; d++) {
        if (within(q, cand.slice(0, Math.max(q.length, Math.min(cand.length, q.length + 2))), d)) {
          bestD = d;
          best = doc;
        }
      }
    }
  }
  return best;
}
