# 02 — Tasarım Token'ları

Tailwind v4'te `tailwind.config.ts` yok; token'lar `app/globals.css` içinde
yaşar. Bu rehber Açılış Zili'nin iki katmanlı düzenini ekosistem varsayılanı
yapar: iki temada, üç ayrı projede ve bir yıl boyunca tutan tek yapı bu oldu.

---

## 1. İki Katman

Aşağıdaki değerler varsayılan **`signature`** paletidir: Açılış Zili'nin
lacivert → mavi tek ailesi (§ 1a). Şablonların varsayılan teması açık;
ürüne göre değişir (01 § 0).

```text
Katman 1 — ham rol değişkenleri     :root, :root[data-theme="light"] { --text-strong: #0a0a0a; }
             (temaya göre değişir)  :root[data-theme="dark"]          { --text-strong: #f5f5f5; }
                     │
Katman 2 — Tailwind köprüsü         @theme inline { --color-strong: var(--text-strong); }
             (hiç değişmez)
                     │
Sınıf                               text-strong
```

```css
/* app/globals.css */
@import "tailwindcss";

:root,
:root[data-theme="light"] {
  color-scheme: light;
  --page-bg: #ffffff;         /* nötr (2026-11): griler mavi tonu taşımaz */
  --surface: rgb(0 0 0 / 0.03);          /* kart = gri kuyu (~#f7f7f7) */
  --surface-raised: rgb(0 0 0 / 0.06);
  --surface-sunken: rgb(0 0 0 / 0.045);
  --text-strong: #0a0a0a;
  --text-body: #525252;
  --text-muted: #636363;      /* zemin 6,0:1; üst üste binen saydam yüzeyde de 4,5 üstü */
  --line: rgb(0 0 0 / 0.08);
  --line-soft: rgb(0 0 0 / 0.05);
  --line-strong: rgb(0 0 0 / 0.14);
  --line-focus: #0d74c4;
  --primary: #0d74c4;
  --primary-hover: #0a5a9a;
  --primary-wash: rgb(13 116 196 / 0.1);
  --primary-ink: #0c69b1;     /* wash üstündeki metin, bir basamak koyu */
  --on-primary: #ffffff;
  --success: #0c7350;
  --danger: #c01a3d;
  --accent-warm: #a4720f;     /* sıcak ikincil vurgu, seyrek */
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --page-bg: #0c0c0d;         /* derin nötr; yüzeyler yükseldikçe açılır */
  --surface: rgb(255 255 255 / 0.035);
  --surface-raised: rgb(255 255 255 / 0.07);
  --surface-sunken: rgb(0 0 0 / 0.3);
  --overlay: #18181a;         /* karo/menü/diyalog zeminden AÇIK: yükseklik ışıkla okunur */
  --text-strong: #f5f5f5;     /* saf beyaz değil, uzun metinde göz yormaz */
  --text-body: #a1a1a1;
  --text-muted: #949496;
  --line: rgb(255 255 255 / 0.08);
  --line-soft: rgb(255 255 255 / 0.05);
  --line-strong: rgb(255 255 255 / 0.15);
  --line-focus: #35b8ff;
  --primary: #35b8ff;
  --primary-hover: #7fd2ff;
  --primary-wash: rgb(53 184 255 / 0.14);
  --primary-ink: var(--primary);
  --on-primary: #06121f;      /* açık mavi dolgunun üstünde koyu metin */
  --success: #3ddc97;
  --danger: #ff5c7a;
  --accent-warm: #d3a04a;
}

@theme inline {
  --color-page: var(--page-bg);
  --color-surface: var(--surface);
  --color-surface-raised: var(--surface-raised);
  --color-strong: var(--text-strong);
  --color-body: var(--text-body);
  --color-muted: var(--text-muted);
  --color-line: var(--line);
  --color-primary: var(--primary);
  --color-primary-wash: var(--primary-wash);
  --color-primary-ink: var(--primary-ink);
  --color-on-primary: var(--on-primary);
}
```

