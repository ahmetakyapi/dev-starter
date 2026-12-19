# Tablo — Varsayılan `<table>` Değil, Ürün Gibi Davranan Tablo

Sahibi: veri tablosu; yapışkan başlık ve sabit kolon, sıralama, kolon
genişliği, seçim ve toplu çubuk, satır eylemleri, satır tıklama, klavye
ızgarası, yerinde düzenleme, genişleyen satır, yoğunluk, yükleniyor / boş /
hata / yeniden yükleme. Satırların yer değiştirme hareketi `liste.md`.

## 1. Davranış Föyü

Kod yazmadan her tablo için ~12 satır: kolon genişlikleri ve boşluğu alan
tek kolon; sabitlenen kolonlar; sıralama istemcide mi sunucuda mı ve
varsayılanı; ilk tıklamada yön (metrikte azalan, adda artan); seçim ve toplu
eylemler; satır tıklaması nereye gider; düzenlenen hücreler; genişleyen
satırlar; yoğunluklar; boş, hata ve yeniden yükleme metni. Boş bırakılan
satır kullanıcının fark edeceği varsayılandır.

## 2. Kurallar

- **Genişlik veriden gelmez.** `table-layout: fixed`, kolon başına `<col>`,
  boşluğu tek bir kolon alır, taşan kırpılır. Sayfa değişince kolonlar
  kaymaz.
- **Yapışkan = opak + katmanlı.** Düz hücre < sabit kolon (z 1) < başlık
  (z 2) < sabit köşe (z 3) < katmanlar. Bütün `<thead>` yapışkan, tek tek
  `<th>` değil. `border-collapse: separate; border-spacing: 0` (çökmüş
  kenarlık yapışkan hücrenin arkasında kalır). Gölge yalnız kaydırılınca ve
  ilk 12 px'te kaydırmaya bağlı belirir.
- **Sıralama:** `<th>` içinde gerçek `<button>`; `aria-sort` yalnız sıralı
  başlıkta. Döngü artan → azalan → yok (kaynak sırası). Sayı ve tarih
  `data-value` ile; metin `Intl.Collator("tr-TR", { numeric: true })`
  ("Daire 10", "Daire 9"dan sonra). Eşitler kararlı. **Boş değerler iki yönde
  de en sonda.** Ok ikon değiştirmez, 200 ms'de 180° döner; sıralanmamış
  başlıkta hover'da %40. Satırlar 280 ms `--ease-move` ile kayar.
- **Sıralama DOM değil durumdur:** her yenilemeye, yoklamaya ve canlı
  güncellemeye uygulanır, URL'de durur.
- **Kolon boyutlama:** 8 px tutma alanı, tam boy 2 px kılavuz (120 ms gelir,
  160 ms gider), en az 64 en çok 640 px; çift tık sığdırır; genişlik saklanır
  ve ilk çizimden önce geri yüklenir; Shift + ←/→ 8 px; `role="separator"` +
  `aria-valuenow/min/max`.
- **Seçim:** 40 px kolon, 16 px kutu. Shift-tık aralığı tıklanan kutunun yeni
  durumuna çeker. Tümünü seç bazı satırlar seçiliyken belirsiz (`indeterminate`),
  tıklanınca hepsini seçer. Escape temizler. `aria-selected` + %6 ton + dolu
  kutu (yalnız renk değil). "12 Seçili" sayı durulduktan **400 ms sonra**, bir
  kez okunur.
- **Toplu çubuk** çerçevenin üstünde yüzer, itmez: 240 ms'de 24 px alttan
  gelir, 160 ms'de gider; sayı yuvasının genişliği yumuşak. "Tümünü Seç
  (2.000)" sayfalar arası seçimde eylem sorguya uygulanır.
- **Satır eylemleri** yalnız `@media (hover: hover) and (pointer: fine)`
  içinde gizlenir; `:hover`, `:focus-within` ve seçili satırda görünür;
  kolon genişliği ayrılıdır.
- **Satır tıklaması:** tek devredilmiş işleyici. Hedef `a, button, input,
  label, [data-stop]` içindeyse, metin seçimi varsa ya da işaretçi 4 px'ten
  fazla gittiyse çık. Ana hücrede gerçek `<a>` (⌘-tık yeni sekme). `<tr>`
  `<a>`ya sarılmaz, `user-select: none` yok.
