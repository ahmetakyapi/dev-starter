---
paths:
  - "scripts/**"
  - "machine/bootstrap.sh"
  - "package.json"
  - ".github/**"
  - "tests/**"
---

# Ekosistem Denetim Komutları

> Komutların kısa listesi kök `CLAUDE.md`de.

## CI Paritesi (main'e göndermeden önce)

```bash
npm run ci:local              # Quality Checks + Ecosystem Health + Storybook tip/adres
npm run ci:local -- --build   # + Storybook derlemesi
npm run ci:local -- --tests   # + hikaye testleri (play + a11y, gerçek Chromium, ~3 dk)
# Storybook'un Playwright sürümüne uyan tarayıcı yoksa: SB_CHROMIUM=<kurulu chromium yolu>
# (ci-local /opt/pw-browsers/chromium'u kendisi bulur; mistakes.md #124)
```

`scripts/ci-local.sh`, `.github/workflows/ci.yml`deki yerelde koşabilen
adımları AYNI komut ve sırayla çalıştırır; kırılan adımın kaydını basar.
Ağ isteyen `verify:agentic` ve `verify:anatomy` dışarıda; şablon bileşenine
(`templates/*/components`, `lib/`) dokunan değişiklikte `npm run verify:anatomy`
main'den önce ayrıca koşulur: şablonu Next ile gerçekten derleyen tek adım odur,
Storybook sunucu bileşeni hatasını göremez (`mistakes.md #139`). CI'a adım eklenince
buraya da eklenir. Gerekçe: `mistakes.md #123` (seçilmiş kontroller geçti,
CI'da slop taraması ve health-check kırıldı).

## Hikaye Testleri (play + a11y)

`cd storybook && npm run test:stories`: bütün hikayelerin `play` fonksiyonları ve axe
denetimi gerçek Chromium'da (`@storybook/addon-vitest`). CI'da **Storybook Tests** işi
(build'den bağımsız, paralel). Dışlananlar, kapalı kurallar ve a11y TODO listesi:
`storybook/A11Y-STATUS.md`. Hikaye `useArgs` kullanıyorsa Vitest'te `useLocalArgs`
(`stories/_lib/`) gerekir. Yeni hikaye `play` yazarken: hareket azaltma açık koşar.
Bileşen durumunu hem görünür yazıda hem `sr-only` `role="status"` bölgesinde taşıyorsa
`play` `getByText` değil `getByRole("status")` ile sorar: `getByText` iki eşleşme bulup
kırılır (2026-12-15, `generation-frame` "Hata" hikayesi).
Ölçü tam eşitlikle sınanmaz (`toBeCloseTo`; tarayıcı 1/64 px yuvarlar), sonradan gelen içerik
`waitFor` ile beklenir (2026-12-29, bir haftada üç rastgele kırık).

`ci:local` önce `node_modules` ve `storybook/node_modules`u arar; yoksa `npm ci` ipucuyla
tek satırda durur (bulut kabında on adımın ayrı ayrı "kırık" görünmesi yerine).

## Etki ve Nabız

```bash
npm run impact -- popover [--changed] [--projects <klasör...>]   # bileşen, dosya ya da --token
npm run pulse -- <proje klasörü...> [--json]                     # kütüphane projelerde nasıl yaşıyor
```

`impact` değişiklikten **önce** koşar: hangi bileşen, örnek, şablon ve paket etkilenir, hangi
hikaye testi yeter, `verify:anatomy` gerekir mi. Bağı `import` satırlarından okur; yalnız sınıf adıyla
ya da çalışma anında kurulan bağı görmez. `pulse` her kopyayı git geçmişindeki sürümlerle
karşılaştırır: güncel, eski (değiştirilmemiş, güvenle yenilenir), değiştirilmiş, elle yazılmış,
kullanılmayan. İkisi de yalnız okur. `pulse` yalnız Ahmet'in kendi projelerinde koşar, çıktısı bu
depoya yazılmaz: depo herkese açık. Öz-sınamaları health-check'te.

## Kopyalanan Kod Derleniyor mu

```bash
npm run verify:usages                       # baş yorumdaki kullanım örnekleri (ad verilirse yalnız onlar)
cd storybook && npm run check:copies        # derlenmiş katalogda "Kodu Kopyala"nın verdiği metin
node scripts/verify-install.mjs <id|bileşen...> [--shots]   # örneği ya da bileşeni gerçek projeye kurar ve derler (ağ, opt-in)
```

Örnek kodu `cd storybook && npm run story:code` ile üretilir (`dev` ve `build` kendisi koşar): hikayeyi
kendi başına çalışan koda çevirir ve tip denetiminden geçirir. Bir örnek kendi kodunu vermiyorsa
`--why` nedenini, `--print=<hikaye kimliği>` çıktısını basar.

İlk ikisi CI'da. Yeni bileşenin baş yorumundaki örnek tek başına derlenmelidir: eksik prop
ya da tanımsız veri adı kırar (`mistakes.md #143`).

## Ecosystem Health Check

```bash
bash scripts/health-check.sh   # veya: npm run health
```

15 kategori, 130+ kontrol: agent dosyaları, kurallar, fazlar, hook'lar (davranış
testiyle), snippet'ler, şablonlar (hook kaydı dahil), knowledge base, paket
tutarlılığı, token ihlalleri, CI/CD, temel dosyalar, tasarım denetimi (degrade,
palet dışı renk), tech stack uyumu (Tailwind v4, ESLint flat, Next 16 proxy,
motion), orkestrasyon bütünlüğü (wrapper ↔ rol ↔ protokol, komut ↔ tablo;
10 Kasım 2026'dan beri ajan katmanı sözleşmesi: wrapper alanları ve
salt-okur rollerin araçları, komut frontmatter'ı, `~/dev-starter/...`
yollarının çözülmesi, skill'ler, commit tiplerinin üç yerde eşitliği, ayar
dosyalarındaki `ask`/`allow`, git pre-commit köprüsü)
ve bilgi tabanı bütünlüğü (mistakes numaraları, indeks kapsamı, satır tavanları;
8 Kasım 2026'dan beri bağlam dosyaları: CLAUDE.md tavanları, `paths:`
frontmatter'ı, bootstrap'ın kural/izin adımları, `.env` Read yasağı, commit
hook'larının `if` filtresi).

Agentic snippet ve şablonların **derlenip test edildiğini** kanıtlamak ayrı
bir komuttur (ağ + `npm install` gerektirir, bu yüzden opt-in):

```bash
npm run verify:agentic
```

Geçici bir dizinde pin'li bağımlılıkları kurar, `tsc --noEmit` + `vitest run`
çalıştırır ve `@ag-ui/client` pin'inin CopilotKit'le aynı olduğunu doğrular
(`mistakes.md #71`). CopilotKit yükseltmesinden sonra **önce bunu çalıştır**.

Açıklayıcı figür kiti (anatomy) için aynısı:

```bash
node scripts/add-figure-kit.mjs <proje> [--example]   # kiti projeye kur
npm run verify:anatomy                                # iki şablonda build/tip/lint/test
```

anatomy `machine/bootstrap.sh` → `ANATOMY_REF` commit'ine sabitli. Yükseltme:
SHA'yı değiştir, **önce** `verify:anatomy`, sonra commit (`mistakes.md #98`).

Film stüdyosu **cinecode** (sarpstar/cinecode, MIT) aynı yoldan,
`machine/bootstrap.sh` → `CINECODE_REF` commit'ine sabitli. MP4 teslim edilen
kısa film, reklam ve müzik videosu onunla; sayfa içi film `motion-film`le
(iş bölümü `machine/skills/motion-film/SKILL.md` § 1b). Yükseltme: SHA'yı
değiştir, aradaki commit'lerde `scripts/hook.cjs`/`guard.py` farkını oku, commit.

## AI Slop Taraması

```bash
bash scripts/slop-scan.sh app components   # veya: npm run slop -- <yol>
```

Tek taraflı vurgu şeridi, ölü bağlantı, `transition-all`, `font-black`, yer
tutucu ve dolgu metni, gökkuşağı degrade, emoji, `scale(0)` gibi kalıpları
bulur; YÜKSEK bulguda exit 1. Kurallar `rules/design-tokens.md` → AI-Slop
Yasakları; neyi neden almadığımız `knowledge/decisions.md` → "AI Slop Taraması".

## Ekran ve Ad Taraması

```bash
node machine/skills/designer-eye/scripts/screen-check.mjs <yol> --check   # künye + kod: tek birincil eylem, çıkışlı hata, işin adını taşıyan buton
npm run scan:names                                                        # dosya, klasör ve rota adı İngilizce mi (istisna: .names-allow)
```

İkisinin öz-sınaması health-check içinde koşar; canlı projede `scan-names.mjs . --changed`
yalnız yeni dosyalara bakar. `ekran-ok` yorumu tek bulguyu gerekçesiyle susturur.

## Yazım Taraması (Title Case)

```bash
npm run scan:casing -- app components [--only buton,baslik] [--fix-suggest] [--json] [--check]
```

`scripts/scan-casing.mjs`: buton, başlık, sekme, menü ve tablo başlığı metnini
rolüne göre bulur, Title Case dışını `✗`, rozet ve prop varsayılanı `label`ı
`?` verir; dosyada bir rolün metinleri %75'in altında tutarlıysa "karar yok,
sor". Küçük sözcükler `snippets/tr-text.ts`ten okunur; `aria-label`,
`placeholder`, gövde ve `font-mono` taranmaz. Susturma: `yazim-ok: <neden>`.
`--fix-suggest` önerilen yazımı basar, dosyaya yazmaz. Öz-sınaması
health-check'te; kural `machine/CLAUDE.md` → Metin Yazımı.

Kaynak taraması prop'tan, veri dosyasından ve durumdan gelen metni görmez. Katalogda ekranın
kendisi okunur (Storybook açıkken):

```bash
cd storybook && npm run check:casing -- http://localhost:6006 [--all] [--only ekran-id] [--soft]
```

Varsayılan: bütün örnekler ve durumları. Yargı ortak: `scripts/lib/title-case.mjs`.

## Canlı Proje Denetimi

```bash
bash scripts/audit-project.sh ~/Desktop/Projects/<proje>
```

Canlı projelerin durumu: `knowledge/live-projects-audit.md`.

## Sayı Değişince

Rehber, bileşen, agent, komut ya da mistakes kaydı eklenince/silinince:
`npm run readme:assets` — README istatistik görselleri bu sayıları basar;
unutulursa CI `verify:readme`de kırılır (health-check de yakalar).

## Hizalama Denetimi

`cd storybook && npm run check:align [-- --widths 1440,390 --url <storybook>]`:
Pusula sayfalarında alt alta tekrar eden satırlardaki rozet/çip/hapların
aynı sütunda olduğunu ölçer (`rules/design-tokens.md` → Hizalama Kuralı).
Çalışan Storybook ve Playwright ister (ağ değil, tarayıcı); sayfa
çizilmezse HATA verir, sessizce geçmez. Görsel değişiklikten sonra koşulur.


## Telefon Taraması (Storybook)

`cd storybook && npm run scan:touch [-- --url <storybook>] [--width 390] [--strict]`: belge
sayfalarındaki her hikayeyi telefon genişliğinde açar; yatay taşma (taşan öğe), hata veren
hikaye ve WCAG 2.5.8 dokunma hedefi (24 px; görünmez `::before/::after` büyütmesi sayılır,
cümle içi bağlantı muaf, aralık istisnası, modal açıksa yalnız içi). Aynı ölçü "Mobil"
görünümün "Telefonda Ölçülen" kartında. Bileşen ya da örnek değişince koşulur; 0 bulgu
beklenir (2026-12-18). Bulut kabında `SB_CHROMIUM=/opt/pw-browsers/chromium`.

## Sıkışan Yerleşim Taraması (Storybook)

`cd storybook && npm run check:tight [-- --url <storybook>] [--widths 320,1024] [--only <regex>] [--all]`:
örnek ekranları 320, 834, 1024 ve 1280'de açar; 90 px'ten dar kutuda kesilen metni, dört satıra inen
başlığı, ikiye bölünen butonu, üst üste binen denetimleri ve yatay kaymayı listeler. Ekran örneği
değişince koşulur, bulgu gözle doğrulanır. Çare çoğu zaman `@container` (`guides/05` § 3).

`npm run check:stage` (derlenmiş katalog, CI'da): örnek sahnesi 30 saniyeden uzun açık kalınca ve
"sonraki"ye geçince önizlemenin yerinde durduğunu saati ileri alarak denetler.

## Cevapsız Denetim ve Zemin Uyumu (Storybook)

`cd storybook && npm run check:dead -- [url] [--only <id öneki,...>] [--shard 1/4]`: her hikayede
görünen her düğmeye, sekmeye ve bağlantıya basar; metin, durum, adres, odak ya da kaydırma
değişmezse listeler. Bulgu sorudur, hüküm değil: tek başına duran buton örneğinin işi yoktur.
Bütün katalog uzun sürer; dört parça yan yana koşulur, ekran değişince yalnız `--only`.

`npm run check:ground -- [url] [--only <ad>]`: hero'ları dört genişlik ve tema görünümünde çizer, yazının
altındaki gerçek pikseli okuyup kontrastı, dolgunun zeminden ayrışmasını ve iki doygun rengin
çatışmasını ölçer. Hero, palet ya da sahne resmi değişince koşulur.

## Duyarlılık Taraması

```bash
npm run scan:responsive -- --url http://localhost:3000 [--paths /,/en] [--widths 320,390,768,1440] [--themes light,dark] [--shots .tmp-review/scan] [--json] [--strict]
```

`scripts/responsive-scan.mjs`: çalışan siteyi verilen genişliklerde açar, sayfayı baştan sona
kaydırır ve DOM'u ölçer (yatay kaydırma, ekran dışı öğe, kesik metin, kırılan kısa etiket, küçük
yazı, küçük dokunma hedefi, ikiden çok dolgulu buton rengi, `GRI-TON`: renkli dolgusu
zemininden gri tonda 2:1'in altında ayrılan buton; `DELIK`: çok sütunlu ızgarada son satırda
tek kalan dar kart; `BOY-FARKI`: aynı satırda alt çizgisi 8 px'ten çok farklı iki kart ya da kart sütunu). `--grayscale` (`--shots` ile) her
görüntünün gri tonlu eşini `-gri.png` olarak kaydeder (`guides/00` § 5). Playwright ister, ağ istemez.
Görsel değişiklikten sonra yerelde, yayından sonra canlı adreste koşulur. Kör tur ve toplu tarama
canlı adreste KOŞULMAZ: katalogda bir sayfa 130-325 istek, ücretsiz planın aylık hakkı 1 milyon (26 Aralık 2026'da %75'i doldu). Bulgu gözle
doğrulanır; öge ekran görüntüsündeki sabit çubuk ve açılmamış bölüm hata değildir
(`mistakes.md` #131).