Dikkat edilecek iki şey: koyu temada `--on-primary` **koyu**dur (açık mavi
dolgu üstünde beyaz metin AA'yı tutmaz), ve kart zeminleri opak renk değil
metin renginin çok düşük opaklıklı tonudur. Derinlik gölgeden değil bu ton
farkından gelir.

### Board katmanı (2026-11): kuyu, karo, grafik, CTA ışığı

| Token | Sınıf | Ne için |
|-------|-------|---------|
| `--surface` | `bg-surface` | Kart = gri **kuyu**. İçindeki karo `bg-overlay shadow-raised`; kart içinde kart yok |
| `--overlay` | `bg-overlay` | Karo, menü, diyalog. Açıkta beyaz, koyuda zeminden **açık** (`#18181a`) |
| `--shadow-sm/md` | `shadow-raised/floating` | Açıkta kısa katmanlı gölge; koyuda üst kenarda 1 px ışık çizgisi (gölge koyuda görünmez, ışık görünür) |
| `--shadow-button` | `shadow-cta` | Dolgulu buton: ince üst kenar ışığı ve kısa, renksiz gölge; renkli düşüş yok |
| `--shadow-inset` | `shadow-well` | Kuyu: giriş alanı, bölümlü denetim ve sekme rayı içe oyulur (buton yükselir, alan çöker) |
| `--shadow-ring` | `shadow-focus` | Metin alanında odak halesi; 2 px odak çizgisinin YANINA konur, yerine değil |
| `--warning-fill` / `--on-warning-fill` | `bg-warning-fill text-on-warning-fill` | Uyarı DOLGUSU: ikon karosu, gecikme rozeti, nokta. İki temada birebir aynı turuncu (`#ff9f0a`); metin rengi `--warning` (açık `#965600`, koyu `#ff9f0a`, ikisi 34-36° aynı aile) |
| `--edge-light` | `edge-lit` | Üstten ışıklı kenar: vitrin kartı, panel, pano kabuğu. Tekrar eden satıra değil |
| `--chart-1…6` | `bg-chart-N`, `stroke-chart-N`, `fill-chart-N` | Veri serisi. Metin rengi DEĞİL; sıra sabit, lejantla aynı |
| `--chart-track` / `--chart-ink` | `bg-chart-track`, `text-chart-ink` | Çubuğun boş izi; pastel dolgu üstündeki ikon/hap metni (her seride AA, testli) |
| `--radius-2xl` | `rounded-2xl` | 32 px vitrin kartı / büyük panel kabuğu |

Koyu tema "açığın tersi" değil: zemin `#0c0c0d`, yükseldikçe açılan yüzeyler
(sayfa → kuyu → karo → katman), saf beyaz yerine `#f5f5f5` metin, paletlerde
400 basamağı (doygunluğu düşük, koyu zeminde parlamaz).

**Neden `inline`:** `@theme` (inline olmadan) değeri derleme anında çözer ve
sınıfa sabit renk yazar; tema değişince sınıf değişmez. `inline`,
`var(--text-strong)` referansını korur, tema değişimi yalnızca katman 1'i
yeniden tanımlayarak her sınıfa yayılır.

**Neden `color-scheme`:** kaydırma çubukları, form denetimleri ve `<select>`
açılır listesi bunu okur. Yazılmazsa koyu temada beyaz kaydırma çubuğu kalır.

---

## 1a. Palet Katmanı

Yukarıdaki değerler `signature` paletidir. Rol adları ve mimari her
projede aynıdır (kimlik); renk ailesi projeye göre `data-palette` ile seçilir
ve `data-theme` ile birleşir:

```css
:root[data-palette="verdant"],
:root[data-palette="verdant"][data-theme="light"] { --primary: /* ... */; }
:root[data-palette="verdant"][data-theme="dark"]  { --primary: /* ... */; }
```

Palete giren token'lar: `--primary` ailesi (`-hover`, `-soft`, `-wash`,
`-ink`, `--on-primary`, `--line-focus`), `--display-gradient(-tight)`,
`--brand-gradient`, `--cta-gradient`, zemin ve metnin hafif renk eğilimi.
Geri kalan her şey kimliktir, palet değiştirmez. Hangi ürüne hangi palet ve yeni paletin nasıl
ölçülerek türetileceği: [00-brand-identity.md](00-brand-identity.md).

---

## 2. Adlandırma — Rol Adı, Renk Adı Değil

✅ `--text-muted`, `--surface-raised`, `--primary-wash`, `--danger`
❌ `--slate-400`, `--indigo-50`, `--red`

**Neden:** açık temada `--slate-400` hangi renk olacak? Renk adı tema
değişince yalan söyler. Rol adı iki temada da doğrudur.

Sözleşmedeki tam liste:

