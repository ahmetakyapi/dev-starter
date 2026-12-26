/**
 * title-case: reads a Turkish label against the Title Case rule. Shared by the
 * source scan (scripts/scan-casing.mjs) and the rendered scan
 * (storybook/scripts/check-casing.mjs), so both judge the same way.
 * Rule: machine/CLAUDE.md → Metin Yazımı. Small words: snippets/tr-text.ts.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

// ── küçük sözcükler: tek kaynak tr-text.ts ─────────────────────────────────
function loadSmall() {
  const src = path.resolve(HERE, "../../snippets/tr-text.ts");
  let text;
  try { text = readFileSync(src, "utf8"); } catch {
    console.error(`scan-casing: küçük sözcük kaynağı okunamadı: ${src}`);
    process.exit(2);
  }
  const m = text.match(/\btr:\s*\{[\s\S]*?\bsmall:\s*new Set\(\[([^\]]*)\]\)/);
  if (!m) { console.error("scan-casing: tr-text.ts içinde RULES.tr.small bulunamadı"); process.exit(2); }
  return new Set([...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]));
}
export const SMALL = loadSmall();
// Soru ekinin çekimli hali (musunuz, mıyım, midir) tabanı küçük sözcükse küçük kalır.
const QUESTION_TAIL = /^(m[ıiuü])(s[ıiuü]n([ıiuü]z)?|y[ıiuü][mz]|d[ıiuü]r|yd[ıiuü]|ym[ıiuü]ş|ys[ae])$/u;
const isSmall = (w) => SMALL.has(w) || (QUESTION_TAIL.test(w) && SMALL.has(w.slice(0, 2)));
// İki yazımı da geçen pekiştirme ve bağlaçlar. `kadar`, `göre`, `sonra`, `önce`,
// `gibi` anlamlı sözcüktür, başlıkta büyük yazılır (decisions.md → açık kararlar
// kapandı, 9; TDK başlık kuralında küçük kalan yalnız bağlaç ve ektir).
const EITHER = new Set(["bile", "diye", "ise", "dahi", "yahut", "hem", "gibi"]);
// Kendi yazımını koruyan sözcükler: sayıdan sonra birim, küçük yazılan araç adları.
const UNITS = new Set(["px", "rem", "em", "ms", "sn", "dk", "sa", "kb", "mb", "gb", "tb", "km", "kg", "g", "x", "fps", "bin", "mn", "mr"]);
const NAMES = new Set(["npm", "pnpm", "yarn", "bun", "git", "npx", "vs", "vb", "vd"]);

export const low = (s) => s.toLocaleLowerCase("tr-TR");
const capFirst = (w) => {
  const i = w.search(/\p{L}/u);
  return i < 0 ? w : w.slice(0, i) + w[i].toLocaleUpperCase("tr-TR") + w.slice(i + 1);
};

const PHRASE_END = /[.:!?…]$/;
export const NEUTRAL = "\u2063"; // ifade ya da alt öğe: yazımı bilinmiyor

/** Sözcüğün denetlenecek çekirdeği; null = yazımını kendi korur. */
function core(word) {
  if (word === NEUTRAL) return null;
  if (/^@|^[^\p{L}]+['’]\p{L}/u.test(word)) return null; // @handle, ₺'ye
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
export function judge(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const issues = [];
  let phraseStart = true, afterComma = false, prevNum = false, checked = 0, decisive = false;
  let allLower = true, anyLetter = false, sentenceLike = true, firstCap = false;
  const out = words.map((word, i) => {
    const c = core(word);
    const isNum = /^[^\p{L}\d]*\d/u.test(word) || word === NEUTRAL;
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
      } else if (EITHER.has(lc) || (UNITS.has(lc) && (prevNum || word.startsWith("(")))) {
        // both spellings pass
      } else if (isSmall(lc)) {
        if (!afterComma && cap) { issues.push({ kind: "kucuk-buyuk", word: c }); fixed = word.replace(c, lc); }
      } else {
        decisive = true;
        if (cap) sentenceLike = false;
        if (!cap) { issues.push({ kind: "icerik-kucuk", word: c }); fixed = capFirst(word); }
      }
    }
    if (/[\p{L}\d]/u.test(word) || isNum) { phraseStart = PHRASE_END.test(word); afterComma = /,$/.test(word); }
    prevNum = isNum;
    return fixed;
  });
  const suggestion = out.join(" ").replaceAll(NEUTRAL, "…");
  return { issues, suggestion, checked, decisive: decisive && firstCap, sentenceLike, allLower: anyLetter && allLower };
}

