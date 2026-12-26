#!/usr/bin/env node
/**
 * Davranış taraması — arayüzün kullanımda görünen kusurlarını koddan bulur.
 * Skill: machine/skills/interaction-craft/SKILL.md (kuralların gerekçesi
 * reference/ altında; aile → dosya eşlemesi REF).
 *
 * Kullanım:
 *   node behavior-scan.mjs [yol...]            varsayılan: .
 *   --only yuzey,durum                         yalnız bu aileler
 *   --json                                     makine okuması
 *   --check                                    ✗ bulgusu varsa exit 1 (CI)
 *   --self-test                                her kuralın kötü örneği yakalanır, iyisi geçer
 *
 * İki seviye: ✗ neredeyse kesin hata (--check düşürür), ? bağlama bak.
 * Kasıtlı bir satırı susturmak için aynı satıra `davranis-ok: <neden>` yaz.
 * Yorumlar taranmaz; test, hikaye ve derleme dizinleri atlanır.
 * Bağımlılık yok: Node 18+.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Aile → gerekçesinin durduğu reference dosyası. */
const REF = { yuzey: "surfaces", durum: "states", niyet: "intent", surukleme: "dragging", liste: "lists", metin: "text", bekleme: "loading", bildirim: "notifications", tablo: "tables" };
const refOf = (a) => fileURLToPath(new URL(`../reference/${REF[a]}.md`, import.meta.url));

const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "build", "out", ".git", "coverage", ".turbo", "storybook-static", "__tests__"]);
const CODE = /\.(tsx|jsx|ts|js|mjs|css|scss|html|vue|svelte|astro)$/;
const SKIP_FILE = /\.(test|spec|stories)\.|\.d\.ts$|\.min\./;

