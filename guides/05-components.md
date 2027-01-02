# 05 — Bileşenler ve Ekran Düzeni

Ekranlar tek tek tasarlanınca her biri kendi çözümünü bulur ve sonuç, aynı
ürünün içinde birbirine benzemeyen sayfalar olur (Açılış Zili, Eylül 2026).
Bu rehber iki şeyi sabitler: **hangi parçalar var** ve **hangi sırayla dizilir.**

---

## 1. Şablondaki Bileşenler (`components/ui/`)

`nextjs-fullstack` şablonuyla gelir. Hepsi token sınıfı kullanır, odak
halkası `--line-focus`, dokunma hedefi ≥ 44 px.

### Button / ButtonLink

```tsx
import { Button, ButtonLink, buttonClass } from "@/components/ui/Button";

<Button variant="primary">Kaydet</Button>
<Button variant="ghost" size="sm">İptal</Button>
<Button variant="danger">Hesabımı Sil</Button>
<Button variant="secondary" size="icon" aria-label="Menüyü aç"><Menu /></Button>
<ButtonLink href="/kayit" variant="primary">Ücretsiz Başla</ButtonLink>
```

- Varyant: `brand | primary | secondary | soft | ghost | danger | calm`. Boy: `sm | md | lg | icon`.
  Board dili (2026-11): `brand`/`primary` düz okunan dolgu ve kısa, renksiz gölge (`shadow-cta`), `secondary`
  beyaz karo (kuyunun üstünde de ayrışır), `soft` vurgunun yıkanmış hali.
- **`asChild` yok.** Bağlantı görünümlü buton `ButtonLink`, başka bir öğe
  `buttonClass()`. Tek bileşenin iki öğe gibi davranması tipi ve
  erişilebilirliği bulanıklaştırır.
- `sm` dokunmatikte de 44 px; yalnızca fare altında (`pointer-fine:`) 36 px.
- `type="button"` varsayılan. Form gönderen buton `type="submit"`i açıkça
  yazar; yoksa bir formun içindeki her buton formu gönderir.
- Ekranda **tek** `primary`. İki birincil eylem, hiçbirinin birincil
  olmadığı anlamına gelir.

### Panel / PanelHeader

```tsx
<Panel>
  <PanelHeader title="Son Analizler" meta="12 Kayıt" action={<ButtonLink href="/analizler" variant="ghost" size="sm">Tümünü Gör</ButtonLink>} />
  {/* içerik */}
</Panel>
```

**Her panelin bir `h2`si var.** Başlıksız panelde nerede başladığı yalnızca
çizgiden anlaşılır; ekran okuyucu için de başlık yoktur (Açılış Zili
karşılaştırma tablosu). Başlık kalıbı kutu değil ton.

### PageHeader

```tsx
<PageHeader
  eyebrow="Bilançolar"
  title="Bu Haftanın Takvimi"
  description="Açıklama tarihi yaklaşan şirketler, beklenen hisse başı kar ile."
  action={<DatePicker />}
/>
```

Üst künye (isteğe bağlı), ad, **tek cümlelik** açıklama, sağda o ekranın
**tek** denetimi.

### EmptyState

```tsx
<EmptyState
  title="Henüz Takip Ettiğin Şirket Yok"
  hint="Bir şirket sayfasındaki yıldıza basınca burada görünür."
  action={<ButtonLink href="/piyasalar">Piyasalara Göz At</ButtonLink>}
/>
```

Başlık Title Case, ipucu cümle. Boş durum bir hata değil bir **sonraki
adımdır**: ne olduğunu ve ne yapılacağını söyler.

### Skeleton

```tsx
<Skeleton className="h-6 w-40" />
<SkeletonLines lines={3} />
```

**İskelet içeriğin yapısıyla eşleşir.** Üç satırlık kartın iskeleti üç
satırdır, aynı yükseklikte. Yapı tutmazsa içerik gelince sayfa zıplar:
Açılış Zili'nde genel bir iskelet CLS'i 0,25'e çıkarmıştı (eşik 0,1).

