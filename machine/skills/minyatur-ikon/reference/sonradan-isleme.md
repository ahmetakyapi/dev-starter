# Sonradan İşleme — Zemin, Kırpma, Eşit Ağırlık, Dışa Aktarım

Modelden gelen PNG bir set değildir: zemini beyaz, nesne kimi zaman küçük
kimi zaman tuvali taşıracak kadar büyük, merkez kaymış. Bu dosya ham PNG'den
projeye girecek dosyalara kadar olan yolu anlatır. Bütün adımlar
`scripts/ikon-kes.mjs` içinde, yalnız node yerleşikleriyle; WebP için tek dış
araç gerekir (§ 5).

## 1. Zemini Silme

Zemin rengi dört köşedeki küçük yamaların ortancasıdır; beyaz olmak zorunda
değil (krem, açık gri de çalışır). Kenardan taşkın doldurma zemine yakın
pikselleri ve renksiz, hafif koyu gölge piksellerini zemin sayar.

| Ayar | Varsayılan | Ne zaman değişir |
|---|---|---|
| `--tolerans` | 14 | Zeminde gürültü ya da JPEG izi varsa 20; çok açık nesne kenarı yeniyorsa 8 |
| `--golge-esik` | 70 | Gri ya da alüminyum gövdeli nesnede `0`: gövde gölge sanılıp silinmesin |
| `--golgesiz` | kapalı | Kalkan (yükselen, zıplayan) hareket kullanılacaksa: gölge CSS'te zemine çizilir (§ 4) |
| `--delik` | kapalı | Kulp içi, lamba kolu altı gibi büyük düz zemin boşlukları saydam olsun |

**Kenar neden temiz:** yarı saydam kenar pikselinin rengi, 3 px içerideki saf
nesne rengiyle zemin rengi arasında bir karışımdır. Betik bu karışımın oranını
alfa olarak çözer ve zemini renkten çıkarır. Hazır "arka plan sil" araçları
kenarı beyazla karışık bırakır; koyu temada ikonun etrafında ince beyaz bir
hale çıkar. `ikon-denetle.mjs` bu haleyi ölçer (kenarın parlaklığı içeridekini
35 birimden çok aşarsa `?`).

**Gölge neden siyah:** modelin çizdiği temas gölgesi beyaz zeminde gridir. Gri
olarak bırakılırsa koyu temada açık bir leke olur. Betik gölgeyi koyuluğu
kadar saydam siyaha çevirir; her zeminde gölge gibi durur.

**Model saydam zemin verdiyse** (dört köşeden üçü saydam) betik zemine
dokunmaz, yalnız kırpar ve ortalar. Kenarı yine önizlemede kontrol et.

## 2. Kırpma ve Eşit Görsel Ağırlık

Nesnenin sınır kutusu alfa ≥ 128 piksellerden alınır (gölge değil nesne
ortalanır), tuvalin ortasına konur ve iki ölçekten küçüğü seçilir:

- uzun kenar iç kutuya sığsın (iç kutu = tuval × (1 − 2 × boşluk), boşluk %10);
- opak alanın karekökü iç kutunun %80'ini geçmesin.

İkinci kural olmasa dolu bir kutu (alet kutusu) ile seyrek bir nesne (masa
lambası) aynı sınır kutusunu alır, kutu yan yana iri görünür. Eşik yanlış
geliyorsa set ortancası denetimi (`?` ±%8) hangi ikonun ayrıldığını söyler;
o ikon yeniden üretilir, eşik sette tek tek değiştirilmez.

## 3. Boylar

| Dosya | Boy | Ne için |
|---|---|---|
| `<ad>.png` | 1024² | Ana kopya; yeniden dışa aktarım ve video karesi. Projeye girmez, `ham/` yanında saklanır |
| `<ad>@1x.png` | `taban` (varsayılan 96) | 1x ekran |
| `<ad>@2x.png` | 2 × `taban` | Retina ve telefon |
| `<ad>.onizleme.png` | 3 × 256 | Beyaz, orta gri, koyu zeminde yan yana; yalnız göz kontrolü |

Gösterim boyu `taban`dır: kartta 64-96 px, sekme şeridinde 40-48 px, boş durumda
96-128 px. 32 px altında ayrıntı gürültüye döner; o boyda lucide çizgi ikonu
kalır (SKILL.md § 1). Küçültme alan ortalamasıyla yapılır, ana kopyadan;
@1x'i @2x'ten türetmek ikinci bir bulanıklık katmanı ekler.

## 4. Gölge: Resimde mi CSS'te mi

| Hareket seti | Gölge | Neden |
|---|---|---|
| Yalnız basış, sallanma, dönme (nesne yerden kalkmaz) | Resimde kalır (varsayılan) | Gölge nesneyle aynı yerde; doğal |
| Zıplama, üzerine gelince yükselme, süzülme | `--golgesiz` + CSS zemin elipsi | Resimdeki gölge nesneyle birlikte havaya kalkar, sahte görünür |

CSS zemin elipsi tokenla çizilir (resim değil arayüz), ayrıntısı `hareket.md` § 2.

## 5. WebP (isteğe bağlı)

Next projesinde gerek yok: `next/image` @2x PNG'den AVIF/WebP'yi kendisi
üretir, manifestte `"bicimler": ["png"]` kalır. Statik site, oyun ya da
Capacitor kabuğunda WebP elle üretilir. Depoda görsel kütüphanesi (sharp vb.)
yok ve bu iş için eklenmez; makinede ne varsa:

```bash
# ffmpeg (alfa korunur)
ffmpeg -y -i zil@2x.png -c:v libwebp -quality 90 -pix_fmt yuva420p zil@2x.webp
# ImageMagick
convert zil@2x.png -quality 90 zil@2x.webp
```

Sonra manifeste `"webp"` eklenir ve `ikon-denetle.mjs` boy ile alfa bayrağını
denetler. Kayıplı WebP'de kenar hafif yumuşar; hale denetimi PNG üzerinde yapılır.

## 6. Klasör Düzeni

```text
tasarim/ikonlar/ham/<ad>.png        ← modelin çıktısı, değişmez
tasarim/ikonlar/ana/<ad>.png        ← 1024² ana kopya + .onizleme.png
public/ikonlar/ikonlar.json         ← manifest (assets/ikonlar.ornek.json kalıbı)
public/ikonlar/<ad>@1x.png, @2x.png ← projeye giren
```

`ham/` ve `ana/` depoda tutulur ama `public/` dışında kalır: ziyaretçiye
1024 px dosya gitmez.