// Kendi fiziğini ya da odak yönetimini çözen kütüphaneler: ilgili kural susar.
const DRAG_LIBS = /from\s+["'](vaul|@dnd-kit\/[^"']+|embla-carousel[^"']*|react-draggable|swiper[^"']*|keen-slider[^"']*)["']/;
const DIALOG_LIBS = /from\s+["'](@base-ui-components\/react[^"']*|@base-ui\/react[^"']*|@radix-ui\/[^"']+|react-aria[^"']*|@headlessui\/react|focus-trap[^"']*)["']/;

/** Yorumları boşlukla değiştirir, satır numaraları korunur. Dizgeler atlanır: `accept="image/*"` yorum açmaz. */
function blankComments(src) {
  return src.replace(
    /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|(?<![:"'`\\])\/\/[^\n]*/g,
    (m) => (/^\/[/*]/.test(m) ? m.replace(/[^\n]/g, " ") : m),
  );
}

const has = (re) => (f) => re.test(f.text);
const lacks = (re) => (f) => !re.test(f.text);

/**
 * Kural: id, aile, seviye ("✗" | "?"), satır deseni, isteğe bağlı dosya koşulu
 * (`when`), satır dışlaması (`unless`), düzeltme cümlesi, öz-sınama örnekleri.
 */
const RULES = [
  // ── yüzey ──────────────────────────────────────────────────────────────
  {
    id: "scale-sifir", aile: "yuzey", sev: "✗",
    re: /scale\(\s*0\s*\)|\bscale-0\b|\bscale:\s*0(?![.\d])/,
    unless: /\b(dot|badge|nokta|indicator|ping)\b|\bsize-(1|1\.5|2|2\.5|3)\b|useState|scale:\s*0\s+1\b/i,
    fix: "Yüzey .96'dan (tooltip .98), nesne .82-.9'dan başlar; 0'dan değil.",
    bad: `<m.div initial={{ scale: 0, opacity: 0 }} />`, good: `<m.div initial={{ scale: 0.96, opacity: 0 }} />`,
  },
  {
    id: "katman-koksuz", aile: "yuzey", sev: "✗",
    re: /(data-starting-style|data-\[starting-style\]):scale-/,
    when: lacks(/\borigin-|transform-?origin/i),
    fix: "Açılan katman kökünden büyür: origin-(--transform-origin).",
    bad: `<Popup className="data-starting-style:scale-96" />`, good: `<Popup className="origin-(--transform-origin) data-starting-style:scale-96" />`,
  },
  {
    id: "exit-sahipsiz", aile: "yuzey", sev: "✗",
    re: /\bexit=\{/, when: lacks(/AnimatePresence/),
    fix: "exit yalnız AnimatePresence içinde çalışır; sar ya da kaldır.",
    bad: `{open && <m.div exit={{ opacity: 0 }} />}`, good: `<AnimatePresence>{open && <m.div exit={{ opacity: 0 }} />}</AnimatePresence>`,
  },
  {
    id: "acan-activeElement", aile: "yuzey", sev: "?",
    re: /=\s*document\.activeElement/,
    when: (f) => /role=["']dialog|aria-modal|Dialog|Sheet|Modal/.test(f.text) && !DIALOG_LIBS.test(f.text),
    fix: "Safari tıklanan butona odak vermez: açanı ref ya da onPointerDown'daki currentTarget ile sakla.",
    bad: `const Dialog = () => { prev.current = document.activeElement; }`, good: `const Dialog = () => { prev.current = triggerRef.current; }`,
  },
  {
    id: "cift-tik-kapatir", aile: "yuzey", sev: "?",
    // One handler that closes on its own backdrop; the double click that opened the layer ends there.
    re: /\btarget === \w+\.currentTarget\)?\s*(&&\s*)?[^;]*\b(close|onClose|onCancel|onOpenChange|setOpen)\(/,
    unless: /\.detail\b/,
    fix: "Açan butona çift tıklayınca ikinci basış arka plana düşer ve pencereyi kapatır: koşula event.detail < 2 ekle.",
    bad: `<dialog onClick={(e) => { if (e.target === e.currentTarget) onClose() }} />`, good: `<dialog onClick={(e) => { if (e.target === e.currentTarget && e.detail < 2) onClose() }} />`,
  },
  // ── durum ──────────────────────────────────────────────────────────────
  {
    id: "odak-silindi", aile: "durum", sev: "?",
    re: /\boutline-none\b|outline:\s*(none|0)\b/,
    unless: /focus-visible|highlighted|:focus:not\(:focus-visible\)|shadow-focus|ring-|tabIndex=\{-1\}|Positioner|bg-transparent/,
    fix: "Odak halkasını yalnız :focus:not(:focus-visible) ile kaldır; yerine focus-visible halkası koy.",
    bad: `<button className="outline-none px-3">Kaydet</button>`, good: `<button className="outline-none focus-visible:ring-2">Kaydet</button>`,
  },
  {
    id: "odak-cizgisi-yutuldu", aile: "durum", sev: "✗",
    // Tailwind v4: outline-none sets --tw-outline-style: none, and outline-2 reads that same variable.
    re: /\boutline-none\b(?=[^"`]*focus-visible:outline-[\d[])|focus-visible:outline-[\d[][^"`]*\boutline-none\b/,
    unless: /outline-solid/,
    fix: "outline-none yanındaki focus-visible:outline-2 çizilmez (Tailwind v4): outline-none'ı sil ya da focus-visible:outline-solid ekle.",
    bad: `<button className="outline-none focus-visible:outline-2">Kaydet</button>`, good: `<button className="focus-visible:outline-2 focus-visible:outline-line-focus">Kaydet</button>`,
  },
  {
    id: "title-tooltip", aile: "durum", sev: "✗",
    // Yalnız yerli öğe: bileşenin `title` prop'u başlık metnidir, iframe'de title erişilebilirlik gereğidir.
    // Etiket önceki satırda açılmış olabilir: öğe adı `yerli` ile metinde geriye aranır.
    re: /\btitle=[^<]*\baria-label=|\baria-label=[^<]*\btitle=/, yerli: true,
    fix: "aria-label yanında title çift, yavaş ve stilsiz yerli tooltip açar: title'ı kaldır, gerekiyorsa Tooltip kullan.",
    bad: `<button aria-label="Kapat" title="Kapat"><X /></button>`, good: `<Section title="Fatura" aria-label="Fatura" /><iframe title="Harita" aria-label="Harita" />`,
  },
  {
    id: "devre-disi-tooltipsiz", aile: "durum", sev: "?",
    re: /\b(aria-|data-)?disabled:pointer-events-none/,
    fix: "Devre dışında pointer-events kapanmaz (karar 19 Ara 2026): yerli disabled tıklamayı kendisi keser, aria-disabled'da işleyici yutar; kapanırsa nedeni anlatan tooltip açılamaz.",
    bad: `<button className="aria-disabled:pointer-events-none" />`, good: `<button className="aria-disabled:opacity-45" />`,
  },
  {
    id: "devre-disi-imlec", aile: "durum", sev: "✗",
    re: /disabled:cursor-pointer|\bcursor-not-allowed\b|cursor:\s*not-allowed/,
    fix: "Devre dışı kontrol tıklanır görünmez, yasak işareti de hata gibi okunur: imleç default (karar 19 Ara 2026).",
    bad: `<button className="disabled:cursor-not-allowed" />`, good: `<button className="disabled:cursor-default" />`,
  },
  {
    id: "etiket-takasi", aile: "durum", sev: "?",
    re: /\b(is)?(pending|loading|saving|submitting|busy|isPending|isSubmitting)\s*\?\s*["'`][^"'`]{2,}["'`]\s*:\s*["'`][^"'`]{2,}["'`]/i,
    fix: "Etiket değişince genişlik zıplar: yüzleri tek ızgara hücresinde üst üste koy, opaklıkla geç.",
    bad: `{pending ? "Kaydediliyor" : "Kaydet"}`, good: `<span className="[grid-area:1/1]">Kaydet</span>`,
  },
  {
    id: "tiklanir-div", aile: "durum", sev: "?",
    re: /<(div|span|li)\b[^>]*\sonClick=/, unless: /\brole=|tabIndex=/,
    fix: "Tıklanan öğe <button> ya da <a>; değilse role, tabIndex ve klavye işleyicisi.",
    bad: `<div onClick={open}>Aç</div>`, good: `<button onClick={open}>Aç</button>`,
  },
  {
    id: "zoom-engeli", aile: "durum", sev: "✗",
    re: /maximumScale:\s*1\b|userScalable:\s*false|user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/,
    fix: "Yakınlaştırmayı engelleme (WCAG 1.4.4); iOS zoom'u için alan metni 16 px.",
    bad: `export const viewport = { maximumScale: 1 }`, good: `export const viewport = { width: "device-width" }`,
  },
  {
    id: "duzen-animasyonu", aile: "durum", sev: "?",
    re: /animate=\{\{[^}]*\b(width|height|top|left):|transition(-property)?:\s*[^;]*\b(width|height|top|left|margin)\b|\btransition-\[(width|height)/,
    unless: /interpolate-size/,
    fix: "width/height/top/left anime etme: transform, ızgara hücresi ya da 0fr→1fr.",
    bad: `<m.div animate={{ width: 120 }} />`, good: `<m.div animate={{ scaleX: 1 }} />`,
  },
  // ── sürükleme ──────────────────────────────────────────────────────────
  {
    id: "touch-action-yok", aile: "surukleme", sev: "✗",
    re: /onPointerMove=|addEventListener\(\s*["']pointermove/,
    when: (f) => /onPointerDown=|pointerdown/.test(f.text) && /setPointerCapture|\bdrag/i.test(f.text) && !/touch-(none|pan|manipulation)|touch-action|touchAction/.test(f.text) && !DRAG_LIBS.test(f.text),
    once: true,
    fix: "Sürüklenen öğede touch-action CSS'te: sheet none, yatay kaydırma pan-y.",
    bad: `<div onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={b} />`, good: `<div className="touch-pan-y" onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={b} />`,
  },
  {
    id: "yalniz-mesafe", aile: "surukleme", sev: "?",
    re: /\b(offset\.(x|y)|drag(Y|X)?|dy|dx|delta(Y|X)?|movement(X|Y)?|DRAG_\w+)\s*[<>]=?\s*[\w.]+/,
    when: (f) => /onPointerUp|onDragEnd|pointerup/.test(f.text) && !/velocity|\bvx\b|\bvy\b|project\(|momentum|fiske|flick/i.test(f.text) && !DRAG_LIBS.test(f.text),
    once: true,
    fix: "Bırakış kararı konum + izdüşüm(hız): yalnız mesafe kısa sert fiskeyi kaçırır (reference/dragging.md).",
    bad: `const up = () => { if (dragY > DRAG_CLOSE) close() }; <div onPointerUp={up} />`,
    good: `const up = () => { if (dragY + project(velocity) > h / 2) close() }; <div onPointerUp={up} />`,
  },
  // ── liste ──────────────────────────────────────────────────────────────
  {
    id: "rastgele-anahtar", aile: "liste", sev: "✗",
    re: /key=\{\s*(Math\.random\(\)|crypto\.randomUUID\(\)|uuid\(\)|nanoid\(\)|Date\.now\(\))/,
    fix: "Anahtar kalıcı kimlik: her çizimde yeni anahtar öğeyi yeniden kurar.",
    bad: `{rows.map((r) => <Row key={Math.random()} />)}`, good: `{rows.map((r) => <Row key={r.id} />)}`,
  },
  {
    id: "dizin-anahtari", aile: "liste", sev: "?",
    re: /key=\{\s*(i|idx|index)\s*\}/,
    near: /\.(sort|filter|toSorted|reverse)\(/,
    fix: "Sıralanan ya da filtrelenen dizide dizin anahtarı hareketi bozar: kalıcı kimlik kullan.",
    bad: `rows.filter(f).map((r, i) => <Row key={i} />)`, good: `rows.filter(f).map((r) => <Row key={r.id} />)`,
  },
  {
    id: "max-height-hilesi", aile: "liste", sev: "✗",
    re: /max-h-\[\d{3,}(px|rem)?\]|max-height:\s*\d{3,}(px)?/,
    unless: /@media|@container|overflow(-y)?(-|:\s*)(auto|scroll)/,
    when: has(/transition-\[[^\]]*max-height|transition-all|transition(-property)?:[^;]*(max-height|\ball\b)/),
    fix: "Daralt/genişlet: grid-template-rows 0fr → 1fr ya da interpolate-size; max-height hilesi yok.",
    bad: `<div className="max-h-[1000px] transition-[max-height]" />`, good: `<div className="grid grid-rows-[0fr] transition-all" /><ul className="max-h-[320px] overflow-y-auto" />`,
  },
  // ── metin ──────────────────────────────────────────────────────────────
  {
    id: "aralikla-metin", aile: "metin", sev: "✗",
    re: /setInterval\(.*\.(textContent|innerText|innerHTML)\s*=/,
    fix: "Saat Date.now()'dan hesaplanır, değer yerinde ya da tek rakam yuvarlanarak değişir.",
    bad: `setInterval(() => el.textContent = String(n++), 16)`, good: `setInterval(tick, 1000)`,
  },
  {
    id: "akis-yeniden-cizim", aile: "metin", sev: "?",
    re: /innerHTML\s*\+=|textContent\s*\+=|<ReactMarkdown>\s*\{/,
    fix: "Akan yanıt yalnız sona ekler; markdown biten blok için çözülür (reference/text.md).",
    bad: `out.innerHTML += chunk`, good: `out.append(document.createTextNode(chunk))`,
  },
  {
    id: "israrli-canli-bolge", aile: "metin", sev: "?",
    re: /aria-live=["']assertive["']/,
    fix: "Canlı bölge polite; assertive yalnız gerçek hata ve uyarıda, zamanlayıcıda asla.",
    bad: `<span aria-live="assertive">{secs}</span>`, good: `<span aria-live="polite">{msg}</span>`,
  },
  // ── bekleme ────────────────────────────────────────────────────────────
  {
    id: "icerik-gorunurlugu", aile: "bekleme", sev: "✗",
    re: /content-visibility:\s*auto|contentVisibility:\s*["']auto/,
    when: lacks(/contain-intrinsic-size|containIntrinsicSize/),
    fix: "content-visibility: auto, contain-intrinsic-size: auto <tahmin> olmadan kaydırmada zıplatır.",
    bad: `.kart { content-visibility: auto; }`, good: `.kart { content-visibility: auto; contain-intrinsic-size: auto 320px; }`,
  },
  {
    id: "aninda-spinner", aile: "bekleme", sev: "?",
    re: /\{\s*!?\s*\(?\s*(isLoading|loading|isFetching|isPending|pending|isFetchingNextPage)\b[^}]*&&\s*<(Spinner|Loader\w*|LoadingSpinner)\b/,
    when: lacks(/useDelayedFlag|spinDelay|showAfter|minDuration|delayMs/),
    fix: "Bölge spinner'ı 300 ms sonra, en az 500 ms (assets/use-delayed-flag.ts).",
    bad: `{isLoading && <Spinner />}`, good: `{useDelayedFlag(isLoading) && <Spinner />}`,
  },
  {
    id: "bos-yedek", aile: "bekleme", sev: "?",
    re: /<Suspense\s+fallback=\{\s*null\s*\}|if\s*\(\s*(isLoading|loading)\s*\)\s*return\s+null/,
    fix: "Bekleme boş ekran göstermez: düzenin birebir iskeleti.",
    bad: `<Suspense fallback={null}><Liste /></Suspense>`, good: `<Suspense fallback={<ListeIskeleti />}><Liste /></Suspense>`,
  },
  // ── bildirim ───────────────────────────────────────────────────────────
  {
    id: "emin-misiniz", aile: "bildirim", sev: "?",
    re: /emin misin(iz)?|are you sure|\bconfirm\(\s*["'`]/i,
    unless: /kalıcı|geri alınamaz|permanent|can.t be undone/i,
    fix: "Geri alınabilen eylem sormaz: yap ve geri al toast'ı ver. Onay yalnız kalıcı eylemde.",
    bad: `if (!confirm("Arşivlensin mi?")) return`, good: `toast.undo("Arşivlendi", { undo })`,
  },
  // ── tablo ──────────────────────────────────────────────────────────────
  {
    id: "sayisal-siralama", aile: "tablo", sev: "?",
    re: /\.localeCompare\(/, unless: /numeric/,
    fix: "Metin sıralaması Intl.Collator('tr-TR', { numeric: true }): 'Daire 10', 'Daire 9'dan sonra gelir.",
    bad: `rows.sort((a, b) => a.ad.localeCompare(b.ad, "tr-TR"))`, good: `rows.sort((a, b) => collator.compare(a.ad, b.ad))`,
  },
  {
    id: "yapiskan-cokuk", aile: "tablo", sev: "✗",
    re: /\bborder-collapse\b(?!:\s*separate)/,
    when: has(/\bsticky\b|position:\s*sticky/),
    fix: "Yapışkan hücre yanında border-separate border-spacing-0: çökmüş kenarlık arkada kalır.",
    bad: `<table className="border-collapse"><th className="sticky top-0" />`, good: `<table className="border-separate border-spacing-0"><th className="sticky top-0" />`,
  },
];

// Proje düzeyi: hareket var ama hiçbir yer hareket azaltmayı okumuyor.
const PROJECT_RULE = {
  id: "hareket-azaltma", aile: "yuzey", sev: "✗",
  fix: "Hareket azaltma hiçbir yerde okunmuyor: useReducedMotion / MotionConfig reducedMotion=\"user\" / motion-reduce:.",
};

function* walk(p) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isFile()) { if (CODE.test(p) && !SKIP_FILE.test(p)) yield p; return; }
  for (const name of readdirSync(p)) {
    if (SKIP_DIRS.has(name) || name.startsWith(".")) continue;
    yield* walk(path.join(p, name));
  }
}

/** Eşleşmenin içinde durduğu etiket yerli HTML öğesi mi (bileşen ve iframe değil)? */
function yerliOge(lines, i, col) {
  const once = [...lines.slice(Math.max(0, i - 30), i), lines[i].slice(0, col)].join("\n");
  const ad = [...once.matchAll(/<([A-Za-z][\w.-]*)/g)].at(-1)?.[1];
  return Boolean(ad) && /^[a-z]/.test(ad) && ad !== "iframe";
}

function scanText(file, raw, rules) {
  const text = blankComments(raw);
  const lines = text.split("\n");
  const rawLines = raw.split("\n");
  const f = { file, text };
  const found = [];
  for (const r of rules) {
    if (r.when && !r.when(f)) continue;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!r.re.test(line)) continue;
      if (r.unless && r.unless.test(line)) continue;
      if (r.yerli && !yerliOge(lines, i, line.search(r.re))) continue;
      if (r.near && !lines.slice(Math.max(0, i - 4), i + 1).some((l) => r.near.test(l))) continue;
      if (/davranis-ok/.test(rawLines[i] || "")) continue;
      found.push({ id: r.id, aile: r.aile, sev: r.sev, file, line: i + 1, snippet: rawLines[i].trim().slice(0, 110), fix: r.fix });
      if (r.once) break;
    }
  }
  return found;
}

function selfTest() {
  let bad = 0;
  for (const r of RULES) {
    const hitBad = scanText("ornek.tsx", r.bad, [r]).length > 0;
    const hitGood = scanText("ornek.tsx", r.good, [r]).length > 0;
    if (!hitBad) { console.log(`✗ ${r.id}: kötü örneği yakalamadı`); bad++; }
    if (hitGood) { console.log(`✗ ${r.id}: iyi örneği yanlışlıkla yakaladı`); bad++; }
  }
  const cm = scanText("ornek.tsx", `// <m.div initial={{ scale: 0 }} />`, RULES);
  if (cm.length) { console.log("✗ yorum satırı taranıyor"); bad++; }
  const glob = scanText("ornek.tsx", `<input accept="image/*" />\n<button className="cursor-not-allowed" />\n{/* not */}`, RULES);
  if (!glob.length) { console.log("✗ image/* dizgesi yorum açıyor"); bad++; }
  const baslik = scanText("ornek.tsx", `<button onClick={() => kapat()} aria-label="Kapat" title="Kapat" />\n<button\n  aria-label="Sil" title="Sil"\n/>\n<Section\n  title="Fatura" aria-label="Fatura"\n/>`, RULES.filter((r) => r.id === "title-tooltip"));
  if (baslik.length !== 2) { console.log(`✗ title-tooltip: ok fonksiyonu ve çok satırlı etiket (2 beklenir, ${baslik.length} çıktı)`); bad++; }
  for (const a of new Set(RULES.map((r) => r.aile))) if (!existsSync(refOf(a))) { console.log(`✗ ${a}: ${REF[a]}.md yok`); bad++; }
  console.log(bad ? `${bad} sorun` : `✓ ${RULES.length} kural: kötü örnek yakalanıyor, iyi örnek geçiyor, yorum taranmıyor`);
  process.exit(bad ? 1 : 0);
}

const args = process.argv.slice(2);
if (args.includes("--self-test")) selfTest();
// Yanlış yazılan bayrak, aile ya da yol "temiz" dönmez: hiçbir şey taranmamıştır.
const stop = (msg) => { console.error(msg); process.exit(2); };
let json = false, check = false, only = null;
const roots = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--json") json = true;
  else if (a === "--check") check = true;
  else if (a === "--only") {
    only = new Set((args[++i] ?? "").split(",").filter(Boolean));
    const unknown = [...only].filter((x) => !REF[x]);
    if (!only.size || unknown.length) stop(`--only aile ister (${Object.keys(REF).join(", ")}); tanınmayan: ${unknown.join(", ") || "boş"}`);
  } else if (a.startsWith("--")) stop(`Bilinmeyen bayrak: ${a}`);
  else if (!existsSync(a)) stop(`Yol yok: ${a}`);
  else roots.push(a);
}
const rules = RULES.filter((r) => !only || only.has(r.aile));

const findings = [];
let animates = false, reduces = false, files = 0;
for (const root of roots.length ? roots : ["."]) {
  for (const file of walk(root)) {
    let raw;
    try { raw = readFileSync(file, "utf8"); } catch { continue; }
    if (raw.length > 600_000) continue;
    files++;
    if (/from\s+["']motion\/react|framer-motion|@keyframes|\.animate\(/.test(raw)) animates = true;
    if (/useReducedMotion|prefers-reduced-motion|motion-reduce:|reducedMotion=/.test(raw)) reduces = true;
    findings.push(...scanText(file, raw, rules));
  }
}
if (animates && !reduces && (!only || only.has(PROJECT_RULE.aile))) {
  findings.push({ ...PROJECT_RULE, file: "(proje)", line: 0, snippet: "" });
}

const nx = findings.filter((x) => x.sev === "✗").length;
const nq = findings.length - nx;

if (json) {
  console.log(JSON.stringify({ files, kesin: nx, bak: nq, findings }, null, 2));
} else {
  const order = ["yuzey", "durum", "niyet", "surukleme", "liste", "metin", "bekleme", "bildirim", "tablo"];
  for (const a of order) {
    const group = findings.filter((x) => x.aile === a);
    if (!group.length) continue;
    console.log(`\n▸ ${a}  (reference/${REF[a]}.md)`);
    for (const x of group) {
      const loc = x.line ? `${x.file}:${x.line}` : x.file;
      console.log(`  ${x.sev} [${x.id}] ${loc}${x.snippet ? `  ${x.snippet}` : ""}\n      → ${x.fix}`);
    }
  }
  console.log(`\n${files} dosya · ${nx} kesin (✗) · ${nq} bak (?)` + (findings.length ? "" : " · temiz"));
  console.log("Betik kalıp arar, davranışı ölçmez: SKILL.md § 3.4 Doğrula adımları ayrıca.");
}
process.exit(check && nx ? 1 : 0);
