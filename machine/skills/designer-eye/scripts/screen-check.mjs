#!/usr/bin/env node
/**
 * Ekran denetimi: künye (koddan önce verilen karar) ile kodun kalıplara uyumu.
 * Skill: machine/skills/designer-eye/SKILL.md § 1, § 3 ve § 5.
 *
 * Kullanım:
 *   node screen-check.mjs [yol...]          varsayılan: app components (yoksa .)
 *   --kunye <dosya>                          varsayılan: docs/SCREENS.md (varsa)
 *   --ekran <ad ya da /adres>                yalnız bu ekranın künyesi
 *   --changed                                yalnız HEAD'e göre değişen dosyalar. Künye yalnız yeni bir
 *                                            sayfa (page.tsx) eklendiyse ya da SCREENS.md değiştiyse aranır:
 *                                            küçük düzeltme, eski ekranların borcunu ödemez. Bakılan
 *                                            künyeler: satırı değişenler ve yeni sayfanın adresini taşıyan.
 *   --yalniz-kunye | --json | --check | --self-test
 *
 * Künyedeki eşleme tablosunun "Katalog Bileşeni" adları registry.json ve llms.txt
 * ve örnek ekran kataloğunda ya da projede dosya yolu olarak aranır.
 *
 * ✗ kesin (--check düşürür), ? bağlama bak. Kasıtlı satır: `ekran-ok: <neden>`.
 * Bağımlılık yok, ağ yok, dosya yazmaz.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** reference/patterns.md başlıkları; health-check ikisinin aynı olduğunu sınar. */
export const KALIPLAR = ["İki Tonlu Kabuk", "Sade Liste Satırı", "İçerik + Özellik Paneli", "Tek Soruluk Başlangıç", "Soru Solda, Sonuç Sağda", "Onay Kartı", "Üç Sayı ve İstisna", "Künyeli Vitrin", "Yenilik Kartı"];
/** guidance.md biçimleri ve tanıtım sayfası da geçerli karardır. */
const DIGER = ["Adım Akışı", "Sıradaki Adım", "Görev Listesi", "Durum Çizgisi", "Tanıtım Sayfası", "Form"];
const ALANLAR = ["Kim", "Tek İş", "Kalıp", "Birincil Eylem", "Sıradaki Adım", "Durumlar"];
const DURUMLAR = ["boş", "yükleniyor", "hata", "bitti"];
const low = (s) => s.toLocaleLowerCase("tr").trim();
/** Ne olacağını söylemeyen etiketler. Sıra etiketi künyede ✗; kodda `?`, çünkü duraklatmadan dönüş de "Devam"dır. */
const BOS_ETIKET = new Set(["gönder", "tamam", "evet", "hayır", "onayla", "tıkla", "tıklayın", "buraya tıkla", "submit", "ok", "yes", "no", "click here", "başla"].map(low));
const SIRA_ETIKET = new Set(["devam", "devam et", "ileri", "sonraki"].map(low));