### Field

```tsx
"use client";
const [state, action, pending] = useActionState(signUp, initial);

<form action={action} onSubmit={(e) => { if (pending) e.preventDefault(); }}>
  <Field label="E-Posta" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.errors?.email} />
  <Button type="submit" aria-disabled={pending || undefined}>Hesap Oluştur</Button>
</form>
```

Etiket her zaman görünür (yer tutucu etiket değildir), hata alanın altında
ve `aria-describedby` ile bağlı, `aria-invalid` hata varken açık.

React 19 eylem bitince formu sıfırlar, eylem hata dönse bile: eylem hata
dönerken girilenleri `values` olarak da döndürür (şablonda `formToObject`;
parola alanı varsa ondan çıkarılır, istemciye geri gitmez), alan onları
`defaultValue` ile geri alır. Buton `disabled` değil `aria-disabled`:
odaktaki buton devre dışı kalınca odak `<body>`ye düşer; ikinci gönderimi
`onSubmit` keser, hata dönünce bir `useEffect` odağı ilk `aria-invalid`
alana taşır (`components/ExampleForm.tsx`).

### ThemeToggle

Ayrıntısı [03-theming.md](03-theming.md) § 3.

---

## 2. Şablonda Olmayan Bileşenler

İki şablonda ortak yedi temel parça var; `landing` ayrıca kullandığı kütüphane
parçalarını taşır. Gerisi kopyalanarak alınır:

- **Bileşen kütüphanesi** — `~/dev-starter/snippets/ui/`: yükleme, ikon ve
  buton çeşitleri, popover / tooltip / dropdown / dialog / komut paleti /
  sheet, veri tablosu, ağaç görünümü, sayfalama, istatistik, sparkline, form
  ve gezinme bileşenleri. Katalog, kurulum ve her bileşenin sınırları:
  [10-component-library.md](10-component-library.md).
- **Hareket ve tema parçaları** — `~/dev-starter/snippets/` kökünde:
  `reveal.tsx`, `theme-toggle.tsx`, `rolling-number.tsx`, `animated-number.tsx`,
  `scroll-progress.tsx`, `tab-underline.tsx`, `use-scroll-lock.ts`. Kuralları
  [04-motion.md](04-motion.md) ve [03-theming.md](03-theming.md).
- **Hareketli katmanlar** — `modal.tsx`, `drawer.tsx`, `confirm.tsx`: body'ye
  portal, sayaçlı kilit ve katman yığını (`use-scroll-lock.ts` → `useLayer`).
  Yerel `<dialog>` tabanlısı `snippets/ui/dialog.tsx`; iki aileyi üst üste
  açma, Escape sırasını ortak tutmazlar.
- **Fontlar** — `~/dev-starter/snippets/fonts/fonts.ts` preset'leri:
  [09-typography.md](09-typography.md).
