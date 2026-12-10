# Degrade Paletleri

> Kaynak: `packages/@ahmetakyapi/theme/tokens.ts` → `gradientPalettes` (yirmi
> palet) ve `gradientMoods`. CSS karşılığı paket `theme.css`te ve iki
> şablonun `app/globals.css`inde: `--gradient-<ad>` değişkeni, `bg-gradient-<ad>`
> sınıfı. `tests/contract.test.ts` üç dosyanın, bu belgenin ve kontrastın
> ayrışmadığını denetler. Görsel katalog: Storybook → Tema → Degrade Paletleri.
> Eklendi: 30 Kasım 2026.

Bu belge ajanlar ve skill'ler içindir (`/theme`, `/new-project`, `/reference`,
`motion-design`, `frontend` subagent'ı): bir yüzeye degrade seçerken buradan
seç, değeri elle yazma.

## Ne Zaman

- **Kullan:** kapak ve kahraman zemini, vitrin/ürün kartı, OG görseli, blog
  kapağı, boş durum, illüstrasyon ve sahne zemini, büyük sayı kartı süsü.
- **Kullanma:** birincil eylem (o `bg-cta`), marka karosu (`bg-brand`), veri
  serisi (grafik `chart-*`), gövde metni zemini, tekrar eden liste satırı.
- **Ekranda bir tane:** aynı görünümde ikinci bir degrade paleti açma; ikinci
  yüzey gerekiyorsa aynı paletin bir bölümünü (`background-size` +
  `background-position`) kullan.
- **Gökyüzü tonu gerekiyorsa** sekiz sakin ufuk degradesi ayrı aile:
  `bg-horizon-*` (Tema → Ufuk Degradeleri).
- **Köşeden ışıklı yumuşak ağ gerekiyorsa** beş ışıltı degradesi ayrı aile:
  `bg-sheen-*` (aşağıda, Tema → Işıltı Degradeleri).

## Metin Kuralı

Zemin temayla dönmez; metin `text-strong` değil:

| Alan | Alan adı (tokens) | Sınıf |
|---|---|---|
| Büyük başlık (≥ 24 px), orta bölge | `ink` | `light` → `text-horizon-light`, `dark` → `text-horizon-dark` |
| Küçük metin, üst bölge | `inkTop` | aynı eşleme |
| Küçük metin, alt bölge | `inkBottom` | aynı eşleme |

Oranlar ölçülü: başlık orta durakta ≥ 3:1, küçük metin kendi ucunda ≥ 4.5:1.
Küçük metni ortaya koyma.

## Ruh Haline Göre Seçim

| Ruh Hali | Paletler | Nerede |
|---|---|---|
| Gece | Aurora Night, Midnight Bloom | Koyu kahraman, gece modu kapağı, oyun ve müzik |
| Sıcak | Mango Tango, Golden Hour, Coral Reef | Karşılama, yemek, etkinlik, sıcak kampanya |
| Sakin | Sea Glass, Forest Mist | Sağlık, finans, sakin pano kapağı |
| Pastel | Lavender Fields, Cotton Candy | Boş durum, çocuk, sosyal, yumuşak kart |
| Serin | Arctic Ice, Deep Ocean | Teknik kapak, SaaS, hava ve deniz |
| Toprak | Desert Dune | Seyahat, el yapımı, doğa |
| Neon | Neon Lime, Electric Dream | Oyun, kripto, gece etkinliği, dikkat çeken rozet zemini |
| Cesur | Tropical Punch | Kampanya, lansman, festival |
| Nötr | Steel Sky | Kurumsal, belge, sade kapak |
| Zarif | Rosé Gold | Moda, kozmetik, düğün, butik |
| Derin | Cherry Cola | Premium, şarap, gece menüsü |
| Mücevher | Peacock | Lüks, finans, koleksiyon |
| Canlı | Grape Soda | Yaratıcı araç, müzik, enerji |

## Yirmi Palet

Bütün paletler 180°, duraklar 0 / 25 / 50 / 75 / 100 %.