/** Köşeli ayraçta kalan şablon metni; bağlantı ve `/orders/[id]` rotası değildir. */
const YER_TUTUCU = /(?<!\/)\[[^\]]+\](?!\()/;

/** Catalog names: component registry, example catalog ids and every /r/<name>.json listed in llms.txt. */
export function katalogAdlari(kok = fileURLToPath(new URL("../../../../", import.meta.url))) {
  const registry = JSON.parse(readFileSync(path.join(kok, "snippets/ui/registry.json"), "utf8"));
  const read = (file, re) => (existsSync(path.join(kok, file)) ? [...readFileSync(path.join(kok, file), "utf8").matchAll(re)].map((m) => m[1]) : []);
  const listed = read("storybook/public/llms.txt", /\/r\/([\w-]+)\.json/g).filter((x) => x !== "registry");
  const examples = read("storybook/stories/examples/catalog.ts", /^\s*\{\s*id:\s*"([\w-]+)"/gm);
  return new Set([...[...registry.items, ...(registry.templateItems ?? [])].map((x) => x.name), ...listed, ...examples]);
}

export function kunyeOku(md) {
  const out = [];
  let cur = null;
  let fence = false;
  let icinde = false;
  md.split("\n").forEach((line, i) => {
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence) return;
    const h2 = line.match(/^##\s+(.+)/);
    if (h2) { if (cur) cur.bitis = i + 1; icinde = /ekran detay/i.test(h2[1].toLocaleLowerCase("tr")); cur = null; return; }
    if (!icinde) return;
    const h3 = line.match(/^###\s+(.+)/);
    if (h3) { if (cur) cur.bitis = i + 1; cur = { ad: h3[1].trim(), satir: i + 1, alan: {}, tablo: [] }; out.push(cur); return; }
    if (cur && /^\s*\|/.test(line)) { cur.tablo.push({ satir: i + 1, huc: line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((x) => x.trim()) }); return; }
    const f = cur && line.match(/^\s*(?:-\s+)?\*\*([^*:]+):?\*\*:?\s*(.*)$/);
    if (f) cur.son = f[1].trim(), cur.alan[cur.son] = f[2].trim();
    else if (cur?.son && /^\s*-\s+/.test(line)) cur.alan[cur.son] = `${cur.alan[cur.son]} ${line.trim()}`.trim();
  });
  return out;
}

/** Mapping table check: every component name must exist; "YOK" needs a reason. */
function eslemeDenetle(e, katalog, ekle) {
  const bas = e.tablo.findIndex((r) => r.huc.some((h) => low(h) === low("Katalog Bileşeni")));
  if (bas < 0) return ekle("?", "kunye-esleme-yok", "Eşleme tablosu yok; her parçayı katalogla eşle (designer-eye § 3).", e.satir);
  const sutun = (ad) => e.tablo[bas].huc.findIndex((h) => low(h).startsWith(low(ad)));
  const [ad, neden, durum] = ["Katalog Bileşeni", "Neden", "Durumlar"].map(sutun);
  const satirlar = e.tablo.slice(bas + 1).filter((r) => !r.huc.every((h) => /^:?-*:?$/.test(h)));
  if (!satirlar.length) ekle("✗", "kunye-bilesen-ad", "Eşleme tablosu boş.", e.tablo[bas].satir);
  for (const r of satirlar) {
    const hucre = r.huc[ad] ?? "";
    if (!hucre) { ekle("✗", "kunye-bilesen-ad", '"Katalog Bileşeni" boş; adı ya da "YOK → yeni, gerekçe" yaz.', r.satir); continue; }
    if (YER_TUTUCU.test(hucre)) { ekle("✗", "kunye-yer-tutucu", "Eşleme satırı hâlâ şablon metni.", r.satir); continue; }
    if (/^`?yok\b/i.test(hucre)) {
      const gerekce = hucre.replace(/^`?yok`?\s*(→|->)?\s*(yeni)?[\s,:;()-]*/i, "") || r.huc[neden];
      if (!gerekce) ekle("✗", "kunye-bilesen-yok", '"YOK" gerekçesiz; neden hiçbir katalog bileşeni uymuyor?', r.satir);
      continue;
    }
    const tirnakli = [...hucre.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    for (const x of tirnakli.length ? tirnakli : hucre.split(/\s*[+,]\s*/)) {
      // A path points at the project's own primitive; it has to exist on disk.
      if (x.includes("/") ? !existsSync(x) : !katalog.has(x))
        ekle("✗", "kunye-bilesen-ad", `"${x}" katalogda ya da projede yok; registry.json'daki adı yaz ya da "YOK → yeni, gerekçe".`, r.satir);
    }
    if (!r.huc[neden] || !r.huc[durum]) ekle("?", "kunye-bilesen-bos", '"Neden" ya da "Durumlar" boş.', r.satir);
  }
}

export function kunyeDenetle(ekranlar, dosya = "docs/SCREENS.md", katalog = katalogAdlari()) {
  const b = [];
  for (const e of ekranlar) {
    const ekle = (sev, id, msg, satir = e.satir) => b.push({ sev, id, dosya, satir, ekran: e.ad, msg });
    eslemeDenetle(e, katalog, ekle);
    for (const a of ALANLAR) {
      const v = e.alan[a];
      if (!v) ekle("✗", "kunye-eksik", `"${a}" yazılmamış; karar koddan önce verilir.`);
      else if (YER_TUTUCU.test(v)) ekle("✗", "kunye-yer-tutucu", `"${a}" hâlâ şablon metni.`);
    }
    const dolu = (a) => (e.alan[a] && !YER_TUTUCU.test(e.alan[a]) ? e.alan[a] : null);
    const etiket = dolu("Birincil Eylem")?.match(/["“`]([^"”`]+)["”`]/)?.[1] ?? dolu("Birincil Eylem");
    if (etiket) {
      if (BOS_ETIKET.has(low(etiket))) ekle("✗", "kunye-genel-eylem", `"${etiket}" ne olacağını söylemiyor; işin adını yaz ("Adresi Kaydet").`);
      if (/["”`]\s*(,|ve|ya da|\+)\s*["“`]/.test(dolu("Birincil Eylem"))) ekle("✗", "kunye-iki-eylem", "İki birincil eylem var; birini seç, ötekini ikincil yap.");
      const sira = [...dolu("Birincil Eylem").matchAll(/["“`]([^"”`]+)["”`]/g)].map((m) => m[1]).concat(etiket).find((x) => SIRA_ETIKET.has(low(x)));
      if (sira) ekle("✗", "kunye-sira-eylemi", `"${sira}" nereye gidildiğini söylemiyor; sonraki adımın adını yaz ("Adrese Geç").`);
      e.etiket = etiket;
    }
    if (dolu("Kalıp") && ![...KALIPLAR, ...DIGER].some((k) => low(e.alan["Kalıp"]).includes(low(k))) && !/özel\s*:/i.test(e.alan["Kalıp"]))
      ekle("✗", "kunye-kalip", `"${e.alan["Kalıp"]}" katalogda yok; patterns.md'den seç ya da "özel: <neden>" yaz.`);
    if (dolu("Durumlar")) {
      const eksik = DURUMLAR.filter((d) => !low(e.alan.Durumlar).includes(d));
      if (eksik.length) ekle("✗", "kunye-durum", `Tasarlanmamış durum: ${eksik.join(", ")}. Uygulanmıyorsa "bitti: yok, <neden>" yaz.`);
    }
    if (dolu("Tek İş") && /\s(ve|hem|ayrıca)\s/i.test(e.alan["Tek İş"])) ekle("?", "kunye-iki-is", "Tek İş satırında iki iş olabilir; ekran bölünmeli mi?");
  }
  return b;
}

const metin = (re) => new RegExp(`(["'\`>]\\s*)(${re})(\\s*["'\`<])`, "iu");
export const KURALLAR = [
  { id: "emin-misiniz", sev: "✗", re: /Emin\s+misin(iz)?\b|Are you sure/i, fix: "Neyin silineceğini adıyla sor, sonucu yaz, düğmede fiili tekrarla.", bad: `<h2>Emin misiniz?</h2>`, good: `<h2>Q4 Planı Silinsin mi?</h2>` },
  { id: "ham-hata", sev: "✗", re: />\s*\{\s*(e|err|error|hata)\??\.message\s*\}/, fix: "Sunucu metnini basma; bilinen kodu kendi cümlene eşle: ne oldu + ne yapmalı.", bad: `<p>{error.message}</p>`, good: `<p>{HATA[error.code] ?? HATA.genel}</p>` },
  { id: "bos-hata", sev: "✗", re: metin("(Bir )?(hata|sorun|şeyler ters)[^\"'`<.]*(oluştu|gitti)[.!]?|Something went wrong[.!]?"), fix: "Çıkış yolunu söyle: \"Kaydedilemedi. Bağlantını kontrol edip yeniden dene.\"", bad: `toast.error("Bir hata oluştu")`, good: `toast.error("Kaydedilemedi. Bağlantını kontrol edip yeniden dene.")` },
  { id: "bos-basari", sev: "✗", re: metin("İşlem başarılı[.!]?|Başarılı!|(İşlem )?başarıyla (tamamlandı|gerçekleşti)[.!]?|Success!"), fix: "Ne olduğunu yaz: \"Davet gönderildi\".", bad: `toast("İşlem Başarılı!")`, good: `toast("Davet gönderildi")` },
  { id: "bos-durum", sev: "?", re: metin("(Veri|Kayıt|Sonuç|Veri|Öğe) (yok|bulunamadı)[.!]?|No data"), fix: "Buraya ne gelir + ilkini yaptıran düğme.", bad: `<p>Kayıt bulunamadı</p>`, good: `<p>Henüz müşteri yok. Teklif ve notları burada toplanır.</p>` },
  { id: "gecersiz", sev: "?", re: metin("Geçersiz [^\"'`<]{2,24}|Invalid [^\"'`<]{2,24}"), fix: "Ne gerektiğini örnekle söyle: \"Tam adresi yaz: ad@firma.com\".", bad: `message: "Geçersiz e-posta"`, good: `message: "Tam adresi yaz: ad@firma.com"` },
];

/** Dolgulu birincil: çeşidi yazılmamış Button (varsayılan primary), Button çeşidi, eylem token'ı ya da buton/bağlantı üzerindeki bg-primary. */
const DOLGULU = /<Button\b(?!(?:\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|[^>{])*?\bvariant=)|variant=(?:"(?:primary|brand)"|\{"(?:primary|brand)"\})|\bbg-(?:cta|signature)\b|<(?:button|a|Link)\b(?:=>|[^>])*?(?<![\w:-])bg-(?:primary|\(--primary\)|\[var\(--primary\)\])(?![\w/-])/g;

const blank = (s) => s.replace(/[^\n]/g, " ");
/** Dizgeler atlanır: `accept="image/*"` yorum açmaz. */
const yorumsuz = (s) => s.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/[^\n]*/gm, (m) => (/^\/[/*]/.test(m) ? blank(m) : m));

export function kodDenetle(src, dosya = "x.tsx") {
  const ham = src.split("\n");
  const temiz = yorumsuz(src);
  const b = [];
  const ekle = (sev, id, satir, msg) => {
    if (!/ekran-ok:\s*\S/.test(ham[satir - 1] ?? "") && !/ekran-ok:\s*\S/.test(ham[satir - 2] ?? "")) b.push({ sev, id, dosya, satir, msg });
  };
  // Bütün metinde aranır: Prettier etiketi ve metni ayrı satırlara böler.
  for (const k of KURALLAR) for (const m of temiz.matchAll(new RegExp(k.re.source, `g${k.re.flags}`)))
    ekle(k.sev, k.id, temiz.slice(0, m.index + m[0].match(/^["'`>]?\s*/)[0].length).split("\n").length, k.fix);
  // Etiket yalnız düz metinse okunur; içinde ifade olan düğme atlanır.
  for (const m of temiz.matchAll(/<(button|[A-Z]\w*(?:Button|Action)|Button)\b(?:=>|[^>])*>([^<>{}]*)<\/\1>/g)) {
    const t = low(m[2].replace(/\s+/g, " "));
    const satir = temiz.slice(0, m.index).split("\n").length;
    if (BOS_ETIKET.has(t)) ekle("✗", "genel-etiket", satir, `"${m[2].trim()}" ne olacağını söylemiyor; nesne + fiil yaz ("Daveti Gönder").`);
    else if (SIRA_ETIKET.has(t)) ekle("?", "sira-etiketi", satir, `"${m[2].trim()}" nereye gidildiğini söylemiyor; adımın adını yaz ("Adrese Geç"). Duraklatmadan dönüşse \`ekran-ok: <neden>\`.`);
  }
  // Aynı return bloğunda ikinci dolgulu buton. Dallar ayrı return'dür, sayılmaz.
  let ofset = 0;
  for (const blok of temiz.split(/\breturn\b/)) {
    const p = [...blok.matchAll(DOLGULU)];
    if (p.length > 1) ekle("?", "iki-birincil", temiz.slice(0, ofset + p[1].index).split("\n").length, "Aynı görünümde ikinci dolgulu buton; sıradaki adım hangisi?");
    ofset += blok.length + 6;
  }
  return b;
}

const ATLA = new Set(["node_modules", ".next", "dist", "build", "out", ".git", "coverage", "storybook-static", "__tests__"]);
function* dosyalar(p) {
  if (!existsSync(p)) return;
  if (statSync(p).isFile()) { if (/\.(tsx|jsx|ts|js)$/.test(p)) yield p; return; }
  for (const n of readdirSync(p)) if (!ATLA.has(n) && !/\.(test|spec|stories)\.|\.d\.ts$/.test(n)) yield* dosyalar(path.join(p, n));
}

const IYI = `## Ekran Detayları
### Bugün (/today)
**Kim**: taşınan kişi, akşam, telefonda
**Tek İş**: sıradaki işi bitirmek
**Kalıp**: Sıradaki Adım + Görev Listesi
**Birincil Eylem**: "Nakli Başlat"
**Sıradaki Adım**: bitince yerine yeni kart gelir
**Durumlar**: boş: tarih sorulur · yükleniyor: iskelet · hata: yeniden dene · bitti: özet
**Bileşenler**:

| İş / Parça | Katalog Bileşeni | Neden (ve neden komşusu değil) | Durumlar |
|---|---|---|---|
| Sıradaki iş | \`approval-card\` | tek karar; liste değil | boş, yükleniyor, hata, dolu |
| Yol | YOK → yeni, evden eve yol katalogda yok | özel | dolu |
`;

/** Uncommitted work: `files` changed or new, `added` new only (paths relative to the current folder). */
function changedFiles() {
  const git = (...a) => execFileSync("git", ["-c", "core.quotePath=false", ...a], { encoding: "utf8", maxBuffer: 64e6 }).split("\0").filter(Boolean);
  const diff = (filter) => git("diff", "HEAD", "--name-only", "--relative", "-z", `--diff-filter=${filter}`);
  const added = [...diff("A"), ...git("ls-files", "-z", "--others", "--exclude-standard")];
  return { files: [...new Set([...diff("CMR"), ...added])], added };
}
/** Address of a page file: "app/(app)/reports/page.tsx" → "/reports". */
const routeOf = (file) => `/${file.replace(/^(.*\/)?app\//, "").split("/").slice(0, -1).filter((part) => !/^[(@]/.test(part)).join("/")}`;
const newPages = (added) => added.filter((f) => /(^|\/)app\/(.+\/)?page\.(tsx|jsx)$/.test(f));
/** Line numbers a change touched in the new file, from `git diff -U0`. */
export const touchedLines = (diff) => [...diff.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].flatMap(([, at, n]) => Array.from({ length: Number(n ?? 1) }, (_, i) => Number(at) + i));
/** Briefs this change answers for: the ones it edited and the ones of the pages it adds. `missing`: new pages without a brief. */
export function briefsOfChange(all, lines, added) {
  const hasRoute = (e, route) => (e.ad.match(/\(([^)]*)\)\s*$/)?.[1] ?? "").split(/[\s,]+/).includes(route);
  const routes = newPages(added).map(routeOf);
  const picked = all.filter((e) => lines.some((n) => n >= e.satir && n < (e.bitis ?? Infinity)) || routes.some((route) => hasRoute(e, route)));
  return { picked, missing: routes.filter((route) => !all.some((e) => hasRoute(e, route))) };
}
/** Does this change need a screen brief? A new page does, a colour fix on an old one does not. */
export const needsBrief = ({ files, added }, brief) => files.includes(brief) || newPages(added).length > 0;

function selfTest() {
  let ok = 0;
  const kotu = [];
  const t = (ad, v) => (v ? ok++ : kotu.push(ad));
  for (const k of KURALLAR) {
    t(`${k.id} kötü`, kodDenetle(k.bad).some((x) => x.id === k.id));
    t(`${k.id} iyi`, kodDenetle(k.good).length === 0);
  }
  const ids = (s) => kodDenetle(s).map((x) => x.id);
  t("genel etiket", ids(`<Button onClick={() => go()}>Gönder</Button>`).includes("genel-etiket"));
  t("iyi etiket", !ids(`<Button>Daveti Gönder</Button>`).length);
  t("adım etiketi ?", ids(`<StepAction to={1}>Devam</StepAction>`)[0] === "sira-etiketi");
  t("ifadeli etiket atlanır", !ids(`<Button>{t("send")}</Button>`).length);
  t("iki birincil", ids(`return <><Button variant="primary">Aç</Button><Button variant="primary">Kapat</Button></>`).includes("iki-birincil"));
  t("iki bg-primary", ids(`return <><button onClick={() => a()} className="h-9 bg-primary">Aç</button><a className="bg-(--primary)">Kapat</a></>`).includes("iki-birincil"));
  t("bg-primary-wash dolgu değil", !ids(`return <><button className="bg-primary-wash">Aç</button><button className="hover:bg-primary">Kapat</button></>`).length);
  t("başlıksız künye okunmaz", kunyeOku(IYI.replace("## Ekran Detayları\n", "")).length === 0);
  t("ayrı dal", !ids(`if (a) return <Button variant="primary">Aç</Button>;\nreturn <Button variant="primary">Kapat</Button>`).length);
  t("susturma", !ids(`<p>{error.message}</p> {/* ekran-ok: geliştirici aracı */}`).length);
  t("yorum taranmaz", !ids(`// Emin misiniz? yazma`).length);
  t("image/* yorum açmaz", ids(`<input accept="image/*" />\n<p>{error.message}</p>\n{/* not */}`).includes("ham-hata"));
  t("bölünmüş satır", ids(`<p className="text-sm">\n  {error.message}\n</p>`).includes("ham-hata") && ids(`<p>\n  Bir hata oluştu\n</p>`).includes("bos-hata"));
  t("çeşitsiz iki Button", ids(`return <><Button onClick={() => a()}>Kaydı Aç</Button><Button>Kaydı Yaz</Button></>`).includes("iki-birincil"));
  t("ikincil Button sayılmaz", !ids(`return <><Button onClick={() => a()} variant="secondary">Kapat</Button><Button>Kaydı Yaz</Button></>`).length);
  t("iyi künye", kunyeDenetle(kunyeOku(IYI)).length === 0);
  const boz = (a, b) => kunyeDenetle(kunyeOku(IYI.replace(a, b))).map((x) => x.id);
  t("eksik alan", boz(/\*\*Kalıp.*\n/, "").includes("kunye-eksik"));
  t("yer tutucu", boz("sıradaki işi bitirmek", "[tek cümle]").includes("kunye-yer-tutucu"));
  t("tırnaklı yer tutucu", boz("Nakli Başlat", "[İşin adı]").includes("kunye-yer-tutucu"));
  t("durumda yer tutucu", boz("tarih sorulur", "[..]").includes("kunye-yer-tutucu"));
  t("rota yer tutucu değil", !boz("yerine yeni kart gelir", "/moves/[id] açılır").length);
  t("genel eylem", boz("Nakli Başlat", "Tamam").includes("kunye-genel-eylem"));
  t("sıra eylemi", boz("Nakli Başlat", "Devam").includes("kunye-sira-eylemi"));
  t("ara adımda sıra eylemi", boz('"Nakli Başlat"', '"Nakli Başlat" (ara adımda "Devam")').includes("kunye-sira-eylemi"));
  t("iki eylem", boz('"Nakli Başlat"', '"Nakli Başlat" ve "Geç"').includes("kunye-iki-eylem"));
  t("bilinmeyen kalıp", boz("Sıradaki Adım + Görev Listesi", "Bento").includes("kunye-kalip"));
  t("eksik durum", boz(/ · bitti.*/, "").includes("kunye-durum"));
  t("iki iş", boz("sıradaki işi bitirmek", "işi bitirmek ve rapor almak").includes("kunye-iki-is"));
  t("uydurma bileşen adı", boz("approval-card", "approval-kart").includes("kunye-bilesen-ad"));
  t("iki addan biri yanlış", boz("`approval-card`", "`approval-card` + `yok-boyle-bir-sey`").includes("kunye-bilesen-ad"));
  t("olmayan proje yolu", boz("`approval-card`", "`components/ui/none.tsx`").includes("kunye-bilesen-ad"));
  t("YOK gerekçesiz", boz(/YOK → yeni.*\| dolu \|/, "YOK → yeni |  | dolu |").includes("kunye-bilesen-yok"));
  t("tablo yok", boz(/\*\*Bileşenler\*\*[\s\S]*/, "").join() === "kunye-esleme-yok");
  t("tabloda yer tutucu", boz("`approval-card`", "[katalog adı]").includes("kunye-yer-tutucu"));
  t("bileşen ve örnek ekran adları okunur", ["approval-card", "hero-calm"].every((x) => katalogAdlari().has(x)) && !katalogAdlari().has("registry"));
  const S = "docs/SCREENS.md";
  t("küçük düzeltme künye istemez", !needsBrief({ files: ["components/ui/Button.tsx", "app/page.tsx"], added: [] }, S));
  t("yeni sayfa künye ister", needsBrief({ files: ["app/(app)/reports/page.tsx"], added: ["app/(app)/reports/page.tsx"] }, S));
  t("değişen künye denetlenir", needsBrief({ files: [S], added: [] }, S));
  const two = `${IYI}\n### Eski (/old)\n**Kim**: [..]\n`;
  const names = (lines, added) => briefsOfChange(kunyeOku(two), lines, added).picked.map((e) => e.ad);
  const first = kunyeOku(two)[0];
  t("yalnız satırı değişen künye", names([first.satir + 1], []).join() === first.ad);
  t("yeni sayfanın künyesi adresinden bulunur", names([], ["app/(app)/old/page.tsx"]).join() === "Eski (/old)");
  t("künyesiz yeni sayfa", briefsOfChange(kunyeOku(two), [], ["src/app/reports/page.tsx"]).missing.join() === "/reports");
  t("diff satırları", touchedLines("@@ -3,0 +4,2 @@ x\n+a\n+b\n@@ -9 +11 @@\n@@ -20,2 +21,0 @@").join() === "4,5,11");
  const ref = new URL("../reference/patterns.md", import.meta.url);
  const adlar = [...readFileSync(ref, "utf8").matchAll(/^## \d+\. (.+)$/gm)].map((m) => m[1].trim());
  t("patterns.md ile aynı", JSON.stringify(adlar) === JSON.stringify(KALIPLAR));
  kotu.forEach((k) => console.log(`✗ ${k}`));
  console.log(`${ok}/${ok + kotu.length} geçti`);
  process.exit(kotu.length ? 1 : 0);
}

function main() {
  const a = process.argv.slice(2);
  if (a.includes("--self-test")) return selfTest();
  const yollar = [];
  let kunye = null, ekran = null;
  const bayrak = new Set();
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "--kunye") kunye = a[++i];
    else if (a[i] === "--ekran") ekran = a[++i];
    else if (["--yalniz-kunye", "--json", "--check", "--changed"].includes(a[i])) bayrak.add(a[i]);
    else if (a[i].startsWith("--")) { console.error(`Bilinmeyen bayrak: ${a[i]}`); process.exit(2); }
    else yollar.push(a[i]);
  }
  const eksikYol = [...yollar, ...(kunye ? [kunye] : [])].filter((p) => !existsSync(p));
  if (eksikYol.length) { console.error(`Yol yok: ${eksikYol.join(", ")}`); process.exit(2); }
  const kdosya = kunye ?? "docs/SCREENS.md";
  // Kendi projesinin kökünde koşuyorsa ya da ekran adıyla sorulduysa künye şarttır; tek dosya ya da snippet taramasında değil.
  const degisen = bayrak.has("--changed") ? changedFiles() : null;
  const kunyeBak = !degisen || needsBrief(degisen, kdosya);
  const kunyeSart = Boolean(ekran) || !yollar.length && ["app", "src/app"].some((p) => existsSync(p));
  const b = [];
  let ekranlar = [];
  if (!kunyeBak) {
    // An old screen without a brief is not this change's debt.
  } else if (existsSync(kdosya)) {
    const all = kunyeOku(readFileSync(kdosya, "utf8"));
    ekranlar = all.filter((e) => !ekran || low(e.ad).includes(low(ekran)));
    // A brief file that is itself new is checked whole; in an old one only this change's screens are.
    if (degisen && !ekran && !degisen.added.includes(kdosya)) {
      const diff = execFileSync("git", ["diff", "-U0", "HEAD", "--", kdosya], { encoding: "utf8", maxBuffer: 64e6 });
      const { picked, missing } = briefsOfChange(all, touchedLines(diff), degisen.added);
      ekranlar = picked;
      for (const route of missing) b.push({ sev: "✗", id: "kunye-yok", dosya: kdosya, satir: 0, msg: `Yeni sayfanın künyesi yok: ${route}. Başlığı "### Ad (${route})" olan künyeyi "## Ekran Detayları" altına yaz (designer-eye § 1).` });
    }
    if (ekran && !ekranlar.length) { console.error(`Künye bulunamadı: "${ekran}" (${kdosya})`); process.exit(bayrak.has("--check") ? 1 : 2); }
    b.push(...kunyeDenetle(ekranlar, kdosya));
    if (!all.length) b.push({ sev: "✗", id: "kunye-okunmadi", dosya: kdosya, satir: 1, msg: 'Dosya var ama künye okunamadı; ekranlar "## Ekran Detayları" altında "### Ad (/adres)" başlığıyla durur.' });
  } else b.push({ sev: kunyeSart ? "✗" : "?", id: "kunye-yok", dosya: kdosya, satir: 0, msg: "Ekran künyesi yok; ekranı kurmadan önce yaz (designer-eye § 1)." });
  let n = 0;
  if (!bayrak.has("--yalniz-kunye")) {
    const kok = yollar.length ? yollar : ["app", "components", "src"].filter(existsSync);
    let hepsi = "";
    const secilen = degisen && new Set(degisen.files.map((f) => path.normalize(f)));
    for (const r of kok.length ? kok : ["."]) for (const f of dosyalar(r)) if (!secilen || secilen.has(path.normalize(f))) { const s = readFileSync(f, "utf8"); n++; hepsi += s; b.push(...kodDenetle(s, f)); }
    for (const e of degisen ? [] : ekranlar) if (n && e.etiket && !hepsi.includes(e.etiket)) b.push({ sev: "?", id: "kunye-kod", dosya: kdosya, satir: e.satir, ekran: e.ad, msg: `"${e.etiket}" kodda yok; ekran kurulmadı mı, yoksa karar değişti mi? Değiştiyse künyeyi güncelle.` });
  }
  const kesin = b.filter((x) => x.sev === "✗").length;
  if (bayrak.has("--json")) console.log(JSON.stringify({ ekran: ekranlar.length, dosya: n, kesin, bulgular: b }, null, 2));
  else {
    for (const x of b) console.log(`${x.sev} ${x.dosya}:${x.satir}  ${x.id}${x.ekran ? ` (${x.ekran})` : ""}\n    ${x.msg}`);
    console.log(`\n${ekranlar.length} künye, ${n} dosya: ${kesin} kesin, ${b.length - kesin} bağlama bakılacak bulgu`);
  }
  process.exit(bayrak.has("--check") && kesin ? 1 : 0);
}
// Compare real paths: the URL form escapes spaces and ~/dev-starter is a symlink; either one silently skipped main().
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) main();
