# Desen Arşivi — Kasım 2026 Turları

> `knowledge/patterns.md` satır tavanını aşmasın diye 5 Aralık 2026'da buraya taşındı.
> İçerik değişmedi; kayıtlar geçerlidir.

## ahmetakyapi.com Sanatsal Turu (2026-11-05)

Ortak dosya `app/craft.css`; hepsi CSS, iki küçük istemci adası. Kural:
yalnız `transform`/`opacity`/`clip-path`, kaydırmaya bağlı her şey
`@supports` içinde, reduced-motion'da durağan.

- **Film greni:** `body::after` sabit katman, feTurbulence SVG'si MASKE
  olarak (`mask: url(data:…)`), zemin rengi temadan (`--grain-ink`),
  opaklık ~0,04. Karışım modu YOK (bileşimci her karede harmanlamasın).
- **İmleç ışığı (`PointerLight`):** ebeveyne `--mx/--my` yazan gizli span,
  rAF ile bir kareye toplanır; yalnız `pointer: fine`. Katman `z-index:-1`
  + ebeveynde `isolation` → ekran görüntüsünü değil aradaki zemini boyar.
  Hero'da aynı noktalı ızgara imleç dairesinde maskeyle aydınlanır.
- **Dev imza finali:** alt bilginin dibinde kenardan kenara SVG imza,
  `clip-path` yazma animasyonu `view()`e bağlı. Aralık `entry 0% entry 85%`:
  sayfanın SON öğesi `cover N%`e hiç ulaşmaz, negatif alt boşluk da öğeyi
  hiç tam girdirmez (yarım yazılı kaldı, ölçüldü).
- **Satır izi (`.row-sweep`):** `::before` soldan `scaleX`, başlık yarım rem
  kayar; bağlantının `::after` katmanına dayanan satırda (proje listesi)
  kayma yok, yalnız iz.
- **Tuzak:** sayfa sarmalayıcısı opak zemin taşıyordu (rota geçişi için) ve
  `body::before` zemin ışığını içerik boyunca örtüyordu; ışık yalnız alt
  bilgide çıkıp içerik sonunda düz bir kenar bırakıyordu. Opaklık yalnız
  `:root:active-view-transition` altında.
- **Tuzak:** kartın `::after`ı başka işte (sticky-stack karartma örtüsü)
  kullanılıyorsa `edge-lit` konmaz; `> :not(...)` kuralları yeni mutlak
  katmanı (`.pointer-sheen`) da ızgara öğesi yapıp düzeni kaydırır.

## Dungeon Mates Derinlik Turu (2026-11-05)

Piksel oyun landing'i için "iniş" dili; hepsi tek canvas ya da transform, ekranda
değilken ve gizli sekmede durur, reduced-motion'da durağan.

- **Kaya katmanı (`Strata`):** bölümler arasında 4 basamaklı piksel sırt (SVG,
  `crispEdges`, tam sayı ızgara), her biri kendi hızında `y` parallax'ı (Firewatch
  tepeleri). Her sırtın 1 birim yukarı kaydırılmış kopyası altta açık renkle → elle
  çizilmiş karo gibi aydınlık üst kenar. **Tuzak:** `xMidYMax slice` geniş ekranda
  üst sırtı düz kesti; kabın yüksekliği viewBox oranında (`100vw * 56/240`, clamp)
  ve `xMidYMin slice`. Alt kenar maske ile sayfaya erir, sonraki bölüm aynı zeminde başlar.
- **Hücresel ateş (`PixelFire`):** Doom ateşi — alt satır tam ısı, her hücre ısısını
  bir üst satıra soğuyarak ve yana kayarak geçirir; 37 adım palet, soğuk uç saydam.
  Hücre 6 CSS px, `Uint32Array` görünümlü tek ImageData, ~25 fps. Beyaz çekirdek
  sayfada parlama gibi durdu → kaynak `STEPS-5`. Alt bilgideki dev imza önünde:
  yazı üstte açık, altta koyu degrade → alevlerin önünde silüet.