| Grup | Token'lar |
|------|-----------|
| Zemin/yüzey | `--page-bg` `--surface` `--surface-raised` `--surface-sunken` `--overlay` `--scrim` |
| Metin | `--text-strong` `--text-body` `--text-soft` `--text-muted` |
| Kenarlık | `--line` `--line-soft` `--line-strong` `--line-focus` |
| Vurgu | `--primary` `--primary-hover` `--primary-soft` `--primary-wash` `--primary-ink` `--on-primary` |
| Durum | `--success` `--warning` `--danger` (+ `-wash`) |
| Gölge | `--shadow-sm` `--shadow-md` `--shadow-overlay` (sınıf: `shadow-raised` `shadow-floating` `shadow-modal`) |

### `-wash`, `-ink`, `on-*`

Üçü bir arada çözülmesi gereken tek bir sorun için var: **renkli bir zemin
üstündeki metin.**

- `--primary-wash` — vurgunun çok açık zemini (rozet, seçili satır).
- `--primary-ink` — wash zemin üstüne yazılan metin. `--primary`den bir
  basamak koyu, çünkü `--primary` kendi wash'ının üstünde AA'yı tutmaz.
- `--on-primary` — dolu `--primary` zemin üstündeki metin (buton).

```tsx
✅ <span className="bg-primary-wash text-primary-ink">Yeni</span>
❌ <span className="bg-primary-wash text-primary">Yeni</span>   {/* 3,1:1 */}
✅ <button className="bg-primary text-on-primary">Kaydet</button>
❌ <button className="bg-primary text-white">Kaydet</button>     {/* koyu temada? */}
```

Açılış Zili'nin en çok tekrarlanan bileşeni `ChangePill` (`bg-up-wash`,
11–12 px) bu yüzden sayfa zemininde değil **kendi wash'ı üzerinde** ölçülür
ve oran token tablosuna yazılır (`knowledge/themes/acilis-zili.md`).

---

## 3. Punto Ölçeği ve Ad Çakışması

Punto da rol adıyla yazılır:

```css
@theme {
  --text-micro: 0.6875rem;   /* 11 */
  --text-small: 0.75rem;     /* 12 */
  --text-base: 0.875rem;     /* 14 — arayüz varsayılanı */
  --text-read: 1rem;         /* 16 — okuma gövdesi */
  --text-lead: 1.125rem;
  --text-title: 1.25rem;
  --text-heading: 1.5rem;
  --text-display: 2.25rem;
  --text-hero: clamp(2.5rem, 6vw, 4.5rem);
}
```

**Harf aralığı basamakla gelir (2026-11).** `title` −0.01em, `heading`
−0.02em, `display` −0.03em, `hero` −0.035em (`--text-*--letter-spacing`);
gövde basamakları normal aralıkta kalır. Büyük puntoda varsayılan aralık
harfleri koparır, başlık kelime bloğu yerine harf dizisi okunur. `text-hero`
yazan öğe aralığı kendiliğinden alır; ayrıca `tracking-*` yazma.

**Tuzak 1 — `--text-body` çakışması.** Tailwind v4'te `--text-*` ad alanı
PUNTO demektir. Renk token'ı `--text-body` de `text-body` sınıfını üretmek
ister. Bu yüzden gövde puntosunun adı `read`dir, `body` değil; renk tarafı
katman 2'de `--color-body` olarak köprülenir.

**Tuzak 2 — `twMerge` özel puntoları tanımaz.** `cn("text-small", "text-strong")`
sonucunda `text-small` **sessizce silinir**: birleştirici tanımadığı `text-*`
adını renk sayar, iki "renk" sınıfından sonuncusu kazanır. Açılış Zili'nde
çipler, rozetler ve künyeler aylarca olması gerekenden büyük çizildi; kodda
doğru sınıf yazılı olduğu için görünmüyordu.

```ts
// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const TEXT_SIZES = ["micro", "small", "base", "read", "lead", "title", "heading", "display", "hero"] as const;

const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: [...TEXT_SIZES] }] } },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```

Yeni bir punto eklersen bu listeye de ekle; renkleri ekleme.

**Tuzak 3 — `next/font` değişken adı.** `Manrope({ variable: "--font-sans" })`
ile `@theme { --font-sans: ... }` aynı adı taşırsa öz-referans olur ve font
düşer. Font değişkenine farklı ad ver, köprüde bağla:

```ts
const sans = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });
```
```css
@theme inline { --font-sans: var(--font-manrope), system-ui, sans-serif; }
```

---

## 4. Radius, Gölge, Aralık

```css
@theme {
  --radius-sm: 0.5rem;
  --radius-md: 0.75rem;
  --radius-lg: 1rem;
  --radius-xl: 1.5rem;
}
```

- **Radius iç içe küçülür, formülle:** iç öğe dış kabın içinde 32 px'ten
  az boşlukla duruyorsa **iç radius = dış radius − boşluk**. Sonuç 2 px'in
  altına düşerse iç köşe düz kalır. Göz kararı "bir basamak küçült" boşluk
  büyüdükçe yanlışlaşır: iki eğri eş merkezli olmaz, köşede boşluk "şişer".

  | Dış kap | Boşluk | İç öğe |
  |---------|--------|--------|
  | `rounded-xl` (24 px) | `p-2` (8 px) | 16 px → `rounded-lg` |
  | `rounded-xl` (24 px) | `p-3` (12 px) | 12 px → `rounded-md` |
  | `rounded-lg` (16 px) | `p-2` (8 px) | 8 px → `rounded-sm` |
  | `rounded-lg` (16 px) | `p-6` (24 px) | 32 px'ten az ama sonuç < 2 → düz |
  | herhangi | ≥ 32 px | Bağımsız; kendi ölçeğinden seçilir |

  Ölçek basamağına denk gelmeyen sonuç en yakın **alt** basamağa iner.
  `design-reviewer` bunu ekranda `getComputedStyle` ile ölçer.
  (Formül: elayadesign/ai-design-skills, MIT; bizim ölçeğe uyarlandı.)
- **Gölge merdiveni (2026-11 işçilik turu).** Derinlik hala önce ton
  farkıyla kurulur; gölge yalnızca karoda (`raised`), yüzen öğede
  (`floating`) ve katmanda (`modal`). Her basamak **katmanlı ve negatif
  yayılmalı**: önce kenarı keskinleştiren 1 px kıl halka ya da kıl gölge,
  sonra kenardan içeri çekilmiş (`-2px`, `-8px`, `-16px`) yumuşak düşüş.
  Tek ve geniş gölge bulanık bir hale çizer ("yüzen kart" klişesi);
  negatif yayılma gölgeyi karonun altına toplar, karo zemine basar. Koyuda
  her basamağın başında `inset 0 1px 0` ışık çizgisi: ışık yukarıdan düşer.
  Kıl halkalı gölge taşıyan karo AYRICA `border` almaz; iki çizgi üst üste
  binip kenarı kalınlaştırır (`Button secondary` bu yüzden çizgisiz).