- **Türkçe başlık metni** — `tr-text.ts` (Title Case, anlam öbekleriyle
  satır kırma, punto sığdırma; testli) ve çizimi `phrases.tsx`:
  [09-typography.md § 8](09-typography.md#8-satır-uzunluğu-ve-kırılım).
- **Oyun çekirdeği** — `~/dev-starter/snippets/game/`: `fixed-step.ts` (sabit
  adımlı döngü), `feel.ts` (kamera yaklaşımı, yay, sarsıntı, `dt`li olasılık),
  `seeded.ts` (tohumlu RNG, oyun günü); saf TS, testli. Kullanımı `game-dev`
  skill'i ve `/new-game`.
- **Agentic UI** — `agent-tool.tsx`, `action-card.tsx`, `agent-approval.tsx`;
  proaktif akış (agent hazırlar, kullanıcı onaylar) için `agent-feed.tsx`;
  karar için `/agentic`.
- **Tanıtım sayfası kahramanı** — `landing` şablonunda <!-- fact:heroes -->19<!-- /fact --> düzen
  (`components/heroes/`: <!-- fact:hero-list -->`showcase`, `editorial-split`, `statement`, `product-frame`, `live-data`, `bento`, `minimal`, `scroll-stage`, `atmosphere`, `floating`, `horizon`, `corner`, `calm`, `gallery`, `framed`, `prompt`, `vista`, `flow`, `devices`<!-- /fact -->).
  Düzen `lib/content.ts` → `hero.variant` ile seçilir; öne çıkan ikisi
  **showcase** (varsayılan, 2026-11) ve **calm** (Sakin Akış, 2026-11-27: ortalı
  iki tonlu başlık, koyu hap `Button variant="calm"`, geniş kuyuda ürün ekranı).
  `showcase` ("tezgâh", 2026-11-21):
  iki tonlu başlık (ink'siz satır soluk, ink'li satır net; -0.04em, anlam
  öbekleriyle maskeli satır girişi; opaklık değişmez, LCP ilk karede) + altında
  CANLI ürün panosu (`HeroBoard`), ekran görüntüsü değil; pano ilk ekranda
  alta doğru solar, iki not kenarına asılı (`xl` üstü).
  Hero'lar isteğe bağlı `scene` alır (2026-12-26): çizilmiş tek nesne ve ziyaretçinin
  değiştirdiği tek şey (tabak seç, vapuru gönder, hattı kapat). Klavye yolu doğal
  öğeden gelir (`button`, `input type="range"`); sahnesiz düzen aynen durur.
- **Özelliği gösteren demo, ikon karesi değil** — landing `components/demos/`:
  her özellik kartında o özelliği oynayan küçük sahne, tek saat
  (`hooks/useStory.ts`), `tick 0` = tasarım karesi (hareket azaltmada orada
  durur), kart ekrandan çıkınca durur, kartlar aynı anda oynamaz. Kart = kuyu
  (`bg-surface rounded-2xl`), parça = karo (`demos/styles.ts` → `TILE`).
- **Kaydırmaya bağlı sahne** — landing `HowItWorksStage`: yapışkan ürün
  paneli `useScroll` eşiklerinde durum değiştirir; telefonda ve hareket
  azaltmada düz liste, seçim CSS'te (hidrasyonda zıplama yok).
- **Örnek veri dürüstlüğü** — vitrindeki her sayı `content.ts`te `sample: true`
  ve ekranda "Örnek Veri" künyesiyle (`SAMPLE_NOTE`); toplamlar birbirini tutar
  (testli).

`/snippet <ad>` ile projeye uyarlanır.

**Kaydırma kilidi neden sayaçlı:** üst üste iki katman açıldığında (formun
üstünde bir onay diyaloğu) ilki kapanınca kilit erken çözülmesin. Kilit
sayısı sıfıra inmeden sayfa serbest kalmaz (Mimio `useScrollLock`). `position: fixed` ile
kilitlenen gövde kaydırma konumunu kaybeder, geri yazılmalı (`mistakes.md` #21).
Aynı durumun klavye yarısı `useLayer`: Escape ve Tab yalnızca en üstteki
katmanda işler. Her katman kendi dinleyicisini koşulsuz kurunca onaydaki tek
Escape alttaki formlu modalı da kapatıyordu.

---

## 3. Ekran Düzeni: Aynı Sıra, Her Ekranda

Bir ekranı tanımak için okumak gerekmemeli.

1. **Başlık** — `PageHeader`.
2. **Künye/seçim şeridi** — ekranın neyi anlattığı (şirket kimliği, seçili
   filtreler, kapak).
3. **Ana görsel** — grafik ya da harita. Tek tane; ikincisi ölçülerin altına.
4. **Ölçü ızgarası** — sayılar. Yan yana ölçüler **aynı hatta** biter; birim
   sayıdan kopmaz.
5. **Metin** — yorum, değerlendirme.
6. **Künyeler ve uyarılar** — panelin İÇİNDE, hairline ile ayrılmış düz
   paragraf. Bir uyarı için yeni kutu açılmaz.
7. **Veri damgası** (kaynak, saat), sonra ilgili rehbere bağlantı.

Bağlı kurallar:

- **Panel aralığı sabit** (`gap-5`). İki kolonlu düzende `justify-between`
  kullanma: ızgara satırı kolonları eşit boya gerer, kısa kolon farkı panel
  aralarına dağıtır ve öteki kolona panel eklemek bu kolonun boşluklarını
  oynatır (Açılış Zili: 20 px → 92 px).
- **Karşılaştırılan büyüklük bir de çizgi olarak okunur** — sayının altındaki
  ince çubuk sıralamayı okumadan verir. Karşılaştırılamayan ölçüde çubuk hiç
  basılmaz.
- **Kaydırma saklanmaz.** Sığmayan tablo `table-fixed` ile kaba zorlanmaz;
  tabana bir genişlik verilir, yatay kaydırma kalır, ilk sütun yapışkan,
  kenarda "devamı var" gölgesi.
- **Boş alan bırakılmaz** (2026-12-15). Çok sütunlu ızgarada son satırda tek
  kalan kart sütun yayar ya da sayı tamamlanır; yan yana iki kart aynı boyda
  (`h-full`), kısanın altında zemin görünmez; tek hapı taşıyan koca kart
  açılmaz. Ölçülür: `npm run scan:responsive` → `DELIK`, `BOY-FARKI`.
- **Yan yana içerik aynı çizgide biter** (2026-12-17, kalıcı kural). Ölçü kart
  boyu değil ALT ÇİZGİ: ana panel + yan sütun düzeninde `items-start` ve
  `sticky` yazılmaz, satır uzar; alt alta kartlı sütunda son kart `flex-1`
  alır; kart + açıklama hücresi `grid row-span-2 grid-rows-subgrid` ile
  kuyuları ve açıklamaları aynı satıra koyar.
  ❌ `grid items-start xl:grid-cols-[1fr_22rem]` (kısa panelin altında zemin)
  ✅ `grid xl:grid-cols-[1fr_22rem]` + panel `flex flex-col`, liste `flex-1`
- **Izgara hücresi `minmax(0, 1fr)`.** Düz `1fr` uzun bir kelimeyi sığdırmak
  için kolonu genişletir ve sayfa yatay taşar (simayahi).
  Sütun vermeyen düz `grid` de aynı: örtük sütun içeriğe göre büyür; tek
  sütunlu yığında `grid-cols-1` yaz (❌ `grid gap-5` → paylaşım satırı 390'da
  445'e taştı; ✅ `grid grid-cols-1 gap-5`). Mistakes #138.
- **Kabuk içindeki ızgara ekrana değil kabına bakar.** 256 px kenar çubuğu olan
  1024 px ekranda içeriğe 768 px kalır, ama `lg:` masaüstü ızgarasını açar: kart
  başlığı üç satıra iner, tutar bölünür, tablo sütunu kesilir (26 Aralık 2026,
  dokuz ekranda görüldü). ❌ `lg:grid-cols-3` ✅ üst öğe `@container`, ızgara
  `@2xl:grid-cols-2 @4xl:grid-cols-3`. Ölçü: `cd storybook && npm run check:tight`.
- **Kaydırılan katman sıfır genişlikte.** İmleç, ipucu gibi `%` ile kayan
  katman `inset-0` + `translateX` ile değil `inset-y-0 w-0` + `left: %` ile
  konumlanır; tam genişlik kutu sağ kenarda sayfayı taşırır (#138).

---

## 4. Boş, Yükleme ve Hata Durumları

Veri gösteren her panelin dört hali vardır; tasarımda dördü de çizilir:

| Durum | Bileşen | Kural |
|-------|---------|-------|
| Yükleniyor | `Skeleton` | Yapıyla eşleşir; 300 ms'den kısa yüklemede hiç görünmemesi daha iyi |
| Boş | `EmptyState` | Ne olduğunu ve sonraki adımı söyler |
| Hata | Panel içi mesaj + "Tekrar Dene" | Sayfa çökmez; yalnızca o panel "veri alınamadı" der |
| Dolu | İçerik | |

- Segment düzeyinde `loading.tsx` **yok**: `notFound()` o zaman 200 döner
  (soft 404). Yavaş parça kendi `<Suspense>`ine alınır (06 § 6).
- Sağlayıcı anahtarı boşsa ilgili kart "veri alınamadı" gösterir, sayfa
  ayakta kalır. Bu bir hata değil, beklenen davranış.
- Hata mesajı cümledir, kullanıcının diliyle: "Fiyatlar şu an alınamıyor."
  Teknik gerekçe (HTTP kodu, sağlayıcı adı) loglanır, gösterilmez.
- Boş durum yalnız kullanıcı orayı doldurabiliyorsa çizilir. Bu kayda hiç
  uymayan bölüm (kargosu olmayan siparişte "Kargo") boş kutuyla değil, yok
  olarak durur. İstisna: henüz açılmamış bir özelliği tanıtan boş ekran.

---

## 5. Dokunma Hedefi

- Her etkileşimli öğe ≥ 44 × 44 px (WCAG 2.5.5).
- Görsel olarak küçük kalması gereken öğe için görünmez genişletme:

```css
@layer components {
  .tap-44 { position: relative; }
  .tap-44::after {
    content: "";
    position: absolute;
    inset: 50% auto auto 50%;
    width: max(100%, 44px);
    height: max(100%, 44px);
    translate: -50% -50%;
  }
}
```

- İki hedef arasında en az 8 px. Satır içi bağlantılar istisna.
- Dokunmatikte input puntosu ≥ 16 px; altında iOS sayfayı yakınlaştırır:
  `@media (pointer: coarse) { input, select, textarea { font-size: 16px; } }`
  (katmansız yazılır: `@layer base` içinde kalsa her girişteki `text-base`
  yardımcısı onu ezer, `mistakes.md` #74)

---

## 6. Title Case

Başlık, alt başlık, soru başlığı, bildirim başlığı, buton, sekme, rozet, tablo başlığı, künye: **Title Case**.
Paragraf, açıklama, hata mesajı gövdesi, yer tutucu: cümle. Kontrolü adlandıran `aria-label`: Title Case (2026-12-19).

✅ `Tümünü Gör` · `Hesabımı Sil` · `Son 30 Gün` · `15 Dakika Gecikmeli`
❌ `Tümünü gör` · `Hesabımı sil` · `son 30 gün`

- Bağlaç ve edatlar (`ve`, `ile`, `için`, `de/da`, `mi`) küçük kalır, başta
  gelirse büyür: `Faiz, Tahvil ve Getiri Eğrisi`.
- `text-transform: capitalize` ve `.toUpperCase()` **yasak**: `i → I` üretir,
  `İ` değil. Küçültürken `toLocaleLowerCase("tr-TR")`.
- Kısaltmalar olduğu gibi: `CSV`, `KVKK`, `EPS`.
- Arayüz metninde em dash (—) yok; künyede ayraç ` · `.

**Yazılım Türkçesi (2026-11-18):** arayüzde ve açıklamada yazılımcının ve
kullanıcının gündelik dilindeki karşılık kullanılır, sözlükten uydurma değil.

| ✅ Kullan | ❌ Kullanma | Not |
|-----------|-------------|-----|
| buton | düğme | sahibinin kesin kuralı; `slop-scan.sh` YÜKSEK bulgu |
| filtre, filtrelemek | süzgeç, süzmek | "Öncelik Filtresi", "Filtreleri Temizle" |
| ikon | simge | |
| sekme, menü, panel, kart, rozet | | zaten yerleşik |
| hikaye, zeka, hala, kağıt, resmi | hikâye, zekâ, hâlâ, kâğıt, resmî | şapka yok (2026-11-18); arama katlama tabloları hariç |

---

## 7. Örnek İçerik ve Sistem Mesajı

Şablonu "yapay zeka yaptı" diye ele veren çoğu zaman renk değil, metindir.
Örnek içerik gerçek bir ürünün gerçek kullanıcılarından geliyormuş gibi
okunmalı (`templates/landing/lib/content.ts` örnek alınır).

| Konu | Kural | ✅ | ❌ |
|------|-------|----|----|
| Metin | Ürünün sesinde gerçek taslak; yer tutucu yok | "Talepler tek gelen kutusunda toplanır." | "Lorem ipsum", "Başlık Buraya" |
| İnsan | Bölgeye ve kitleye uyan tam ad; bir yüz iki kişide kullanılmaz | Derya Aksoy, Operasyon Müdürü | John Doe, "Kullanıcı 1" |
| Marka | Ürünün sektörüne uyan uydurma ad | Lojistik aracında "Kuzey Lojistik" | Acme, "Şirket A" |
| Sayı | Yuvarlak değil, kaynağı ve tarihi olan; gerçek yoksa yayında kaldırılır (08 § 5) | 2.418 · %38 · 4,7 | 10.000+ · %100 · 10x |
| Tarih | Listede farklı günler | 3 Eki · 17 Eyl · 29 Ağu | Hepsi "Bugün" |
| Fiyat | Gerçek fiyat gibi | ₺349 / Kişi / Ay | ₺100 · ₺999,99 |
| Sözcük | Ürünün ne yaptığını söyle | "Haftalık raporu 4 saatten 15 dakikaya indirir" | "devrim yaratın", "bir üst seviyeye taşıyın", "gücünü keşfedin", "zahmetsiz", "seamless" |

**Sistem mesajı sakin ve somuttur.** Onay ne olduğunu söyler: "Fatura
Dana'ya gönderildi." Hata neyin başarısız olduğunu ve ne yapılacağını
söyler: "Yükleme başarısız. Dosya 20 MB'tan büyük." Ünlem yok, "Oops",
"Hay aksi", "Harika!" yok. `alert()` yok; satır içi hata ya da toast.

**Ölü bağlantı yok.** `href="#"` ya gerçek adrese gider ya da buton
görünür biçimde `disabled` olur. Menüde etkin sayfa `aria-current="page"`
ile işaretlenir ve görünür biçimde ayrışır.

Metnin sesi ve kalıpları: `content-editor` subagent'ı. Ölçülebilir olanlar
`scripts/slop-scan.sh`te (yer tutucu, dolgu sözcüğü, şüpheli yuvarlak sayı,
sevimli mesaj, ölü bağlantı).


## 8. Sakin Akış: Kart, Durum ve Ürün Ekranı Dili (2026-11-27)

Yön `sakin-akis` (`knowledge/design-directions.md`); örnek ekranlar Storybook → Tanıtım, Pusula →
Portfolyo, Portal. Ölçüler kaynak analizinden, bileşen seçimi `guides/10` → "Sakin Akış Turu".

- **İki katman:** gri kuyu (`bg-surface`, 20 px) içinde beyaz karo (`bg-overlay`, 14-16 px, kıl halka,
  gölge yok). Sayfa zemini griye çekilirse yarı saydam token'lar iki temada yeniden ölçülür (mistakes #125).
- **Tonla hiyerarşi:** başlık gövdeyle aynı boyda ya da 1-2 px büyük, 500 ağırlık; yalnız sayı ve
  tarih büyür. Açıklama aynı satırda soluk ("**Başlık.** açıklama").
- **Durum:** iş durumu ikon ŞEKLİYLE (`status-icon`); gecikme yalnız metin rengi; gri rozet tür ve
  kilit; tek açık tonlu rozet kayıt başına en çok bir. Kayıt kimliği 2 px renkli çizgi, asla durum.
- **Sayaç:** "12 / 12", ilk sayı koyu, bölü ve toplam soluk. Meta hap: etiket gri, değer koyu.
- **Eylem:** birincil hap; ürün uygulamasında vurgu renginde (`bg-primary`), kişisel sayfada koyu (`bg-strong text-page`), ikincil çerçeveli hap; satır eylemi hover'da.
- **Yapay zeka:** sohbet balonu değil iş akışında: öneri çipleri, "Hazırlayan: asistan" künyesi,
  `approval-card` / `ApprovalStrip`, `tool-policy-list`.
- **Ürün ekranı vitrini:** `shot-card fit` (oran verilmezse kuyu sahnenin boyunu alır; dar sahne en
  çok %125 büyür); sahne gerçek bileşenlerle çizilir, görünümdeyken oynar (`stories/_lib/scenes.tsx`).
- **Izgara:** bileşen kökü `grid` ise `grid-cols-1`; span'i ızgarayı bilen çağıran verir (mistakes #126).
- **Title Case** başlık, alt başlık, etiket, buton ve sekmede; başlıkta virgül yok.

## 9. Eksiltme: Bitmeden Önce Ne Çıkar (2026-12-25)

Ekran çalışınca bir tur da silmek için bakılır. Her satır bir soru; cevabı "hayır"sa parça gider.

- **Bu bilgi sayfada başka yerde yazıyor mu?** Bir olgu bir kez: tutar hem başlıkta hem kartta hem
  tabloda durmaz. Aynı kavram her ekranda aynı adı taşır ("Talep" bir yerde "Kayıt" olmaz).
- **Kullanıcı buna bakıp bir şey yapıyor mu?** Yapmıyorsa sayaç, "az önce güncellendi", pay çubuğu,
  gösterge kutusu çıkar.
- **Rozet bir istisnayı mı söylüyor?** Olağan durum ("Aktif", "Normal") rozet almaz; 40 satırın 38'inde
  aynı rozet varsa o iki satır da görünmez olur.
- **Alan açıklaması yazılacak şeyi değiştiriyor mu?** "E-posta adresinizi girin" etiketi tekrarlar, çıkar;
  "Faturanın sağ üstünde yazar" kalır. Açıklama yalnız fareyle açılan ipucuna saklanmaz: telefonda yoktur.
- **Kelime müşterinin mi, kodun mu?** "Sync job", "payload", tablo ve durum kodu adı arayüze sızmaz.
- **İkon anlamı taşıyor mu?** Parıltı (`Sparkles`) yalnız yapay zekanın ürettiği şeyde; "yeni", "öneri",
  "başla" için o işin ikonu. Eş aralıklı yazı yalnız kod, komut ve kimlikte; menü ve sayı gövde yazısıyla.
- **Sayı şeridinde boş hücre ya da tekrar var mı?** Beşe kadar ölçü tek satır, fazlası altta kısa
  satırlar; ilk ölçü iki satır boyunca uzamaz (altını dolduran dağılımı yoksa).
- **İlk ekranda asıl iş var mı?** 14 inç dizüstünde tarayıcı içi kabaca 1440 × 780: başlık, süzgeç ve sayı
  şeridi bunu doldurup listeyi aşağı itiyorsa üst kısım kısalır.

Yerleşim ve akış tarafı:

- Sekme, süzgeç ve arama adreste durur (`searchParams`): bağlantı paylaşılır, yenileyince ekran aynı kalır.
- Düzeltme kardeş ekranlara da gider: liste satırını bir sayfada değiştiren, aynı satırı kullanan öteki
  sayfaları da açıp bakar.
- Arayüzden parça silinince arkası da silinir: sorgusu, prop'u, tipi, çeviri anahtarı, sınıfı.

---

## Kontrol Listesi

- [ ] Ekran sırası: başlık → künye → ana görsel → ölçüler → metin → uyarılar → damga
- [ ] Her panelin `h2`si var
- [ ] Ekranda tek `primary` buton
- [ ] Dört veri durumu da çizildi
- [ ] Eksiltme turu yapıldı (§ 9): bilgi bir kez, rozet yalnız istisnada, ilk ekranda asıl iş
- [ ] Dokunma hedefleri ≥ 44 px, dokunmatik input ≥ 16 px
- [ ] Tüm başlık ve butonlar Title Case, `capitalize` yok
- [ ] Örnek içerik gerçekçi (ad, marka, sayı, tarih), dolgu sözcüğü ve yer tutucu yok
- [ ] Sistem mesajları sakin ve somut; `href="#"` yok, etkin sayfa `aria-current`
