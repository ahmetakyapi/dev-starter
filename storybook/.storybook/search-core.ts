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
 */

export type IndexEntry = { id: string; type: "story" | "docs" | string; title: string; name: string; tags?: string[] };
export type RegistryItem = { name: string; title?: string; description?: string; meta?: { storyId?: string } };

export type Doc = {
  /** Gidilecek adres: `/docs/<id>` ya da `/story/<id>`. */
  path: string;
  kind: "component" | "page";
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

const words = (text: string) => (text ? fold(text).split(" ").filter(Boolean) : []);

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

/** Bir sözcüğün bir alanla eşleşme gücü: tam 3, baş 2, iç 1, yazım hatası 0,8. */
function matchField(token: string, f: Field): number {
  let best = 0;
  for (const w of f.words) {
    if (w === token) return 3;
    if (w.startsWith(token)) best = Math.max(best, 2);
    else if (token.length >= 3 && w.includes(token)) best = Math.max(best, 1);
    else if (f.fuzzy && token.length >= 4 && w.length >= 3) {
      const max = token.length >= 7 ? 2 : 1;
      // Sözcüğün başıyla da karşılaştır: "comobo" → "combobox".
      if (within(token, w, max) || (w.length > token.length && within(token, w.slice(0, token.length), max))) best = Math.max(best, 0.8);
    }
  }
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
    mk(doc.group.join(" ") + " " + (doc.variantOf ?? ""), 4, false),
    mk(doc.variants.join(" "), 3, false),
    mk(doc.desc ?? "", 2, false),
  ];
  cache.set(doc, f);
  return f;
}

export function search(docs: Doc[], query: string, limit = 60): Result[] {
  const tokens = words(query);
  if (!tokens.length) return [];
  const q = tokens.join(" ");
  const out: Result[] = [];
  for (const doc of docs) {
    const fields = fieldsOf(doc);
    let total = 0;
    let ok = true;
    for (const t of tokens) {
      let best = 0;
      for (const f of fields) best = Math.max(best, matchField(t, f) * f.weight);
      if (!best) {
        ok = false;
        break;
      }
      total += best;
    }
    if (!ok) continue;
    const name = fold(doc.name);
    if (name === q) total += 40;
    else if (name.startsWith(q)) total += 20;
    // Eş anlam listesinde aynen geçen sorgu bilinçli bir eşleme: "tablo" → Veri Tablosu, "combo" → Aramalı Liste.
    if ((" " + doc.aliases.join(" ") + " ").includes(" " + q + " ")) total += 15;
    if (doc.code && (doc.code === q.replace(/ /g, "-") || doc.code.replace(/-/g, "") === q.replace(/ /g, ""))) total += 40;
    else if (doc.code && q.length >= 4) {
      // Kod adının tamamı yazılmış ama bir harf şaşmış ("dialgo"): o bileşen, adında "dialog" geçenlerin önünde.
      const flat = q.replace(/ /g, "");
      if (within(flat, doc.code.replace(/-/g, ""), flat.length >= 7 ? 2 : 1)) total += 10;
    }
    // Örnek sonucu, bileşenin kendisinin önüne geçmesin.
    if (doc.variantOf) total *= 0.55;
    else if (doc.kind === "component") total += 1;
    out.push({ doc, score: total });
  }
  out.sort((a, b) => b.score - a.score || a.doc.name.localeCompare(b.doc.name, "tr"));
  return out.slice(0, limit);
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
