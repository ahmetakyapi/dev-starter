#!/usr/bin/env node
/**
 * Ekran denetimi: künye (koddan önce verilen karar) ile kodun kalıplara uyumu.
 * Skill: machine/skills/designer-eye/SKILL.md § 1 ve § 4.
 *
 * Kullanım:
 *   node screen-check.mjs [yol...]          varsayılan: app components (yoksa .)
 *   --kunye <dosya>                          varsayılan: docs/SCREENS.md (varsa)
 *   --ekran <ad ya da /adres>                yalnız bu ekranın künyesi
 *   --yalniz-kunye | --json | --check | --self-test
 *
 * ✗ kesin (--check düşürür), ? bağlama bak. Kasıtlı satır: `ekran-ok: <neden>`.
 * Bağımlılık yok, ağ yok, dosya yazmaz.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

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

export function kunyeOku(md) {
  const out = [];
  let cur = null;
  let fence = false;
  let icinde = false;
  md.split("\n").forEach((line, i) => {
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence) return;
    const h2 = line.match(/^##\s+(.+)/);
    if (h2) { icinde = /ekran detay/i.test(h2[1].toLocaleLowerCase("tr")); cur = null; return; }
    if (!icinde) return;
    const h3 = line.match(/^###\s+(.+)/);
    if (h3) { cur = { ad: h3[1].trim(), satir: i + 1, alan: {} }; out.push(cur); return; }
    const f = cur && line.match(/^\s*(?:-\s+)?\*\*([^*:]+):?\*\*:?\s*(.*)$/);
    if (f) cur.son = f[1].trim(), cur.alan[cur.son] = f[2].trim();
    else if (cur?.son && /^\s*-\s+/.test(line)) cur.alan[cur.son] = `${cur.alan[cur.son]} ${line.trim()}`.trim();
  });
  return out;
}

export function kunyeDenetle(ekranlar, dosya = "docs/SCREENS.md") {
  const b = [];
  for (const e of ekranlar) {
    const ekle = (sev, id, msg) => b.push({ sev, id, dosya, satir: e.satir, ekran: e.ad, msg });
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
`;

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
    else if (["--yalniz-kunye", "--json", "--check"].includes(a[i])) bayrak.add(a[i]);
    else if (a[i].startsWith("--")) { console.error(`Bilinmeyen bayrak: ${a[i]}`); process.exit(2); }
    else yollar.push(a[i]);
  }
  const eksikYol = [...yollar, ...(kunye ? [kunye] : [])].filter((p) => !existsSync(p));
  if (eksikYol.length) { console.error(`Yol yok: ${eksikYol.join(", ")}`); process.exit(2); }
  const kdosya = kunye ?? "docs/SCREENS.md";
  // Kendi projesinin kökünde koşuyorsa künye şarttır; tek dosya ya da snippet taramasında değil.
  const kunyeSart = !yollar.length && ["app", "src/app"].some((p) => existsSync(p));
  const b = [];
  let ekranlar = [];
  if (existsSync(kdosya)) {
    ekranlar = kunyeOku(readFileSync(kdosya, "utf8")).filter((e) => !ekran || low(e.ad).includes(low(ekran)));
    if (ekran && !ekranlar.length) { console.error(`Künye bulunamadı: "${ekran}" (${kdosya})`); process.exit(bayrak.has("--check") ? 1 : 2); }
    b.push(...kunyeDenetle(ekranlar, kdosya));
    if (!ekranlar.length) b.push({ sev: "✗", id: "kunye-okunmadi", dosya: kdosya, satir: 1, msg: 'Dosya var ama künye okunamadı; ekranlar "## Ekran Detayları" altında "### Ad (/adres)" başlığıyla durur.' });
  } else b.push({ sev: kunyeSart ? "✗" : "?", id: "kunye-yok", dosya: kdosya, satir: 0, msg: "Ekran künyesi yok; ekranı kurmadan önce yaz (designer-eye § 1)." });
  let n = 0;
  if (!bayrak.has("--yalniz-kunye")) {
    const kok = yollar.length ? yollar : ["app", "components", "src"].filter(existsSync);
    let hepsi = "";
    for (const r of kok.length ? kok : ["."]) for (const f of dosyalar(r)) { const s = readFileSync(f, "utf8"); n++; hepsi += s; b.push(...kodDenetle(s, f)); }
    for (const e of ekranlar) if (n && e.etiket && !hepsi.includes(e.etiket)) b.push({ sev: "?", id: "kunye-kod", dosya: kdosya, satir: e.satir, ekran: e.ad, msg: `"${e.etiket}" kodda yok; ekran kurulmadı mı, yoksa karar değişti mi? Değiştiyse künyeyi güncelle.` });
  }
  const kesin = b.filter((x) => x.sev === "✗").length;
  if (bayrak.has("--json")) console.log(JSON.stringify({ ekran: ekranlar.length, dosya: n, kesin, bulgular: b }, null, 2));
  else {
    for (const x of b) console.log(`${x.sev} ${x.dosya}:${x.satir}  ${x.id}${x.ekran ? ` (${x.ekran})` : ""}\n    ${x.msg}`);
    console.log(`\n${ekranlar.length} künye, ${n} dosya: ${kesin} kesin, ${b.length - kesin} bağlama bakılacak bulgu`);
  }
  process.exit(bayrak.has("--check") && kesin ? 1 : 0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
