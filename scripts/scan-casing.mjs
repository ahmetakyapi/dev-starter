#!/usr/bin/env node
/**
 * Yazım taraması — Türkçe arayüz metninde Title Case kuralını koddan denetler.
 * Kural: machine/CLAUDE.md → Metin Yazımı (başlık, alt başlık, buton, sekme,
 * kart başlığı, menü satırı Title Case; gövde, yardım, boş durum cümlesi ve
 * mono mikro etiket cümle düzeni). Küçük sözcük listesinin tek kaynağı
 * snippets/tr-text.ts (`RULES.tr.small`); bu betik o listeyi dosyadan okur.
 *
 * Kullanım:
 *   node scripts/scan-casing.mjs [yol...]      varsayılan: .
 *   --only buton,sekme                         yalnız bu roller
 *   --json                                     makine okuması
 *   --check                                    ✗ bulgusu varsa exit 1 (CI)
 *   --all                                      toplanan bütün rol metinleri (ayar için)
 *   --fix-suggest                              her bulgunun önerilen yazımı (dosyaya yazmaz)
 *   --self-test                                her kuralın kötü örneği yakalanır, iyisi geçer
 *
 * Roller: buton, baslik, sekme, menu, tablo (✗ verebilir); rozet ve etiket
 * (prop varsayılanı `label = "..."`, aria-label olarak da geçebilir) yalnız ?.
 * İki seviye: ✗ neredeyse kesin, ? bağlama bak. Dosyada bir rolün metinleri
 * %75'in altında tutarlıysa ayrıca "karar yok, sor" (?) satırı çıkar; yazılı
 * kural kodu yener, bu yüzden tek tek ✗ bulguları düşürülmez.
 * Taranmayanlar: yorumlar, aria-label ve placeholder (cümle düzeni), alt,
 * açıklama prop'ları, adres ve kod görünümlü dizgiler, büyük harf kısaltmalar,
 * font-mono / uppercase sınıflı öğeler (görünen metin kaynaktan farklı).
 * Kasıtlı satırı susturmak: aynı satıra ya da bir üst satıra `yazim-ok: <neden>`.
 * Bağımlılık yok: Node 18+. Sezgisel bir tarayıcıdır, ayrıştırıcı değil.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LIST_ALL = process.argv.includes("--all");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "build", "out", ".git", "coverage", ".turbo", "storybook-static", "__tests__"]);
const CODE = /\.(tsx|jsx|ts)$/;
const SKIP_FILE = /\.(test|spec|stories)\.|\.d\.ts$|\.min\./;

// ── küçük sözcükler: tek kaynak tr-text.ts ─────────────────────────────────
function loadSmall() {
  const src = path.resolve(HERE, "../snippets/tr-text.ts");
  let text;
  try { text = readFileSync(src, "utf8"); } catch {
    console.error(`scan-casing: küçük sözcük kaynağı okunamadı: ${src}`);
    process.exit(2);
  }
  const m = text.match(/\btr:\s*\{[\s\S]*?\bsmall:\s*new Set\(\[([^\]]*)\]\)/);
  if (!m) { console.error("scan-casing: tr-text.ts içinde RULES.tr.small bulunamadı"); process.exit(2); }
  return new Set([...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]));
}
const SMALL = loadSmall();
// Soru ekinin çekimli hali (musunuz, mıyım, midir) tabanı küçük sözcükse küçük kalır.
const QUESTION_TAIL = /^(m[ıiuü])(s[ıiuü]n([ıiuü]z)?|y[ıiuü][mz]|d[ıiuü]r|yd[ıiuü]|ym[ıiuü]ş|ys[ae])$/u;
const isSmall = (w) => SMALL.has(w) || (QUESTION_TAIL.test(w) && SMALL.has(w.slice(0, 2)));
// İki yazımı da geçen pekiştirme ve bağlaçlar. `kadar`, `göre`, `sonra`, `önce`,
// `gibi` anlamlı sözcüktür, başlıkta büyük yazılır (decisions.md → açık kararlar
// kapandı, 9; TDK başlık kuralında küçük kalan yalnız bağlaç ve ektir).
const EITHER = new Set(["bile", "diye", "ise", "dahi", "yahut", "hem"]);
// Kendi yazımını koruyan sözcükler: sayıdan sonra birim, küçük yazılan araç adları.
const UNITS = new Set(["px", "rem", "em", "ms", "sn", "dk", "sa", "kb", "mb", "gb", "tb", "km", "kg", "g", "x", "fps"]);
const NAMES = new Set(["npm", "pnpm", "yarn", "bun", "git", "npx", "vs", "vb", "vd"]);

const low = (s) => s.toLocaleLowerCase("tr-TR");
const capFirst = (w) => {
  const i = w.search(/\p{L}/u);
  return i < 0 ? w : w.slice(0, i) + w[i].toLocaleUpperCase("tr-TR") + w.slice(i + 1);
};

// ── roller ─────────────────────────────────────────────────────────────────
// "govde" ve "ham" denetlenmez ama içindeki metni yutar (üst rol onu görmez).
const CHECKED = new Set(["buton", "baslik", "sekme", "menu", "tablo", "rozet", "etiket"]);
// rozet: mono mikro etiket olabilir; etiket: prop varsayılanı, aria-label olarak da kullanılabilir (karar 8)
const SOFT_ONLY = new Set(["rozet", "etiket"]);

function classOf(attrs) {
  const a = attrs.find((x) => x.name === "className" || x.name === "class");
  return a ? a.value || a.raw || "" : "";
}
function roleOfTag(name, attrs, stack) {
  const role = (attrs.find((x) => x.name === "role") || {}).value || "";
  const cls = classOf(attrs);
  if (/^(script|style|code|pre|textarea|kbd|samp|svg|title)$/i.test(name)) return "ham";
  // mono mikro etiket, büyük harfe çevrilen künye, soluk alt satır: cümle düzeni
  if (/\bfont-mono\b|\buppercase\b|\bsr-only\b/.test(cls)) return "govde";
  if (/^(span|div)$/.test(name) && /\btext-(muted|subtle|faint|xs|small)\b|\bfont-normal\b/.test(cls)) return "govde";
  if (role === "tab" || /(^|\.)Tab$|TabsTrigger$|TabTrigger$|^Segment(ed)?Item$/.test(name)) return "sekme";
  if (role === "menuitem" || /MenuItem$|DropdownItem$|CommandItem$|NavItem$|NavLink$/.test(name)) return "menu";
  if (name === "button" || role === "button" || /(^|\.)(Button|Btn|Cta|CTA)$|[a-z]Button$/.test(name)) return "buton";
  if (/^h[1-6]$/.test(name) || name === "summary" || name === "legend") return "baslik";
  if (/Subtitle$|SubTitle$/.test(name)) return "govde";
  if (/(Title|Heading)$/.test(name)) return "baslik";
  if (name === "th" || /(^|\.)(TableHead|Th)$/.test(name)) return "tablo";
  if (/Badge$|Chip$|Pill$|(^|\.)Tag$/.test(name)) return "rozet";
  if (name === "a" || /(^|\.)Link$/.test(name)) {
    if (/\b(btn|button)\b/.test(cls)) return "buton";
    return stack.some((s) => /^(nav|header|footer|menu)$/.test(s.name) || /Nav|Menu|Sidebar/.test(s.name)) ? "menu" : null;
  }
  if (/^(p|small|label|figcaption|blockquote|option|caption|dd|dt|time)$/.test(name)) return "govde";
  if (/(Description|Text|Caption|Hint|Help|HelperText|Message|Body|Content|Label|Kbd|Shortcut|Code)$/.test(name)) return "govde";
  return null;
}

// Prop adı ve öğe adına göre özniteliğin rolü; null = taranmaz.
function roleOfAttr(attr, tag, tagRole) {
  const n = attr.name;
  // Kontrolü adlandıran aria-label görünen etiketle aynı düzende: Title Case (decisions.md, karar 8).
  if (n === "aria-label") return /^(button|a|Button|IconButton|Link|\w*Toggle|\w*Trigger)$/.test(tag) ? "etiket" : null;
  if (/^(aria-|data-|placeholder|alt|className|class|id|key|href|src|role|type|name|value|description|hint|helperText|subtitle|tooltip|caption)/.test(n)) return null;
  if (/^(heading|headline)$/.test(n)) return "baslik";
  if (/^(buttonText|buttonLabel|ctaLabel|ctaText|confirmLabel|cancelLabel|confirmText|cancelText|actionLabel|submitLabel|submitText)$/.test(n)) return "buton";
  if (n === "label") return tagRole && tagRole !== "govde" && tagRole !== "ham" ? tagRole : null;
  if (n === "title") {
    if (/Toast|Alert|Notice|Tooltip|Popover/.test(tag)) return null;
    if (/(Card|Section|Modal|Dialog|Sheet|Drawer|Panel|Header|Page\w*|Widget|Hero|Stat\w*|Empty\w*|Banner|Block|Group|Step|Accordion\w*)$/.test(tag)) return "baslik";
    return null;
  }
  return null;
}

// Dizi bağlamı: `label:` hangi listenin içinde? Adı rol söyler.
function roleOfArray(name) {
  if (/tab|segment/i.test(name)) return "sekme";
  if (/menu|nav|link|crumb|command|shortcut|action|sidebar/i.test(name)) return "menu";
  return null;
}

// ── yardımcılar ────────────────────────────────────────────────────────────
/** Yorumları boşlukla değiştirir, satır numaraları korunur. */
function blankComments(src) {
  let out = src.replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, (m) => m.replace(/[^\n]/g, " "));
  out = out.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  out = out.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, pre) => pre + " ".repeat(m.length - pre.length));
  return out;
}
function lineIndex(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === "\n") starts.push(i + 1);
  return (idx) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= idx) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
}
const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&apos;": "'", "&#39;": "'", "&rsquo;": "’", "&quot;": '"', "&hellip;": "…" };
const decode = (s) => s.replace(/&[#\w]+;/g, (e) => ENTITIES[e] ?? " ");
const codeish = (s) => /=>|[;{}<>]|\(\)|&&|\|\||\$\{|^https?:|^\/|^#|^\.|\w\.\w+\(|^[\w-]+:[\w-]+$/.test(s)
  || /^[a-z0-9]+(-[a-z0-9]+)+$/.test(s) || /^[a-z]{2}(-[A-Z]{2})?$/.test(s) || /^[\w.-]+\/[\w./-]+$/.test(s);

/** Tırnaktan, şablondan ve iç içe süslü paranteze uyarak kapanış indeksini bulur. */
function skipExpr(src, i) {
  let depth = 0;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      for (i++; i < src.length && src[i] !== q; i++) {
        if (src[i] === "\\") i++;
        else if (q === "`" && src[i] === "$" && src[i + 1] === "{") i = skipExpr(src, i + 1);
      }
    } else if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) return i; }
  }
  return src.length;
}