- **Üstten ışıklı kenar (`edge-lit`).** Koyu temada büyük kuyunun kenarı
  ton farkıyla seçilmez; düz `border` ise her kenarda aynı ağırlıkta, cansız
  durur. `edge-lit` kenarı maskeli sözde öğeyle çizer: üstte parlak (%16),
  aşağı doğru söner (%4). Yarı saydam zeminde de çalışır (`border-image`
  radius'u yok sayar, `background-clip` hilesi opak zemin ister). Öğenin
  kendi `::before`u varsa sınıfı dış sarmalayıcıya ver.
- **Basış ölçekle.** Buton `active:scale-[0.98]` (paket `0.97`); geçiş
  listesinde `transform` değil `scale` yazılır: v4 `scale-*`i bağımsız
  `scale` özelliğine derler, `transform` listedeyse basış hiç yumuşamaz.
- **Aralık Tailwind'in 4 px ızgarası.** Paneller arası `gap-5`, panel içi
  `p-5 sm:p-6`. Rastgele `mt-[13px]` yok; ölçü bir karar ise yorumuna yaz.

---

## 5. Açık Tema Yeniden Tasarlanır, Ters Çevrilmez

❌ Koyu temanın açıklığını tersine çevirmek: `#0a0f1a` → `#f5f0e5`.
✅ Açık temayı kendi başına tasarlamak: zemin hafif soğuk gri, kartlar beyaz,
   kenarlık daha belirgin, gölge daha yumuşak.

**Neden:** koyu temada derinlik ışıktan gelir (öne çıkan kart daha açık),
açık temada kartın kendi renginden ve kenarlıktan. ElevenForge'un ilk açık teması
yalnızca grileri ters çevirmişti ve üç şey kırıldı: yarı saydam paneller
neredeyse beyaz zeminde kenarsız kaldı (tüm ekran tek bir yaprak gibi
okundu), koyu temanın altın vurgusu beyazda ~1,6:1'e düştü ve siyaha
ayarlı gölgeler beyazda kir gibi durdu. Düzeltme: zemin tonlu, kartlar
OPAK beyaz, her vurgu aynı rengin bir basamak koyusu. Bu dizilim koyu
temanın tersidir; aynı değerleri çevirerek ifade edilemez.

Kontrol: her ekranı iki temada aynı anda aç. Biri "bitmemiş" görünüyorsa o
temanın kendi kararı eksiktir.

---

## 6. Kontrast Hedefleri

| Ne | Oran | Not |
|----|------|-----|
| Gövde metni | ≥ 4,5:1 | WCAG AA |
| `--text-muted` | ≥ 4,5:1 | Künye de metindir; "soluk" estetiği AA'yı ezmez |
| Büyük metin (≥ 24 px ya da ≥ 19 px kalın) | ≥ 3:1 | |
| İkon, kenarlık, odak halkası | ≥ 3:1 | WCAG 1.4.11 |
| `-ink` / `-wash` çifti | ≥ 4,5:1 | Her durum rengi için ayrı ölç |

Ölçtüğün oranı token'ın yanına yaz:

```css
--text-muted: #586a7c; /* zemin 5,28:1 · kart 4,62:1 — ölçüldü, Açılış Zili */
```

Açılış Zili'nde eski `--text-muted` sayfada 3,50:1, kart zemininde
3,06:1 veriyordu ve 10–13 px künyelerde kullanılıyordu; yeni değer iki
zeminde 5,28 ve 4,62.

---

## 7. Degrade Metin — Belgeli İstisna

Varsayılan: metin düz renktir. İstisna yalnızca kısa display metninde ve dört
şartla:

```css
.display-ink { color: var(--text-strong); }              /* 1. solid fallback ÖNCE */

@supports (background-clip: text) or (-webkit-background-clip: text) {   /* 2. korumalı */
  .display-ink {
    background-image: var(--display-gradient);            /* 3. token'dan */
    background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-bottom: 0.06em;                               /* 4. g, y, ş kırpılmasın */
  }
}
```

- Fallback'siz degrade metin, kırpmayı desteklemeyen yerde **görünmez** olur
  (üç projede bulundu, `mistakes.md` #42).
- `.display-ink` içindeki bir çocuğa `opacity`/`transform` verme: yeni
  stacking context kırpmayı bozar.
- Degrade yalnızca **üç yerde**: kısa display başlık (`.display-ink`),
  birincil eylem butonu (`bg-cta text-on-brand`) ve marka karosu
  (`bg-brand`). Veri gösteren paneller ve gövde metni degrade taşımaz
  (Açılış Zili ve Mimio kuralı).
- Koyu temada `bg-cta` degrade değil, `bg-primary` ile aynı düz tondur: ekranda tek
  buton rengi olur. Buton olmayan geniş marka yüzeyi `bg-cta-deep` alır.
- Marka degradesinin açık ucu beyaz metinle AA'yı geçmez (signature
  1,95:1): karoya metin yazılmaz. CTA ayrı degrade, ailenin koyu yarısı ve
  yukarıdan aşağı TEK basamak (düz okunur; açık maviden laciverte inen parlak buton yok);
  her durağı `--on-brand` ile ölçülür (`tests/contract.test.ts`).

```css
:root, :root[data-theme="light"] {
  --display-gradient: linear-gradient(112deg, #0a2140 0%, #0e4a8f 44%, #1272c9 76%, #2493dd 100%);
  --display-gradient-tight: linear-gradient(100deg, #0a2547 0%, #1e6fbe 100%); /* 13–16 px, açık uç AA sınırında */
  --brand-gradient: linear-gradient(150deg, #5cc4ff 0%, #1f86e0 48%, #0b3f86 100%); /* marka karosu, metin yok */
  --cta-gradient: linear-gradient(180deg, #1673c4 0%, #1366b0 100%);                  /* birincil eylem, beyaz metin 4,90+ */
}
:root[data-theme="dark"] {
  --display-gradient: linear-gradient(112deg, #f2f7fc 0%, #b6e2ff 44%, #74caff 76%, #3fbcff 100%);
  --display-gradient-tight: linear-gradient(100deg, #eef5fc 0%, #58c4ff 100%);
}
```

---

### Ufuk Degradeleri (2026-11-30)

Kahraman, kapak, vitrin kartı ve OG görseli için sekiz sabit gökyüzü
zemini: `bg-horizon-sunrise`, `-midnight`, `-faraday`, `-dusk`, `-fjord`,
`-lavender`, `-dune`, `-deep-sea`. Palet ve temadan bağımsız (iki temada
aynı). Metin üst şeritte, rengi `text-horizon-light` ya da
`text-horizon-dark` (hangisi: `horizons.<ad>.ink`, Storybook → Tema → Ufuk
Degradeleri). Birincil eylem yine `bg-cta`.

```tsx
<section className="bg-horizon-sunrise text-horizon-light">…</section>
```

### Degrade Paletleri (2026-11-30)

Yirmi beş duraklı degrade, ruh haline göre: `bg-gradient-<ad>`
(`--gradient-<ad>`, JS `gradientPalettes`). Seçim tablosu ve ajan tarifi:
`knowledge/gradient-palettes.md`. Metin: başlık `ink`, künye `inkTop` /
`inkBottom` → `text-horizon-light` / `text-horizon-dark`.

```tsx
<section className="bg-gradient-sea-glass text-horizon-dark">…</section>
```

### Işıltı Degradeleri (2026-12-10)

Beş dört renkli yumuşak ağ: `bg-sheen-ember`, `-mist`, `-lagoon`, `-mint`,
`-dawn` (`--sheen-<ad>`, JS `sheens`). Köşeden yayılan ışık, ışığın
kenarında ince kıvrım çizgisi, karşı köşede dip. Afiş, vitrin paneli, kapak
kartı ve OG görseli boyunda; tam sayfa zemin değil. Başlık sol altta
(`ink`), künye sol üstte (`inkTop`). Seçim: `knowledge/gradient-palettes.md`.

```tsx
<article className="bg-sheen-lagoon text-horizon-light">…</article>
```

## 8. `dark:` Yerine Token

```tsx
❌ <p className="text-slate-700 dark:text-slate-300">
✅ <p className="text-body">
```

**Neden:** `dark:` her satıra ikinci bir renk ekler, üçüncü tema (yüksek
kontrast) geldiğinde her satıra üçüncüsü gerekir. Token tek yerde döner.
Mimio'da `dark:` yasak; Açılış Zili'nde hiç yok. Tailwind'in hazır paleti
(`bg-white`, `text-gray-500`, `bg-indigo-600`) da aynı sebeple yok: bir
renk sınıfı görürsen ya token'dır ya hatadır.

Tek meşru `dark:` kullanımı: tema token'ı olmayan üçüncü taraf bir bileşeni
geçersiz kılmak. Onu da yoruma yaz.

---

## 9. Katmansız CSS Utility'yi Ezer

Tailwind v4 yardımcıları `@layer utilities` içindedir. **Katmansız yazılmış
her kural, katmandaki her kuraldan güçlüdür** — özgüllükten bağımsız.

```css
❌ a { color: var(--primary); }           /* text-strong sınıfını EZER */
✅ @layer base { a { color: var(--primary); } }
```

Element varsayılanları `@layer base`, bileşen sınıfları `@layer components`.
Katmansız kalan tek şey bilerek her şeyi ezmesi gerekenlerdir (ör.
`prefers-reduced-motion` kısaltması). Açılış Zili `globals.css`inin "Temel"
bölümü bu tuzağı başlığına yazar: katmansız `a { color }` ya da
`h1 { font-size }` sayfadaki `text-primary` / `text-3xl`i ezer.

---

## Kontrol Listesi

- [ ] Her renk iki katmandan geçiyor, `@theme inline` kullanılıyor
- [ ] Hiç `dark:` ve hazır palet sınıfı yok (`grep -rn "dark:\|-gray-\|bg-white" app components`)
- [ ] Özel punto adları `cn()` içinde kayıtlı
- [ ] `next/font` değişken adı `@theme` adıyla çakışmıyor
- [ ] Kontrast oranları ölçülüp token yorumuna yazılmış
- [ ] Element varsayılanları `@layer base` içinde
- [ ] İç içe radius formülle: iç = dış − boşluk (boşluk < 32 px)
- [ ] `bash ~/dev-starter/scripts/slop-scan.sh app components` → 0 yüksek
