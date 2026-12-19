# İstem Şablonu — Minyatür Nesne İkonu

Görsel modeli İngilizce istemde en tutarlı sonucu veriyor; bu yüzden istem
İngilizce, açıklaması Türkçe. Şablon tek yerde durur: setteki her ikon aynı
metni alır, yalnız `[OBJECT]` ve renk yuvaları değişir. Stil kelimesi
manifestteki `nesne` alanına yazılmaz (`ikon-denetle.mjs` yakalar), çünkü iki
yerde duran stil kelimesi ikonları birbirinden uzaklaştırır.

## 1. Gövde

```text
A single miniature product model of a [OBJECT], shown as a rendered 3D icon.
Form: compact and slightly chunky, thick walls, generous rounded edges, oversized
knobs and buttons, nothing thin or fragile.
Camera: three-quarter view from the front left, slightly above, the same angle as
a product shot on a turntable; the whole object in frame with empty space around it.
Materials: what the real object is made of (matte plastic, brushed metal, ceramic,
leather, wood), with fine true-to-life texture and soft satin highlights; no toy gloss.
Colour: quiet [NEUTRAL] body tones; at most one accent part in a colour close to
[ACCENT_HEX]; no other saturated colour.
Light: soft, even studio light from the upper left, gentle falloff, a faint contact
shadow directly under the object and nothing else.
Background: plain flat white, edge to edge, no gradient, no floor line, no vignette.
Detail: precise but calm (seams, grilles, knurling, stitching). Absolutely no text,
letters, numbers, logos, labels or brand marks anywhere on the object.
```

## 2. Çapa Cümlesi (çapa onaylandıktan sonraki her ikon)

Çapa PNG'si referans olarak eklenir ve gövdenin sonuna şu cümle girer:

```text
The attached image is a style reference only: match its camera angle, lighting,
materials, colour temperature and level of detail. Do not draw the object in the
reference. The object in this image must be a [OBJECT].
```

Bu cümle yazılmazsa model referanstaki nesneyi yeniden çizer (kamera istenmiş
gibi bir saat). Nesne yine sızarsa o ikona yalnız bir kez, onaylı başka bir
ikon yedek referans olarak verilir (`yedekReferans`, setin tamamında en çok bir).

## 3. Gerçek Ürün Fotoğrafı (isteğe bağlı)

Müşterinin kendi ürünü, binası ya da nesnesi varsa fotoğraf ikinci referans olur:

```text
A second attached photo shows the real object: follow its proportions and layout,
but reinterpret it in the miniature style of the style reference. Do not copy logos
or printed text from the photo.
```

## 4. Renk Yuvaları — Paletten

İkon PNG'si resimdir, arayüz rengi değildir (`knowledge/decisions.md` →
illüstrasyon istisnası: sınır arayüz ile resim arasında çizilir). Yine de set
ürünün paletinden gelir, yoksa ikon başka bir markanın sitesinden alınmış gibi
durur.

| Palet ailesi (`guides/00` § 2) | `[NEUTRAL]` | `[ACCENT_HEX]` |
|---|---|---|
| `signature`, `cobalt`, `iris`, `violet` | cool off-white, light stone grey, brushed aluminium | paletin açık tema `--primary` değeri (`signature` `#0d74c4`) |
| `ember`, `tangerine`, `rose`, `ruby` | warm cream, oat, light walnut | açık tema `--primary` (`tangerine` `#c2410c`) |
| `verdant`, `jade` | natural linen, pale sage grey, light oak | açık tema `--primary` (`jade` `#047857`) |
| Proje kendi temasında (Açılış Zili, Mimio…) | tema belgesindeki zemin sıcaklığı | tema belgesindeki vurgu |

Vurgu bir parça olur (bir tuş, bir kapak, bir tutamak), gövde olmaz. Gövde
vurgu rengine boyanırsa set ekranda bir rozet yığını gibi okunur ve birincil
butonla yarışır.

## 5. Nesne Seçimi — Üretimden Önce

Kalitenin çoğu burada kararlaşır.

- **Fikir değil nesne.** "Hizmetler" bir masa zili, "Mesajlar" bir masa
  telefonu, "Ayarlar" bir alet kutusu. Etiketsiz anlaşılmıyorsa başka nesne.
- **Sembol değil ürün.** Ok, onay işareti, havada süzülen dişli, insan, sahne yok.
- **Tek nesne.** "Çaydanlık ve fincan" iki küçük şey üretir. Bağlam nesnenin kendi
  ayrıntısına girer: valizde bir etiket, evde yanan bir pencere.
- **Kompakt sürüm.** Ayaklı vantilatör değil masa vantilatörü; kare tuvali
  doldurur ve 48 px'te okunur.
- **Ayrı siluet.** Sette iki ikon aynı siluette olmaz: radyo ile ekmek kızartma
  makinesi ikisi de yuvarlak kutu, biri anteniyle ya da kulpuyla ayrışır.
- **Hareket edebilen nesne.** Zil basılır, saat sallanır, valiz zıplar, ev döner
  (SKILL.md § 7 eylem tablosu).
- **Yazı isteyen nesneden kaç.** Hesap makinesi "boş yuvarlak tuşlu", saat
  "yalnız çentikli kadranlı" yazılır; model aksi halde rakam basar.

## 6. Üretim Ayarları

- Kare, 1024 px ya da üstü, en yüksek kalite. Saydam zemin seçeneği varsa
  kapalı tut: beyaz zemin + `ikon-kes.mjs` kenarı daha temiz verir, model saydamlığı
  çoğu zaman açık bir saçakla bırakır.
- Anahtar ortam değişkeninden okunur, istemin ya da betiğin içine yazılmaz,
  çıktıya basılmaz.
- Ham dosyalar `ham/<ad>.png` adıyla saklanır; yeniden kesim ham dosyadan yapılır,
  kesilmiş dosyadan yapılmaz (her kesim kenarı biraz daha yer).