- **Derinlik atmosferi:** sabit katmanda üç renk yıkaması `opacity` ile çapraz
  geçiş (gradyan yeniden boyanmaz), düşük çözünürlüklü tek canvas toz/kor (kor oranı
  kaydırma derinliğinden, `MotionValue` doğrudan rAF'ta okunur), `pointer: fine`'da
  `transform` ile taşınan meşale ışığı. İçerik `z-index: 1`, katman 0.
- **Zincirli fener:** liste boyu bir iz; `top` yerine liste kadar uzun bir izi
  `y: %` ile kaydır (yüzde kendi boyuna göre → derinlik), yay ile yumuşat.
- **`digit-roll` framer-motion'a taşındı:** yapışkan derinlik göstergesinde her kat
  değişiminde rakamlar yuvarlanır (ara sayı yok).

## Karalama Defter Turu (2026-11-05)

Ortak dosyalar `apps/web/src/app/craft.css` + `components/ui/Sketch.tsx`
(Next 14 / Tailwind v3 / framer-motion yığınında; teknikler v4'te aynı).

- **Canlı bilet:** form solda, sağda kağıt "bilet" ayarlar değiştikçe güncellenir
  (sayılar `key` ile yeniden girer, kategoriler damga gibi düşer). Yan çentikler
  iki yarım `mask: radial-gradient(...)` ile; çentik yüksekliği `--stub` değişkeni,
  koçan büyüyünce (QR) o da güncellenir.
- **Boş sandalye:** lobide oda kapasitesi kadar hücre; boşlar kesik kalem çizgisi
  (dört `repeating-linear-gradient` kenar), ilki kurucuya "Bot Oturt" butonu.
  Boş alan kalmaz, kaç kişi eksik olduğu görünür.
- **Kürsü sırayla:** 3. → 2. → 1.; blok `clip-path: inset(100% 0 0 0)`dan açılır
  (yükseklik animasyonu yok), kazananın adı kürsü bitene kadar bekler.
- **Tuval taşması:** 4:3 tuval `max-width: calc((100dvh - üst+araç) * 4/3)` ile
  sınırlanır; yoksa 1920×1080'de alt kenar `overflow-hidden` içinde kesiliyordu.
- **Tuzak (Tailwind v3):** `border-[var(--x)]/40` sınıf ÜRETMEZ (değişken renge
  opaklık eklenemez); kenar görünmez kaldı. Değişkenli renkte `rgba(...)` yaz.
- **Tuzak:** framer-motion `style={{ scale }}` Tailwind `-translate-x-1/2`yi ezer;
  ortalamayı `style={{ x: '-50%', y: '-50%' }}` ile ver.

## Mimio Sanatsal Tur (2026-11-07)

- **Ürün nesnesinden bölüm kenarı:** açık zeminden koyu bölüme geçiş düz çizgi değil, ürünün nesnesinden (Mimio: Corsi blokları) 3 satırlık kademeli mozaik. Bloklar `animation-timeline: --edge` (kenarın kendi `view-timeline-name`'i) ve bloğa özel `animation-range: entry calc(var(--o) * 70%) …` ile sırayla oturur; JS yok. Kenar bölümün **içinde** durur, koyu zemin `::before` ile `inset: var(--edge-h) 0`'dan başlar — dışarı taşan kenar komşu bölümün metnini örtüyordu. Blok boyu sabit kalır, sütun sayısı kırılımla artar (12/24/32/40/48, `data-tier`). Opaklık ilk %25'te biter: yarı saydam koyu blok açık zeminde gri hayalet olur.
- **Bento kartı işini oynar (04-motion § 14) — framer-motion 11 tuzağı:** `AnimatePresence` içinde yeniden sıralanan mutlak konumlu satırlar yeni yuvaya bir tur geç gidiyordu. Yığın hikayesinde bütün öğeler DOM'da kalır, her biri `(start - i) mod n` yuvasına `animate` edilir; görünmeyen yuvalar opaklık 0.
- **SVG çizgi açılışı `vectorEffect="non-scaling-stroke"` + `preserveAspectRatio="none"` ile `pathLength` kullanmaz** (kesik çizgi uzunluğu bozulur, çizgi yarıda kalır); açılış `clipPath` içindeki `rect`in `scaleX`'i ile.
- **Arena her temada koyu:** tema değişkenleri bölümün kendisinde yeniden tanımlanır (`.section-games { --color-games-*: … }`); `html[data-theme]` değerleri kalıtımla gelir, seçici bölümde ezer. Yüksek kontrastta `--color-primary: inherit` temanın kendi vurgusuna döner.
- **Kahramanda ürün nesnesi 3B (Mimio, 2026-11-07):** CSS `preserve-3d` küplerle (üst + üç yan yüz, `--h` yükseklik) perspektifte bir aparat; `rotateX/Z` CSS değişkeni olarak motion değerinden gelir (imleç + kaydırma, React'e dokunmaz). Giriş animasyonu bireysel `translate`/`scale` özellikleriyle yazılır: `transform`la birleşir, imlecin yazdığı dönüşü ezmez. Ölçüm çipleri 3B uzayda değil ayrı bir 2B katmanda — yükselen bloklarla kesişiyorlardı.
