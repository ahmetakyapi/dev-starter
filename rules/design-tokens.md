# Design Token Enforcement

**Kural**: Hiçbir bileşende hardcoded görsel değer kullanılmaz. Tüm renkler, tipografi, spacing ve efektler semantic token'lar üzerinden gelmelidir.

> **Yeni tech stack (2026-10-03):** Tailwind v4, config dosyası yok. Token'lar iki
> katman: ham rol değişkenleri `:root[data-theme]` içinde, köprü `@theme inline`.
> Rol adları: `bg-page`, `bg-surface`, `text-strong`, `text-body`, `text-muted`,
> `border-line`, `bg-primary`, `text-on-primary`, `bg-primary-wash`, `text-primary-ink`.
> **`dark:` varyantı kullanılmaz** (tema token'la döner). Tam sözleşme:
> `~/dev-starter/guides/02-design-tokens.md`; kimlik ve palet: `guides/00-brand-identity.md`.

> Bu kural Gate Agent tarafından her teslimatta otomatik olarak kontrol edilir.
> İhlaller severity'ye göre raporlanır; Gate kod yazmaz, düzeltme uygulayıcının işidir.

---

## Grep Kontrol Desenleri

Gate Agent bu pattern'leri arar. Eşleşme = ihlal.

### CRITICAL — Teslimden Önce Düzelir

| Pattern | Açıklama | Doğru Kullanım |
|---------|----------|----------------|
| `#[0-9a-fA-F]{3,8}` | Hardcoded hex renk | CSS variable: `var(--color-primary)` veya Tailwind token |
| `rgb\(` / `rgba\(` / `hsl\(` / `hsla\(` | Hardcoded renk fonksiyonu | Semantic token kullan (istisna: alfa kanallı gölge katmanları — aşağı bak) |
| `[0-9]+px` (inline style) | Hardcoded pixel değeri | Tailwind spacing veya CSS variable |
| `font-size:\s*[0-9]` | Hardcoded font-size | Tailwind typography scale |
| `font-weight:\s*[0-9]` | Hardcoded font-weight | Tailwind font-weight token |

### HIGH — Teslimden Önce Düzelir

| Pattern | Açıklama | Doğru Kullanım |
|---------|----------|----------------|
| `bg-white` / `bg-black` | Light/dark uyumsuz renk | `bg-page` / `bg-surface` / `bg-surface-raised` |
| `text-white` / `text-black` | Light/dark uyumsuz metin | `text-strong` / `text-on-primary` |
| `text-gray-*` / `bg-gray-*` / `slate-*` | Raw Tailwind gray scale | `text-body` / `text-muted` / `bg-surface-sunken` |
| `border-gray-*` | Raw border rengi | `border-line` / `border-line-strong` |
| `dark:` varyantı | Tema token'la dönmeli; üçüncü temada her satır yeniden yazılır | Rol token'ı |
| `text-transform: capitalize` / `.toUpperCase()` başlıkta | Türkçe `i → I` üretir | Elle Title Case, `toLocaleUpperCase("tr-TR")` |

### MEDIUM — Uyar

| Pattern | Açıklama | Doğru Kullanım |
|---------|----------|----------------|
| `<input` / `<button` / `<select` / `<textarea` | Raw HTML element | UI kit bileşeni kullan (`Button`, `Input` vb.) |
| `<svg` (inline) | Inline SVG | Icon component veya sprite |
| `shadow-none` (card üzerinde) | Card'da elevation eksik | Design system elevation token |
| `z-[` arbitrary z-index | Magic z-index | Z-index scale token |
| `w-[` / `h-[` (sık kullanım) | Arbitrary boyut | Tailwind scale veya design token |

---

## Degrade Kuralları

> **2026-10-03 — yeni projeler için kimlik kuralı:** degrade yalnızca üç yerde
> (kısa display başlık, birincil eylem, marka karosu) ve tek renk ailesi
> içinde (`guides/00-brand-identity.md`). Aşağıdaki iki kural her projede
> geçerli; "üç yer" sınırı yeni projelerin ve `signature`/`verdant`/`ember`/`iris`
> paletine geçen projelerin kimlik kuralıdır, eski projelerde zorlanmaz.

> **2026-11-30 — Ufuk degradeleri:** geniş zemin için sekiz sabit gökyüzü
> tonu `bg-horizon-*` (Tema → Ufuk Degradeleri). Kimlik degradesi değil,
> "üç yer" sayımına girmez; metin yalnız üst şeritte ve `text-horizon-light`
> / `text-horizon-dark` ile. Elle atmosfer degradesi yazma, bu token'ları kullan.
> Aynı gün: yirmi degrade paleti `bg-gradient-*` (ruh haline göre,
> `knowledge/gradient-palettes.md`) aynı statüde: zemin, kimlik değil.
>
> **2026-12-10 — Işıltı degradeleri:** beş dört renkli yumuşak ağ
> `bg-sheen-*` (köşeden ışık + kıvrım çizgisi). Aynı statü: zemin, kimlik
> değil. Başlık sol altta, künye sol üstte; tam sayfa zemin olmaz (kıvrım
> çizgisi büyüyünce bulanık halkaya döner), kart, afiş ve panel boyunda kalır.

**Degrade yasak değildir.** Marka ifadesinin meşru bir aracıdır — başlıkta da,
butonda da, metinde de kullanılabilir. Yasaklanan tek şey yoktur; **disiplinsizlik**
vardır. İki kural bağlayıcıdır, gerisi tasarım kararıdır.

> Bu bölüm 2026-08-16'da yeniden yazıldı. Önceki hali degrade metni tamamen
> yasaklıyor ve degradeyi üç yere sınırlıyordu. Uygulamada bu fazla katı çıktı:
> `acilis-zili`, `onepiece-hub` ve `ahmetakyapi.com` üçü de degradeyi kasıtlı ve
> doğru kullanıyordu. Yasak, çözdüğünden çok soruna yol açıyordu.

### Kural 1 — Degrade token'dan gelir, elle yazılmaz

Aynı degradeyi iki dosyada elle yazmak, iki farklı degrade demektir. Bu teorik
bir risk değil, iki kez ölçüldü:

| Proje | Bulgu |
|-------|-------|
| dev-starter | "Marka degradesi" sanılan **5 farklı varyant**, hiçbiri aynı değil |
| onepiece-hub | Kategori rengi **109 yerde** ham Tailwind sınıfı, palette tanımsız |

Tekrar eden her degrade bir token olmalı: `--brand-gradient` → `bg-brand`,
`--display-gradient`, `--mark-gradient` gibi (`bg-signature` 3.0.0'da `bg-brand`in eski adı). Tek seferlik dekoratif bir geçiş
token gerektirmez.

```bash
# Token dışı, elle yazılmış degrade taraması
grep -rnE 'from-[a-z]+-[0-9]+ +(via-[a-z]+-[0-9]+ +)?to-[a-z]+-[0-9]+' \
  --include="*.tsx" .
```

### Kural 2 — Degrade metin solid fallback taşır

`background-clip: text` + `-webkit-text-fill-color: transparent` koşulsuz
yazıldığında, kırpma desteklenmeyen yerde harfin dolgusu şeffaf kalır ama arkasına
degrade basılmaz — **metin tamamen görünmez olur.** Bu bir zevk meselesi değil,
hatadır. Üç projede birden bulundu (`ahmetakyapi.com`, `onepiece-hub`, ve
`acilis-zili` bunu zaten doğru yapıyordu).

```css
/* ✅ Önce solid renk, kırpma @supports içinde */
.display-ink { color: var(--text-strong); }

@supports (background-clip: text) or (-webkit-background-clip: text) {
  .display-ink {
    background-image: var(--display-gradient);
    background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-bottom: 0.06em;   /* g, y, ş kırpılmasın */
  }
}
```

Uzun cümleyi degrade span'e koyma — satır kırılması öngörülemez olur
(`mistakes.md` #23). Kısa vurgu kelimesi ve display metni sorunsuz.

### Kapsam dışı

- **Kart zeminleri** — `.glass` / `.surface` içindeki `linear-gradient(180deg, …)`
  bir *cam derinliği*dir, renk geçişi değil
- **Hairline ayırıcılar** — `from-transparent via-X to-transparent` bir çizgi
  fade'idir
- **Mask** — `maskImage: linear-gradient(...)` renk taşımaz

### Palet tutarlılığı

Her proje tek bir palet ailesi taşır (`signature` lacivert → mavi varsayılan;
`verdant`, `ember`, `iris`; ya da projenin kendi tema dosyası). Ailenin dışında
kalan renk ya palete eklenmeli ya da sızıntıdır. (2026-10-03 öncesinde marka
paleti "indigo · blue · cyan · emerald · sky" olarak tanımlıydı; o palet
ahmetakyapi.com'da yaşıyor.)

Ayrımı yapmanın yolu sayıya bakmak değil, **token tanımına** bakmaktır. `onepiece-hub`
80 mor kullanımıyla "bilinçli mor tema" sanılmıştı; paleti okumak yetti — mor tanımlı
değildi, sızıntıydı ve `fruit` olarak token'landı. `ahmetakyapi.com`'da ise violet
`Projeler` bölümünün kimliği ve `CodeHighlight`'ta syntax vurgusu; ikisi de kasıtlı.

```bash
grep -rnE '(bg|from|via|to|text|border)-(violet|purple|fuchsia)-[0-9]+' \
  --include="*.tsx" --include="*.css" .
```

---

## AI-Slop Yasakları

Bu kalıpların ölçülebilir olanları **`scripts/slop-scan.sh`** ile aranır
(Gate Pass 6, `/review-ui`, `audit-project.sh` § 11, CI). Ölçülemeyenler
(kart içinde kart, ikon karesi) elle ve `design-reviewer`ın ekran ölçümüyle.
impeccable detector'ı 3.0.0'da kaldırıldı.

```bash
bash ~/dev-starter/scripts/slop-scan.sh app components   # YÜKSEK bulgu varsa exit 1
```

Kasıtlı bir satır `slop-ok: <neden>` yorumuyla susturulur. Gerekçesiz
`slop-ok` Gate'te bulgudur.

Sabit renk denetimi (health-check § 9) için eşdeğeri: renk KULLANICI
VERİSİ olan dosya (renk seçici, onun vitrini) başında
`token-ok-file: <neden>` taşır, tek satır `token-ok`. Sistem rengi için asla.

| Kalıp | Neden | Doğrusu |
|-------|-------|---------|
| Fallback'siz degrade metin | Kırpma desteklenmezse metin görünmez olur | `@supports` + solid `color` |
| Elle yazılmış tekrarlı degrade | Aynı sanılan farklı degradeler birikir | Token'a taşı |
| `transition: width, height` | Her karede layout thrash | `transform: scale()` |
| Emoji ikon | Cross-platform tutarsız render | `lucide-react` |
| Kart içinde kart | Hiyerarşi kaybı | Tek seviye + ayırıcı |
| Her başlığın üstünde yuvarlak ikon karesi | Şablon hissi | Seçici kullan |
| Kartın tek kenarında renkli şerit (`rounded-xl border-l-4 border-primary`) | Yapay zeka çıktısının en tanınır izi | Kenarlık dört yanda ya da hiç; vurguyu ton farkı (`bg-primary-wash`) ya da künye taşır. Yuvarlaksız alıntı çizgisi tipografiktir, serbest |
| `transition-all` | `width`/`height` da animasyona girer, neyin hareket ettiği belirsizleşir | `transition-[transform,opacity]`, `transition-colors` |
| Başlığı ya da süs ikonunu birincil renge boyamak (`<h3 class="text-primary">`) | Tıklanabilir renk süse harcanınca asıl eylem seçilmez, ekran "ucuz" görünür | Başlık `text-strong`; vurgu gerekiyorsa `display-ink` ya da `text-primary-ink` (`guides/00` § 5) |
| Hazır marka kalıbı: zanaatkâr (krem, kiremit, serif ad, çizgi ikon), girişim (mor-mavi degrade, küçük harf yuvarlak ad, damla), monogram (dairede tek harf), lüks (siyah, altın, aralıklı ince büyük harf) | Üç özelliği örtüşen marka "yapay zekayla yapılmış" okunur, ürünü anlatmaz | Önce marka cümlesi; simge ondan, renk rakiplerin boş alanından (`guides/00` § 6) |
| `font-black` (900) | Slop başlığının imzası; tek ailede kontrastı ağırlık değil punto kurar | Üst sınır 800 ve sıkı tracking (Açılış Zili böyle kullanır); çoğu başlıkta `font-bold` yeter |
| Kahraman başlığının üstünde yanıp sönen noktalı rozet | Her yapay zeka açılış sayfasında aynı | En fazla bir kısa künye, noktasız (`hero.eyebrow`) |
| Ölü bağlantı (`href="#"`) | Hiçbir yere gitmez, klavyede başa zıplar | Gerçek adres, ya da `disabled` buton; menüde etkin sayfa `aria-current="page"` |
| Alt bilgide kabı dolduran dev kelime işareti ya da büyük veda cümlesi ("Yolun Açık Olsun") | Ad zaten yukarıda okunuyor; ekran boyu tekrar şablon kokusu verir (Kasım 2026, Ehliyet Kampı geri bildirimi) | Marka + kısa not, gruplanmış bağlantılar, telif ve imza satırı |
| `alert()` / `confirm()` | Tasarım dışı, mobilde kaba | Satır içi hata, `snippets/confirm.tsx`, `snippets/toast.tsx` |
| Gökkuşağı degrade (`from-purple via-pink to-orange`) | Kimlik kuralı 5'i bozar | Tek aile, token'dan |
| Lorem, "John Doe", "Acme", pazarlama dolgusu ("bir üst seviyeye", "seamless") | Ürün ne yaptığını söylemiyor | Gerçek taslak metin, `guides/05-components.md` § 7 |
| Nesneyi `scale(0)`'dan büyütmek | Nesne yoktan var olmaz, "patlar" | Nesne `0.82–0.9`dan gelir; yalnızca çizgi ve çubuk `scaleX(0)`dan çizilir |
| Kaydırmaya kısıtsız dinleyici | Her karede çalışır, mobilde kasar | `useScroll`, `useInView`; elle yazılırsa `{ passive: true }` + rAF |
| Bej / krem zemin + terrakota vurgu; ya da koyu zemin + neon mor/camgöbeği parıltı | Yapay zekanın "sıcak butik" ve "teknoloji" için ilk ulaştığı iki palet; her ikinci sitede aynı | Palet ürünün işinden seçilir (`/kickoff` → `pick-direction`); sıcak ton gerekiyorsa ember/verdant ailesi, koyu temada parıltı yerine ton farkı |

**Taramanın son sözü yoktur.** Brief kazanır: pinlenmiş estetik, doygun-kalıp
uyarısını yener. Bir bulgu kasıtlı bir tasarım kararıysa gerekçesini yaz ve
bırak — ama gerekçe "böyle daha güzel" değil, "şu sorunu şöyle çözüyor" olmalı.

---

## Aynı Görünüm Yasağı ve Yazı Kuralları

- **Aynı görünüm yasağı.** Her proje kendi tasarım yönünü taşır
  (`knowledge/design-directions.md`): palet, hero, kabuk, kart ve popup dili
  ürünün işine göre seçilir. Son beş projenin yönü yenisinde önerilmez
  (`knowledge/direction-log.md`); "hep böyle yaptık" gerekçe değildir.
- **Başlıkta virgül yok.** `h1`, `h2` ve hero başlığı virgülsüz, tek
  ifadedir; iki fikir gerekiyorsa iki tonlu başlık ya da başlık + açıklama.
  `slop-scan.sh`: `<h1>/<h2>` içinde virgül YÜKSEK, `title/headline/heading`
  alanında virgül UYARI.

### İlk Ekran ve Punto Disiplini (Aralık 2026)

- **İlk ekranda küçük metin yok.** Kahraman, menü, eylem ve kanıt satırı
  en az `text-base` (14 px); `text-small`/`text-micro` ilk ekranda yalnız
  yasal dipnotta. Künye ve rozet de `text-base`. Ölçümü `framed-hero`
  hikayesinin testi yapar (13 px altı öğe kalmaz).
- **İçerik biçimleri kahramansız açılır.** Blog yazısı, rehber, belge, sürüm
  notu, ürün ayrıntısı: başlık + künye (tarih, süre, yazar) + metin. Kahraman
  yalnız tanıtım sayfasının girişinde.
- **Gövdede en çok üç punto.** Bir bölümde başlık + gövde + künye; ayrım
  ağırlık (`font-medium`/`semibold`) ve renk (`text-strong`/`body`/`muted`)
  ile kurulur, her vurgu için yeni basamak açılmaz.
- **Masaüstü denetimi ilk ekranla bitmez.** 1280'de sayfa kaydırılır; ikinci
  ve üçüncü bölüm de görülür (`design-reviewer` tam sayfa çeker, `/review-ui`
  § 5). İlk ekran güzel, altı şablon olan sayfa en sık görülen kusur.
- **Alt bilgi bitmiş görünür.** Marka + tek cümle, gruplanmış sütunlar, telif
  ve emek satırı (`site-footer`); isteğe kapanış eylemi ya da zemine solan
  sahne. Dev veda kelimesi değil (yukarıdaki tablo).

## Hizalama Kuralı — Alt Alta Tekrar Eden Satırlar

Liste, tablo, kart yığını gibi **alt alta tekrar eden satırlarda aynı türden
öğe her satırda aynı sütunda durur**: rozet, durum hapı, çip, sayı, tarih,
eylem butonu. Göz sütunu bir kez bulur, satır satır yeniden aramaz.
(Kaynak: Pusula gecikme kartında "+4 / +2 / +1 Gün" rozetleri müşteri
adının ardından geldiği için her satırda başka yerdeydi; sahibi istedi,
2026-11-17.)

- **Değişken uzunluklu metnin ARDINA rozet koyma.** Rozet kendi sütununa
  (`grid grid-cols-[minmax(0,1fr)_auto]`) ya da sabit genişlikli bir kaba
  girer; ad kısalır (`truncate`), rozet yerinde kalır.
- **Yan yana iki etiket varsa önündekinin genişliği sabittir.** "Yüksek /
  Orta / Düşük" gibi değeri değişen ilk etiket `min-w-*` alır; arkasındaki
  (son tarih, durum) her satırda aynı hizadan başlar. Sağa yaslı grupta da
  aynısı: en sağdaki sabit genişlikte.
- **Sayılar sağa yaslı ve `tabular-nums`;** boş değer "—", satırı kaydırmaz.
- **İstisna, serbest etiket listesi:** aynı biçimde çipler art arda
  ("Satış, Numune, Teklif") metin gibi akar; yalnız ilk çip hizalıdır.
- **Denetim:** `cd storybook && npm run check:align` (çalışan Storybook'a
  karşı, Pusula sayfaları × 1440 / 1024 / 390 px; sol ve sağ kenar 3 px'ten
  fazla oynarsa hata). Görsel değişiklikten sonra koşulur.

## İstisnalar

Bu durumlarda ihlal sayılmaz:

- **Token tanımı yapılan yer** (`@theme {}` / `@theme inline {}`; eski projelerde `tailwind.config.ts`)
- **CSS variable tanımı** (`:root {}`, `[data-theme]`) — kaynak dosya
- **SVG dosyaları** (`.svg`) — asset dosyası
- **Test dosyaları** (`*.test.*`, `*.spec.*`) — test fixture
- **`globals.css`** — base layer tanımları
- **Storybook dosyaları** (`*.stories.*`) — demo/preview amaçlı
- **Alfa kanallı gölge ve kenarlık katmanları** — `box-shadow` içindeki
  `rgba(255,255,255,α)` / `rgba(0,0,0,α)` bir renk değil, **derinlik ifadesidir**.
  Bu dosyanın kendi "Multi-layer shadow stack" bölümü tam olarak bunu öneriyor;
  aynı değeri CRITICAL ihlal saymak kendi kendisiyle çelişirdi. Kural: tekrar
  ediyorsa `--shadow-*` token'ına çıkar, tek kullanımlıksa yerinde kalabilir.

---

## Düzeltme Yolu

Gate ihlali bulguya bu karşılıkla yazar, uygulayan (FE ya da ana oturum) düzeltir:

1. **Hex renk → Semantic token**: En yakın semantic token'ı eşleştir
2. **bg-white → bg-surface / bg-page**: Rol token'ı koy; `dark:` eşi ekleme
3. **Raw HTML → UI Component**: `<button` → `<Button`, `<input` → `<Input`
4. **Inline pixel → Tailwind class**: `style={{ padding: '16px' }}` → `className="p-4"`

Eşleşen token yoksa uydurma; bulguda bunu söyle, yeni token kararı ana oturumundur.

---

## Gelismis Teknikler

### Shadow-as-Border
Cok ince kenarliklari `border` yerine `box-shadow` ile yap. Avantaji: border box model'i etkilemez, birden fazla "border" katmani eklenebilir.

```css
/* Tek pixel kenarlik */
box-shadow: 0 0 0 1px rgba(255,255,255,0.06);

/* Kenarlik + glow birlikte */
box-shadow:
  0 0 0 1px rgba(255,255,255,0.06),
  0 8px 32px rgba(0,0,0,0.4);
```

### Multi-Layer Shadow Stack
> **2026-10-03:** Kimlik kuralı derinliği **ton farkıyla** kurar; gölge yalnızca
> gerçekten havada duran katmanda (`--shadow-overlay`: menü, diyalog) ve marka
> karosunda. Aşağıdaki çok katmanlı yığın o tek gölge için; kartlarda değil.

Gercekci derinlik icin birden fazla shadow katmani kullan. Tek shadow flat gorunur.

```css
/* Iyi — 3 katmanli elevation */
box-shadow:
  0 0 0 1px rgba(255,255,255,0.05),   /* ince kenarlik */
  0 2px 4px rgba(0,0,0,0.15),          /* yakin golge */
  0 12px 24px rgba(0,0,0,0.25);        /* uzak golge */

/* Kotu — tek katman */
box-shadow: 0 4px 16px rgba(0,0,0,0.3);
```

### DESIGN.md 9-Section Referansi
Tema dosyalari (`knowledge/themes/*.md`) DESIGN.md 9-section formatindadir. Her projenin gorsel kurallarini bu dosyalardan oku:
- Section 2: Renk token tanimlari
- Section 4: Bilesen stil detaylari
- Section 6: Shadow ve depth seviyeleri
- Section 7: Projeye ozgu do/don't kurallari

Yeni tema olusturmak icin: `templates/docs/DESIGN.template.md`

---

## Kontrol Komutu

```bash
# 1. Token ihlali — hardcoded renk / raw Tailwind scale
grep -rn --include="*.tsx" --include="*.ts" --include="*.css" \
  -E '#[0-9a-fA-F]{3,8}|bg-white|bg-black|text-white|text-black|text-gray-|bg-gray-|border-gray-' \
  app components   # `src/` kullanan projede: src/app src/components

# 2. dark: varyantı ve framer-motion (yeni tech stack'te olmamalı)
grep -rn --include="*.tsx" -E 'dark:|from .framer-motion' app components

# 3. Ekosistem geneli
bash ~/dev-starter/scripts/health-check.sh
```

Hardcoded değer ve secret taraması commit anında `hooks/quality-scan.sh` içinden çalışır.