- **Klavye ızgarası** (`role="grid"`) yalnız tam klavyeliyse: tek sekme
  durağı (gezici `tabindex`), oklar, Home/End, Ctrl + Home/End, PgUp/PgDn,
  Enter/F2 düzenle, Escape çık, Boşluk seç. Tek 2 px iç halka hücreyi 120
  ms'de izler, yalnız tuşa basıldıktan sonra. Değilse düz tablo anlamı.
  Salt okunur ağaç tabloda satır odağı (bizim `tree-table`) bilinçli karşı
  karardır.
- **Sayılar** sağa hizalı (başlık dahil), tabular, eşit ondalık, birim
  başlıkta. **Boş değer** soluk "—" + `sr-only` "Değer Yok".
- **Kırpılan metin tooltip'i** yalnız `scrollWidth > clientWidth` iken, 500
  ms sonra (odakta hemen); yerli `title` yok.
- **Yerinde düzenleme** hücrenin üstüne biner, eski değer
  `visibility: hidden` kalır: düzen kaymaz. İyimser, hatada geri alır.
- **Yoğunluk** 32 / 36 / 48 px, metin aynı; 240 ms'de değişir, odaktaki satır
  ekrandaki yerini korur.
- **Durumlar çerçevenin içinde:** başlık hep kalır. 8 iskelet satırı gerçek
  kolonlarda. Boş: ~5 satır boyunda tek satır, neden + sonraki adım. Hata:
  "Tekrar Dene"li satır.
- **Yeniden yükleme tabloyu boşaltmaz:** `aria-busy`, 300 ms sonra 2 px
  ilerleme çizgisi, en az 500 ms. Satırlar anahtarla değişir; seçim, açık
  satır, odak ve kaydırma korunur. Başarısız yenileme eski satırları + hata
  satırını gösterir.
- **Genişleyen satır** ölçülen yüksekliğe: `clamp(220, 180 + .4·h, 360)` ms,
  kapanış 0,7×; sonra `height: auto`. `max-height: 1000px` yok.
- **Büyük veri:** ~300 satırdan sonra sanallaştır (sabit satır boyu, 5-10
  fazladan). **Sayfalama** arama, karşılaştırma ve geri dönme için (yönetim,
  denetim, fatura; 25 / 50 / 100, sayfa URL'de). **Sonsuz kaydırma** akış
  için (kayıt, etkinlik), 1-2 ekran önden yükler, alt bilgi yok. İkisi
  birden asla. `aria-rowcount` / `aria-rowindex`.
- ~600 px altında 3'ten fazla kolon → kart ya da sabit ilk kolon + kaydırma;
  sabit kolonlar genişliğin %40'ını geçmez.

## Kütüphane Ayarı

TanStack Table: `columnResizeMode: "onChange"`, `enableMultiSort: false`,
`sortDescFirst` kolona göre, `getIsSomeRowsSelected()` → `indeterminate`;
TanStack Query `placeholderData: keepPreviousData`.

## Bizde

- `data-table` (sunucu bileşeni): sıralama URL'de, `aria-sort`, sayılar
  sağda + tabular, sabit ilk kolon opak, boşlar sonda, sağ kenar solması.
  Eksik: iki durumlu döngü azalanla başlıyor ve "yok" yok; ok ikon
  değiştiriyor; `border-collapse` + yapışkan kolon; başlık yapışkan değil;
  yeniden yüklemede satırları koruma tarifi yok.
  Sayısal sıralama (`numeric: true`) ve boş hücrede "—" 19 Ara 2026'da geldi.
- `tree-table`: `border-collapse`.
- `channel-matrix`: `border-separate border-spacing-0`, çizgi hücrede
  (yapışkan olay sütunu kaydırınca kenarlığını taşır; 19 Ara 2026).
- `selection-bar`: sayı 400 ms durulduktan sonra okunuyor (19 Ara 2026);
  sayfalar arası "Tümünü Seç" yuvası yok.
- `pagination`: sayfa boyu seçimi ve hafızası yok.

## Doğrula

1. Yatay ve dikey kaydır: başlık ve sabit kolon opak, köşe en üstte, gölge
   yalnız kaydırınca.
2. Sırala: üç tıkla artan → azalan → yok; "Daire 9" "Daire 10"dan önce;
   boşlar iki yönde sonda.
3. Satırda metin seç ve satırdaki butona bas: satır açılmıyor.
4. Sayfa değiştir, yeniden yükle: kolonlar kaymıyor, tablo boşalmıyor.
5. Shift ile 10 satır seç: "10 Seçili" bir kez okunuyor.