| No | Ad | Sınıf | Ruh Hali | Duraklar | Metin |
|---|---|---|---|---|---|
| 01 | Aurora Night | `bg-gradient-aurora-night` | Gece | `#0B1033` → `#3B1E8A` → `#2E8BC0` → `#4FF0B4` → `#D6FFE9` | light · üst light · alt dark |
| 02 | Mango Tango | `bg-gradient-mango-tango` | Sıcak | `#FFF1B8` → `#FFC24B` → `#FF8A3D` → `#F2545B` → `#8E1F4A` | dark · üst dark · alt light |
| 03 | Golden Hour | `bg-gradient-golden-hour` | Sıcak | `#FFF4D6` → `#FFD98A` → `#F7B045` → `#D9822B` → `#8A4B14` | dark · üst dark · alt light |
| 04 | Sea Glass | `bg-gradient-sea-glass` | Sakin | `#F2FFF9` → `#C7F2E3` → `#8FD9C4` → `#58A7A0` → `#2F5D62` | dark · üst dark · alt light |
| 05 | Forest Mist | `bg-gradient-forest-mist` | Sakin | `#EEF5EC` → `#BFD8B8` → `#7FAF7A` → `#3F7A4A` → `#173D27` | dark · üst dark · alt light |
| 06 | Lavender Fields | `bg-gradient-lavender-fields` | Pastel | `#F6F0FF` → `#DCCBFF` → `#B79CF2` → `#8A6CD1` → `#4B3A8C` | dark · üst dark · alt light |
| 07 | Arctic Ice | `bg-gradient-arctic-ice` | Serin | `#F4FBFF` → `#CFEFFA` → `#93D8EE` → `#4AA8CF` → `#1D5F86` | dark · üst dark · alt light |
| 08 | Coral Reef | `bg-gradient-coral-reef` | Sıcak | `#FFE5D9` → `#FFB4A2` → `#FF6F61` → `#E63E6D` → `#6B1E4F` | dark · üst dark · alt light |
| 09 | Deep Ocean | `bg-gradient-deep-ocean` | Serin | `#E0F7FF` → `#7FD4F5` → `#2A8FD8` → `#1446A0` → `#0A1A4A` | light · üst dark · alt light |
| 10 | Desert Dune | `bg-gradient-desert-dune` | Toprak | `#FBF1E3` → `#EBCB9E` → `#D3A066` → `#A86F3A` → `#5C3A1E` | dark · üst dark · alt light |
| 11 | Cotton Candy | `bg-gradient-cotton-candy` | Pastel | `#FFD6EC` → `#FFB3DE` → `#D6B8FF` → `#A9C8FF` → `#C9F2FF` | dark · üst dark · alt dark |
| 12 | Neon Lime | `bg-gradient-neon-lime` | Neon | `#F6FFD9` → `#D8FF6B` → `#8FE83A` → `#2FB86A` → `#0B5E4A` | dark · üst dark · alt light |
| 13 | Tropical Punch | `bg-gradient-tropical-punch` | Cesur | `#FFE14D` → `#FF9F1C` → `#FF4F79` → `#B5179E` → `#5A189A` | light · üst dark · alt light |
| 14 | Steel Sky | `bg-gradient-steel-sky` | Nötr | `#F1F5F9` → `#CBD5E1` → `#94A3B8` → `#475569` → `#0F172A` | dark · üst dark · alt light |
| 15 | Rosé Gold | `bg-gradient-rose-gold` | Zarif | `#FFF4EC` → `#F8D7C9` → `#E8A598` → `#C27C7E` → `#7A4A57` | dark · üst dark · alt light |
| 16 | Cherry Cola | `bg-gradient-cherry-cola` | Derin | `#FFE4E1` → `#F28B82` → `#C0262E` → `#6E0F1A` → `#2A0A0D` | light · üst dark · alt light |
| 17 | Electric Dream | `bg-gradient-electric-dream` | Neon | `#00F5D4` → `#00BBF9` → `#4361EE` → `#9B5DE5` → `#F15BB5` | light · üst dark · alt dark |
| 18 | Peacock | `bg-gradient-peacock` | Mücevher | `#0B3D2E` → `#0F7B6C` → `#1C9BB8` → `#3E5FD9` → `#2A1E7A` | light · üst light · alt light |
| 19 | Grape Soda | `bg-gradient-grape-soda` | Canlı | `#F3E8FF` → `#C084FC` → `#9333EA` → `#6B21A8` → `#2E1065` | light · üst dark · alt light |
| 20 | Midnight Bloom | `bg-gradient-midnight-bloom` | Gece | `#0A0A1F` → `#2A1650` → `#7B2CBF` → `#E05297` → `#FFC2E0` | light · üst light · alt dark |

## Kullanım

```tsx
// Kahraman: başlık ortada, küçük künye üstte
<section className="bg-gradient-aurora-night text-horizon-light">
  <p className="text-small">Yeni Sürüm</p>           {/* inkTop: light */}
  <h1 className="text-hero font-medium">Gece Gibi Derin</h1>
</section>
```

```css
/* Kendi sınıfınla */
.kapak { background-image: var(--gradient-mango-tango); }
```