/** `<Ad öznitelik...>` etiketini okur; etiket değilse null. */
function readTag(src, i, inJsx) {
  const close = src[i + 1] === "/";
  // JSX dışında `useState<string>`, `a<b`: önceki karakter ad ise etiket değil
  if (!close && !inJsx && /[\w$)\]]/.test(src[i - 1] || "")) return null;
  const nm = /^[A-Za-z][\w.:-]*/.exec(src.slice(i + (close ? 2 : 1), i + 80));
  if (!nm) return null;
  const name = nm[0];
  let j = i + (close ? 2 : 1) + name.length;
  if (close) {
    const end = src.indexOf(">", j);
    return end < 0 || /\S/.test(src.slice(j, end)) ? null : { close: true, name, start: i, end: end + 1 };
  }
  if (!/[\s/>]/.test(src[j] || "")) return null;
  const attrs = [];
  const limit = Math.min(src.length, i + 6000);
  while (j < limit) {
    while (/\s/.test(src[j])) j++;
    if (src[j] === ">") return { name, attrs, self: false, start: i, end: j + 1 };
    if (src[j] === "/" && src[j + 1] === ">") return { name, attrs, self: true, start: i, end: j + 2 };
    if (src[j] === "{") { j = skipExpr(src, j) + 1; continue; } // {...props}
    const an = /^[\w:-]+/.exec(src.slice(j, j + 60));
    if (!an) return null;
    const attr = { name: an[0], idx: j };
    j += an[0].length;
    if (src[j] === "=") {
      j++;
      const q = src[j];
      if (q === '"' || q === "'") {
        const end = src.indexOf(q, j + 1);
        if (end < 0) return null;
        attr.value = src.slice(j + 1, end);
        j = end + 1;
      } else if (q === "{") {
        const end = skipExpr(src, j);
        const inner = src.slice(j + 1, end).trim();
        const lit = /^(["'`])([^"'`$]*)\1$/.exec(inner);
        if (lit) attr.value = lit[2]; else attr.raw = inner;
        j = end + 1;
      } else return null;
    }
    attrs.push(attr);
  }
  return null;
}

// ── sınıflandırma ──────────────────────────────────────────────────────────
const PHRASE_END = /[.:!?…]$/;
const NEUTRAL = "\u2063"; // ifade ya da alt öğe: yazımı bilinmiyor

/** Sözcüğün denetlenecek çekirdeği; null = yazımını kendi korur. */
function core(word) {
  if (word === NEUTRAL) return null;
  const w = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  if (!w || !/\p{L}/u.test(w)) return null;
  if (/\d/.test(w)) return null;                          // 2FA, v2
  if (/[@_/\\]|\p{L}\.\p{L}/u.test(w)) return null;       // adres, dosya, e.posta
  if (/^\p{Lu}{2,}/u.test(w)) return null;                // CSV, KVKK, PDF'i
  if (/\p{Ll}\p{Lu}/u.test(w)) return null;               // iPhone, GitHub
  if (w.length === 1) return null;
  if (NAMES.has(low(w))) return null;
  return w;
}

/**
 * Metni Title Case kuralına göre okur: kural dışı sözcükler, öneri ve
 * "kararlı" mı (karar oylamasına girecek kadar çok sözcüklü mü).
 */
function judge(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const issues = [];
  let phraseStart = true, afterComma = false, prevNum = false, checked = 0, decisive = false;
  let allLower = true, anyLetter = false, sentenceLike = true, firstCap = false;
  const out = words.map((word, i) => {
    const c = core(word);
    const isNum = /^\d/.test(word) || word === NEUTRAL;
    let fixed = word;
    if (c) {
      anyLetter = true;
      const lc = low(c);
      const cap = /^\p{Lu}/u.test(c);
      if (cap) allLower = false;
      checked++;
      if (phraseStart) {
        if (i === 0) firstCap = cap;
        if (!cap) { issues.push({ kind: i === 0 ? "ilk-kucuk" : "icerik-kucuk", word: c }); fixed = capFirst(word); }
      } else if (isSmall(lc)) {
        if (!afterComma && cap) { issues.push({ kind: "kucuk-buyuk", word: c }); fixed = word.replace(c, lc); }
      } else if (EITHER.has(lc) || (prevNum && UNITS.has(lc))) {
        // iki yazım da geçer
      } else {
        decisive = true;
        if (cap) sentenceLike = false;
        if (!cap) { issues.push({ kind: "icerik-kucuk", word: c }); fixed = capFirst(word); }
      }
    }
    if (c || isNum) { phraseStart = PHRASE_END.test(word); afterComma = /,$/.test(word); }
    prevNum = isNum;
    return fixed;
  });
  const suggestion = out.join(" ").replaceAll(NEUTRAL, "…");
  return { issues, suggestion, checked, decisive: decisive && firstCap, sentenceLike, allLower: anyLetter && allLower };
}

// ── kurallar ───────────────────────────────────────────────────────────────
/**
 * Her kural: id, seviye, düzeltme cümlesi, öz-sınama örnekleri (`bad` yakalanır,
 * `good` geçer). Seviye bulgu anında bağlama göre ?'e inebilir (tek sözcük,
 * rozet, nesne alanı, tümü küçük).
 */
const RULES = [
  {
    id: "icerik-kucuk", sev: "✗",
    fix: "Title Case: içerik sözcüğü büyük başlar (i → İ, toLocaleUpperCase(\"tr-TR\")).",
    bad: `<button>Yeni danışan</button>`, good: `<button>Yeni Danışan</button>`,
  },
  {
    id: "ilk-kucuk", sev: "✗",
    fix: "İlk sözcük, küçük sözcük olsa bile büyük başlar.",
    bad: `<h2>haftalık Plan</h2>`, good: `<h2>Haftalık Plan</h2>`,
  },
  {
    id: "kucuk-buyuk", sev: "✗",
    fix: "Küçük sözcük (tr-text.ts small: ve, ile, için, de, da, mi…) başta değilse küçük kalır.",
    bad: `<Tab label="Gelir Ve Gider" />`, good: `<Tab label="Gelir ve Gider" />`,
  },
  {
    id: "liste-etiketi", sev: "✗",
    fix: "Sekme ve menü dizisindeki etiket menü satırıdır: Title Case.",
    bad: `const tabs = [{ id: "a", label: "Genel bakış" }];`, good: `const tabs = [{ id: "a", label: "Genel Bakış" }];`,
  },
  {
    id: "tek-sozcuk", sev: "?",
    fix: "Tek sözcüklü etiket küçük başlıyor: kasıtlı küçük yazım mı, yoksa büyük mü başlamalı?",
    bad: `<button>kaydet</button>`, good: `<button>Kaydet</button>`,
  },
  {
    id: "tumu-kucuk", sev: "?",
    fix: "Bütünü küçük: mono mikro etiketse font-mono sınıfı ya da govde rolü; değilse Title Case.",
    bad: `<Badge>son 30 gün</Badge>`, good: `<Badge>Son 30 Gün</Badge>`,
  },
  {
    id: "karar-yok", sev: "?",
    fix: "Bu dosyada bu rolün metinleri %75'in altında tutarlı: karar yok, sor (yazılı kural Title Case).",
    bad: `<button>Yeni kayıt</button><button>Planı kaydet</button><button>Tümünü sil</button><button>Dışa Aktar</button>`,
    good: `<button>Yeni Kayıt</button><button>Planı Kaydet</button><button>Tümünü Sil</button><button>Dışa Aktar</button>`,
  },
];
const RULE = Object.fromEntries(RULES.map((r) => [r.id, r]));

// Kuraldan bağımsız: taranmaması gerekenler (öz-sınamada hiç bulgu çıkmamalı).
const MUST_PASS = [
  `<nav aria-label="Ana menü bağlantıları"><a href="/">Ana Sayfa</a></nav>`,
  `<button aria-label="Paneli Kapat"><X /></button>`,
  `<h2>Tarihe Göre Sırala</h2>`,
  `<input placeholder="Danışan ara" />`,
  `{/* <button>yeni kayıt</button> */}`,
  `<button>yeni kayıt {/* yazim-ok: marka dili */}</button>`,
  `<button>CSV Dışa Aktar</button>`,
  `<h3>İstanbul'da Ara</h3>`,
  `<h2>Hazır mı?</h2>`,
  `<h2>Hesabı Silmek İstiyor musunuz?</h2>`,
  `<button>5 dk Ertele</button>`,
  `<Card title="Son Seanslar"><p>Skor sütunu son 8 seansın eğilimini gösterir.</p></Card>`,
  `<button><span className="font-mono">bağımsızlık 4/5</span></button>`,
  `<a href="https://ornek.com/yeni-sayfa">buradan</a>`,
  `const x = useState<string>("yeni kayıt");`,
  `<h2>Faiz, Tahvil ve Getiri Eğrisi</h2>`,
];

// ── tarama ─────────────────────────────────────────────────────────────────
function finding(ruleId, sev, role, file, line, text, suggestion, extra = {}) {
  return { id: ruleId, sev, rol: role, file, line, metin: text.replaceAll(NEUTRAL, "{…}"), oneri: suggestion, fix: RULE[ruleId].fix, ...extra };
}

function suppressed(rawLines, line) {
  return /yazim-ok/.test(rawLines[line - 1] || "") || /^\s*(\{\s*)?(\/\/|\/\*).*yazim-ok/.test(rawLines[line - 2] || "");
}

function evaluate(item, rawLines, file) {
  if (suppressed(rawLines, item.line)) return [];
  const text = item.text;
  if (!/\p{L}/u.test(text) || codeish(text.replaceAll(NEUTRAL, ""))) return [];
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length > 10) return [];                                     // uzun metin: cümle
  if (/[^.]\.$/.test(text) && words.length >= 3) return [];             // nokta ile biten: cümle
  const j = judge(text);
  item.judged = j;
  if (!j.issues.length || j.checked === 0) return [];
  const soft = SOFT_ONLY.has(item.role) || item.soft;
  const single = j.checked === 1 && words.filter((w) => w !== NEUTRAL).length === 1;
  if (single) {
    // nesne alanında ya da öznitelikte tek küçük ASCII sözcük çoğunlukla anahtar ("primary")
    if (item.source !== "jsx" && /^[a-z]+$/.test(text)) return [];
    return [finding("tek-sozcuk", "?", item.role, file, item.line, text, j.suggestion)];
  }
  if (j.allLower) return [finding("tumu-kucuk", "?", item.role, file, item.line, text, j.suggestion)];
  const first = j.issues[0];
  const id = item.source === "dizi" && !item.soft && first.kind === "icerik-kucuk" ? "liste-etiketi" : first.kind;
  return [finding(id, soft ? "?" : RULE[id].sev, item.role, file, item.line, text, j.suggestion,
    { sozcuk: j.issues.map((x) => x.word) })];
}

/** Bir dosyadaki rol metinlerini toplar. */
function collect(raw) {
  const src = blankComments(raw);
  const L = lineIndex(src);
  const items = [];
  const stack = [];
  const push = (role, idx, text, source, soft = false) => {
    if (!role || !CHECKED.has(role)) return;
    const clean = decode(text).replace(/\s+/g, " ").trim();
    if (clean) items.push({ role, line: L(idx), text: clean, source, soft });
  };
  const owner = () => { for (let k = stack.length - 1; k >= 0; k--) if (stack[k].role) return stack[k]; return null; };
  const flush = (entry) => {
    if (!entry.role || !CHECKED.has(entry.role) || entry.firstIdx < 0) return;
    const text = entry.parts.join("").replace(/\s+/g, " ").trim();
    if (text.replaceAll(NEUTRAL, "").trim()) push(entry.role, entry.firstIdx, text, "jsx", entry.soft);
  };
  const addText = (from, to) => {
    if (to <= from) return;
    const o = owner();
    if (!o || o.role === "ham") return;
    let chunk = src.slice(from, to);
    // ifade parçaları: içindeki dizge sabitleri ayrı etiket ("Kaydediliyor" : "Kaydet")
    const exprStrings = [];
    chunk = chunk.replace(/\{[^{}]*\}/g, (m) => { exprStrings.push([m, from + chunk.indexOf(m)]); return ` ${NEUTRAL} `; });
    const open = chunk.indexOf("{");
    if (open >= 0) { exprStrings.push([chunk.slice(open), from + open]); chunk = chunk.slice(0, open) + ` ${NEUTRAL} `; }
    const shut = chunk.lastIndexOf("}");
    if (shut >= 0) { exprStrings.push([chunk.slice(0, shut + 1), from]); chunk = ` ${NEUTRAL} ` + chunk.slice(shut + 1); }
    for (const [expr, at] of exprStrings) {
      if (/className|cn\(|clsx|href|src=|\bt\(/.test(expr)) continue;
      for (const s of expr.matchAll(/(["'`])([^"'`$\n]{2,60})\1/g)) {
        // yalnız koşulun kolu ya da tek başına sabit: fmt("tr-TR") gibi çağrı argümanı değil
        const before = expr.slice(0, s.index).trimEnd();
        if (before && !/(^\{|[?:]|\|\||\?\?|&&)$/.test(before)) continue;
        if (/\p{Lu}/u.test(s[2]) || /\s/.test(s[2])) push(o.role, at + s.index, s[2], "ifade", o.soft);
      }
    }
    if (/[;=]|=>|\breturn\b|\bconst\b/.test(chunk)) return;  // JSX dışı kod sızıntısı
    if (!/\p{L}/u.test(chunk) && !chunk.includes(NEUTRAL)) { if (o.firstIdx >= 0) o.parts.push(" "); return; }
    if (o.firstIdx < 0 && /\p{L}/u.test(chunk)) o.firstIdx = from + chunk.search(/\p{L}/u);
    o.parts.push(chunk);
  };

  let last = 0;
  for (let i = src.indexOf("<"); i >= 0 && i < src.length; i = src.indexOf("<", i + 1)) {
    const tag = readTag(src, i, stack.length > 0);
    if (!tag) continue;
    addText(last, tag.start);
    last = tag.end;
    if (tag.close) {
      let k = stack.length - 1;
      while (k >= 0 && stack[k].name !== tag.name) k--;
      if (k >= 0) { for (let n = stack.length - 1; n >= k; n--) flush(stack[n]); stack.length = k; }
      i = tag.end - 1;
      continue;
    }
    const role = roleOfTag(tag.name, tag.attrs, stack);
    const soft = /^Empty/.test(tag.name);
    for (const a of tag.attrs) {
      if (a.value === undefined) continue;
      const r = roleOfAttr(a, tag.name, role);
      if (r) push(r, a.idx, a.value, "oznitelik", soft || /^Empty/.test(tag.name));
    }
    if (/^br$/i.test(tag.name)) { const o = owner(); if (o) o.parts.push(" "); }
    else if (!tag.self && !/^(img|input|hr|meta|link|path|circle|rect|line|use|stop)$/.test(tag.name)) {
      // rolsüz alt öğe metni üst role akar; rol taşıyan alt öğenin metni üst rolde boşluk olur
      const o = owner();
      if (role && o && o.role !== "ham" && o.firstIdx >= 0) o.parts.push(` ${NEUTRAL} `);
      stack.push({ name: tag.name, role, parts: [], firstIdx: -1, soft });
    }
    i = tag.end - 1;
  }
  addText(last, src.length);
  for (const e of stack) flush(e);

  // Dizi alanları: `label: "..."` sekme/menü listesinde; `title: "..."` kart listesinde (?)
  for (const m of src.matchAll(/\b(label|title)\s*:\s*(["'`])([^"'`$\n]+)\2/g)) {
    const arr = enclosingArray(src, m.index);
    if (!arr) continue;
    if (m[1] === "label") { const r = roleOfArray(arr); if (r) push(r, m.index + m[0].indexOf(m[3]), m[3], "dizi"); }
    else if (/card|feature|step|section|plan|item|panel/i.test(arr)) push("baslik", m.index + m[0].indexOf(m[3]), m[3], "dizi", true);
  }
  // Prop varsayılanları: bileşen kütüphanesinde görünen metnin çoğu burada yaşar
  for (const m of src.matchAll(/(?:^|[\s,{(])([A-Za-z_$][\w$]*)\s*=\s*(["'])([^"'\n$]{2,60})\2/g)) {
    const r = roleOfName(m[1]);
    if (r && /\p{L}/u.test(m[3])) push(r, m.index + m[0].indexOf(m[3]), m[3], "varsayilan", SOFT_ONLY.has(r));
  }
  return items;
}

/** Prop varsayılanı ya da sabit: `clearLabel = "Temizle"`, `const EMPTY_TITLE = "..."`. */
function roleOfName(name) {
  if (/^(aria|placeholder|description|hint|helper|subtitle|summary|tooltip|alt)/i.test(name) || /(Aria|Placeholder|Description|Hint|Subtitle|Tooltip|Message|Text)$/.test(name) && !/ButtonText$|CtaText$/.test(name)) return null;
  if (/(clear|submit|confirm|cancel|action|cta|button|save|close|retry|more|next|prev|back|undo|apply|reset|add|create|send|open)(Label|Text)$/i.test(name)) return "buton";
  if (/(title|heading)$/i.test(name)) return "baslik";
  if (/label$/i.test(name)) return "etiket";
  return null;
}

/** İndeksi saran ilk köşeli parantezin önündeki ad: `const tabs = [`, `items={[`. */
function enclosingArray(src, idx) {
  let depth = 0;
  for (let i = idx; i >= 0 && idx - i < 4000; i--) {
    const c = src[i];
    if (c === "]") depth++;
    else if (c === "[") {
      if (depth === 0) {
        const before = src.slice(Math.max(0, i - 120), i);
        const m = /([A-Za-z_$][\w$]*)\s*(?::\s*[^=;\n]*)?(?:=|:)\s*\{?\s*(?:\([^)]*\)\s*=>\s*)?$/.exec(before)
          || /([A-Za-z_$][\w$]*)\s*\(\s*$/.exec(before);
        return m ? m[1] : null;
      }
      depth--;
    }
  }
  return null;
}

/** Dosya × rol tutarlılığı: kararlı metinlerin %75'inden azı uyuyorsa "karar yok". */
function dominance(items, file) {
  const out = [];
  const byRole = {};
  for (const it of items) if (it.judged && it.judged.decisive && !it.soft && !SOFT_ONLY.has(it.role)) (byRole[it.role] ||= []).push(it);
  for (const [role, list] of Object.entries(byRole)) {
    if (list.length < 4) continue;
    const ok = list.filter((it) => !it.judged.issues.length).length;
    const share = ok / list.length;
    if (share < 0.75) {
      out.push(finding("karar-yok", "?", role, file, list[0].line,
        `${list.length} metnin ${ok}'i Title Case (%${Math.round(share * 100)})`, "", { pay: share }));
    }
  }
  return out;
}

function scanText(file, raw, only) {
  const rawLines = raw.split("\n");
  const items = collect(raw).filter((it) => !only || only.has(it.role));
  if (LIST_ALL) for (const it of items) console.log(`    · ${it.role.padEnd(6)} ${file}:${it.line}  [${it.source}] "${it.text.replaceAll(NEUTRAL, "{…}")}"`);
  const found = [];
  for (const it of items) found.push(...evaluate(it, rawLines, file));
  found.push(...dominance(items, file));
  return found;
}

function* walk(p) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isFile()) { if (CODE.test(p) && !SKIP_FILE.test(p)) yield p; return; }
  for (const name of readdirSync(p)) {
    if (SKIP_DIRS.has(name) || name.startsWith(".")) continue;
    yield* walk(path.join(p, name));
  }
}

function selfTest() {
  let bad = 0;
  for (const r of RULES) {
    const hitBad = scanText("ornek.tsx", r.bad).some((f) => f.id === r.id);
    const hitGood = scanText("ornek.tsx", r.good).some((f) => f.id === r.id);
    if (!hitBad) { console.log(`✗ ${r.id}: kötü örneği yakalamadı`); bad++; }
    if (hitGood) { console.log(`✗ ${r.id}: iyi örneği yanlışlıkla yakaladı`); bad++; }
  }
  for (const s of MUST_PASS) {
    const f = scanText("ornek.tsx", s);
    if (f.length) { console.log(`✗ taranmamalıydı: ${s}  → [${f[0].id}] "${f[0].metin}"`); bad++; }
  }
  const sug = scanText("ornek.tsx", `<button>ilk adımı Başlat Ve kaydet</button>`)[0];
  if (!sug || sug.oneri !== "İlk Adımı Başlat ve Kaydet") { console.log(`✗ öneri yanlış: ${sug && sug.oneri}`); bad++; }
  if (!SMALL.has("ve") || !SMALL.has("için")) { console.log("✗ küçük sözcük listesi tr-text.ts'den okunamadı"); bad++; }
  console.log(bad ? `${bad} sorun` : `✓ ${RULES.length} kural + ${MUST_PASS.length} geçmesi gereken örnek: kötü yakalanıyor, iyi geçiyor, öneri i → İ`);
  process.exit(bad ? 1 : 0);
}

// ── giriş ──────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
if (args.includes("--self-test")) selfTest();
const json = args.includes("--json");
const check = args.includes("--check");
const suggest = args.includes("--fix-suggest");
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? new Set((args[onlyIdx + 1] || "").split(",")) : null;
const roots = args.filter((a, i) => !a.startsWith("--") && !(onlyIdx >= 0 && i === onlyIdx + 1));

const findings = [];
let files = 0;
for (const root of roots.length ? roots : ["."]) {
  for (const file of walk(root)) {
    let raw;
    try { raw = readFileSync(file, "utf8"); } catch { continue; }
    if (raw.length > 600_000) continue;
    files++;
    findings.push(...scanText(file, raw, only));
  }
}

const nx = findings.filter((x) => x.sev === "✗").length;
const nq = findings.length - nx;

if (json) {
  console.log(JSON.stringify({ files, kesin: nx, bak: nq, kucukSozcukler: [...SMALL], findings }, null, 2));
} else {
  for (const role of ["buton", "baslik", "sekme", "menu", "tablo", "rozet", "etiket"]) {
    const group = findings.filter((x) => x.rol === role).sort((a, b) => (a.sev === b.sev ? 0 : a.sev === "✗" ? -1 : 1));
    if (!group.length) continue;
    console.log(`\n▸ ${role}`);
    for (const x of group) {
      const tail = suggest && x.oneri && x.oneri !== x.metin ? `  →  "${x.oneri}"` : "";
      console.log(`  ${x.sev} [${x.id}] ${x.file}:${x.line}  "${x.metin.replaceAll(NEUTRAL, "{…}")}"${tail}\n      → ${x.fix}`);
    }
  }
  console.log(`\n${files} dosya · ${nx} kesin (✗) · ${nq} bak (?)` + (findings.length ? "" : " · temiz"));
  console.log("Kural: machine/CLAUDE.md → Metin Yazımı · küçük sözcükler: snippets/tr-text.ts. Betik sezgiseldir, her bulguyu bağlamında oku.");
}
process.exit(check && nx ? 1 : 0);