```ts
// OG görseli, canvas, e-posta: JS aynası
import { gradientPalettes } from "@ahmetakyapi/theme";
const { value, stops, ink } = gradientPalettes.mangoTango;
```

Projeye ekleme: dev-starter şablonunda hazır. Başka projede
`npm install @ahmetakyapi/theme` ve `app/globals.css`te
`@import "@ahmetakyapi/theme/theme.css";`.

## Işıltı Degradeleri (`bg-sheen-*`)

> Eklendi: 10 Aralık 2026 (Işıltı turu). Kaynak `tokens.ts` → `sheens`;
> CSS `--sheen-<ad>` / `bg-sheen-<ad>`; katalog Storybook → Tema → Işıltı
> Degradeleri; aynılık ve kontrast `tests/contract.test.ts`te.

Yirmi paletin doğrusal beş durağından farklı bir aile: **dört renkli yumuşak
ağ**. Bir köşeden yayılan ışık, ışığın kenarında ince bir kıvrım çizgisi,
karşı köşede koyu ya da serin dip. Düz degradenin "şerit" etkisi yok; yüzey
bir ışık altında duruyormuş gibi okunur.

- **Kullan:** palet ya da marka afişi (`PalettePoster`), vitrin şeridi paneli
  (`ShowcasePanel`), kahraman kartı, OG görseli, blog kapağı, boş durum.
- **Kullanma:** sayfanın tamamı (geniş alanda kıvrım çizgisi büyür ve bulanık
  bir halkaya döner; tam sayfa zemin için `bg-horizon-*` ya da `mesh-gradient`),
  birincil eylem, veri yüzeyi.
- **Yerleşim kuralı:** büyük başlık sol altta, küçük künye sol üstte. Işık
  sol üstten gelir; kıvrım çizgisinin üstüne metin koyma.
- Aynı ekranda en çok bir ışıltı ailesi; vitrin şeridinde 3-4 panel farklı
  ışıltı alabilir (şerit tek "nesne" sayılır), ama yanına ikinci bir degrade
  zemin açılmaz.

| Ad | Sınıf | Ruh Hali | Dört Renk | Başlık · Künye | Nerede |
|---|---|---|---|---|---|
| Kor Akşamı | `bg-sheen-ember` | Sıcak, Gece | `#FFE6D9` `#FF8A6B` `#C85A49` `#5B2E56` | light · dark | Lansman kapağı, etkinlik, sıcak kampanya |
| Sis Sabahı | `bg-sheen-mist` | Sakin, Pastel | `#B9D8FF` `#D8C5FF` `#D8F8E7` `#E6E9F0` | dark · dark | Sağlık, üretkenlik, boş durum |
| Lagün Işıltısı | `bg-sheen-lagoon` | Serin, Derin | `#D7F9EE` `#36D9C6` `#0D7F7B` `#062A4A` | light · dark | SaaS, fintek, teknik kapak |
| Nane Esintisi | `bg-sheen-mint` | Taze | `#E8FFF1` `#B8F2D6` `#3ED3A4` `#0E8F6E` | dark · dark | Finans, sağlık, başarı ekranı |
| Pastel Şafak | `bg-sheen-dawn` | Pastel, Zarif | `#FFE3E8` `#E7D6FF` `#C6CFFF` `#8EB7FF` | dark · dark | Sosyal, kişisel ürün, kozmetik |

```tsx
<PalettePoster background="bg-sheen-lagoon" ink="light" eyebrow="Marka Paleti"
  title={<>Lagün<br />Işıltısı</>} colors={sheens.lagoon.stops.map((value) => ({ value }))} />
```

**Ajan tarifi:** ürün sakin ve açıksa Sis/Nane/Şafak, gece ya da lansman
havasıysa Kor/Lagün. Proje paletinin vurgu rengine en yakın aileyi seç
(mavi vurgu → Sis ya da Lagün, yeşil → Nane, sıcak → Kor). Metin rengi
tablodan; 390 ve 1440 px'te, iki temada ekran görüntüsüyle bak.

## Ajan Tarifi

1. Ürünün ruh halini belirle (ör. "sakin finans" → Sakin), tabloda o satırdan
   bir palet seç; kullanıcı ad verdiyse onu kullan.
2. Sınıfı (`bg-gradient-<ad>`) uygula; metin rengini `ink` / `inkTop` /
   `inkBottom`tan al.
3. Birincil butonu degradenin üstünde de `bg-cta text-on-brand` ya da
   `bg-horizon-light text-horizon-dark` hap olarak bırak.
4. Açık ve koyu temada, 390 ve 1440 px'te ekran görüntüsüyle bak.
