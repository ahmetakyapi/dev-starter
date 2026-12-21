---
name: miniature-icons
description: Görsel modelle tutarlı bir 3B nesne ikonu seti üretir ve arayüze oturtur — onaylı stil çapası, paletten gelen tek istem şablonu, köşe pikselinden zemin silme (beyaz hale bırakmadan), kırpma, eşit tuval ve eşit görsel ağırlık, @1x/@2x PNG (isteğe bağlı WebP), ölçülmüş basış/üzerine gelme/sallanma/zıplama/dönme hareketleri, hareket azaltma, dekoratif alt. Özellik kartı, sekme şeridi, kategori rayı, onboarding adımı, fiyat kartı ya da boş durum için lucide çizgi ikonu yerine "3B ikon", "minyatür ikon", "nesne ikonu", "dokunsal ikon", "oyuncak gibi ikon", "emoji gibi ikon" istendiğinde ve "ikonlar birbirine benzemiyor", "her ikon başka açıdan", "biri büyük biri küçük duruyor", "koyu temada beyaz kenar var", "arka planı silince kenar kirli", "ikonlar cansız, dokununca bir şey olsun" dendiğinde kullan.
---

# Minyatür İkon — Set Olan 3B Nesne İkonları

Görsel modelden tek tek istenen ikonlar set olmaz: biri soldan biri yukarıdan
bakar, biri parlak plastik biri seramik, biri tuvali taşırır biri ortada
küçük kalır; hazır araçla silinen zemin koyu temada her ikonun etrafında ince
beyaz bir çizgi bırakır. Yan yana konunca şerit dağılır ve dokununca hiçbiri
bir şey yapmaz.

**İlke: önce nesneyi seç, sonra bir ikonu onaylat, kalan her ikonu o çapaya
karşı üret, hepsini aynı kesimden geçir, her birine nesnenin kendi tek
hareketini ver.**

Bu skill raster nesne ikonunu yönetir. Arayüz çizgi ikonu (16-24 px, lucide,
`snippets/ui/icon.tsx`) ve parça + kalınlıktan çizilen SVG sahne sanatı ayrı
işlerdir; hareketin genel süre ve eğri kuralları `interaction-craft` § 2 ile
`guides/04-motion.md`dedir, burada yalnız ikona özgü sayılar durur.

## 0. Değiştirilemez Çerçeve

- **Projenin kayıtlı kararı kazanır.** `docs/DESIGN.md` ya da seçili yönün
  hareket tablosu (ör. `sakin-akis`: basma 150 ms, .97-.98) bu skill'deki sayıyla
  çelişirse proje kalır; fark raporda "karar Ahmet'in" diye durur.
- **Çapa onaysız set üretilmez.** Bir ikon kuruşlarla üretilir, yanlış çapa
  bütün seti yanlış yapar; ikinci ikon Ahmet "bu" demeden istenmez.
- **İkonda yazı, rakam, logo yok.** Model tuşa rakam, kadrana sayı basar; varsa
  yeniden üretilir. Başka bir ürünün ikonu ya da markası istemde anılmaz.
- **Resim renkleri sanattır, çevresi tokendir.** PNG'nin içindeki renkler
  token kuralının dışında (`knowledge/decisions.md` → illüstrasyon istisnası);
  karo, zemin gölgesi, odak halkası ve metin tokenla.
- **Yalnız `transform` ve `opacity`.** Nesne katı bir cisimdir: ezilme-uzama
  yok, en çok bir küçük aşım, ölçek .97'nin altına inmez.
- **Bağımlılık eklenmez.** Betikler yalnız node yerleşikleriyle çalışır; WebP
  için makinede ffmpeg ya da ImageMagick (`reference/post-processing.md` § 5).

## 1. Ne Zaman — Ne Zaman Değil

| Durum | Karar |
|---|---|
| Özellik kartı, onboarding adımı, fiyat kartı (64-96 px) | Uygun; kart başına bir ikon, set olarak |
| Sekme şeridi, kategori rayı (40-48 px) | Uygun; siluetler ayrışmalı, `taban` 48 |
| Boş durum (96-128 px), yeni bölüm girişi | Uygun; tek ikon, isterse `suzul` |
| Menü satırı, buton içi, tablo, form, 32 px altı | Lucide; minyatür ikon bu boyda gürültüdür |
| Yön `editoryal`, `notr-masa`, `sakin-akis` boş durum | Yön çizimi yasaklıyor (`design-directions.md`); tipografik boş durum kalır |
| Yönetim paneli, veri yoğun ekran | Lucide; dikkat veriye kalır |
| Tek bir ikon lazım, set değil | Yine çapa adımından geç; ileride ikincisi gelince aynı dilde durur |

## 2. İş Akışı

### 2.1 Föy — Üretimden Önce

Kod ya da istem yazmadan önce manifesti doldur (`assets/icons.example.json`
kalıbı): her ikon için `ad` (dosya adı, küçük harf ve tire), `nesne` (2-8 sade
kelime, yalnız nesne), `anlam` (arayüzde yanındaki metin), `eylem`
(§ 7). Çapa olacak ikonu `capa` alanına yaz: birkaç malzemeli, üç çeyrek
açıdan net okunan bir nesne (film makinesi, masa telefonu) en iyi çapadır.
Paleti ve vurgu hex'ini de yaz; istem oradan beslenir.

```bash
node ~/dev-starter/machine/skills/miniature-icons/scripts/check-icons.mjs ikonlar.json --yalniz-liste
```

Liste denetimi yazı/marka isteyen, iki nesne ya da stil kelimesi içeren,
dosya adına uymayan, ikinci kez süzülen satırı yakalar. Nesne seçiminin
kuralları (fikir değil nesne, tek nesne, kompakt sürüm, ayrı siluet,
hareket edebilen nesne): `reference/prompt-template.md` § 5.

### 2.2 Çapa — Ahmet Onaylar

1. Şablonun gövdesi (`reference/prompt-template.md` § 1), çapa nesnesi ve
   paletten gelen renk yuvalarıyla, referanssız üretilir.
2. Ham PNG kesilir (§ 2.4) ve önizleme (`<ad>.onizleme.png`: beyaz, gri, koyu)
   Ahmet'e gösterilir. Sorulan tek şey: "Setin tamamı bu açı, ışık, malzeme ve
   sıcaklıkta olacak; bu mu?"
3. "Hayır" ise ne değişeceği istemin gövdesine yazılır (manifestteki nesneye
   değil) ve çapa yeniden üretilir. Onaylanan çapa `ham/` içinde değişmez durur.

### 2.3 Set — Çapaya Karşı

Her ikon şablon gövdesi + çapa cümlesi (`reference/prompt-template.md` § 2) +
çapa PNG'si referans olarak üretilir. Çapanın nesnesi yeni ikona sızarsa
(kadranlı bir film makinesi "saat" diye gelirse) önce çapa cümlesinin
istemde olduğu kontrol edilir; sonra o ikona onaylı başka bir ikon yedek
referans verilir (`yedekReferans`, setin tamamında en çok bir: ikiden çok
referans seti iki çapaya böler).

Görsel üretim aracı oturumda yoksa istemler hazırlanır, Ahmet'e verilir,
ham dosyalar `ham/<ad>.png` olarak geri gelince § 2.4'ten devam edilir.

### 2.4 Kes, Ortala, Dışa Aktar

```bash
node ~/dev-starter/machine/skills/miniature-icons/scripts/cut-icons.mjs ham/*.png --cikti ana/ --taban 96 --onizleme
# gri ya da alüminyum gövdeli nesne:  --golge-esik 0
# zıplayan, yükselen hareket:          --golgesiz   (gölge CSS'te, reference/motion.md § 2)
# kulp içi boşluk saydam olsun:        --delik
```

Çıktı: `ana/<ad>.png` (1024² ana kopya), `<ad>@1x.png` ve `<ad>@2x.png`
(`public/ikonlar/`e taşınır), `<ad>.onizleme.png`. Yöntem, ayarlar, boy
tablosu ve WebP: `reference/post-processing.md`.

### 2.5 Seti Denetle

```bash
node ~/dev-starter/machine/skills/miniature-icons/scripts/check-icons.mjs public/ikonlar/ikonlar.json --check
```

Sonra önizlemelere ve ikonları gösterim boyunda yan yana koyan sayfaya bak
(§ 8). `?` bulgusu göz ister, `✗` kesin hatadır; düzeltme çoğu zaman yeniden
üretmektir, eşik değiştirmek değil. Bir resim kuruşlar tutar, yanlışı seti bozar.

### 2.6 Arayüze Oturt

Kabuk, CSS ve `motion/react` bileşeni `reference/motion.md`de. Önce CSS
(basış ve üzerine gelme için yeter), tek seferlik eylem ve seçili hal için
`motion/react`. Hareket kabukta olur, `img` sabit kalır.

## 3. Görünüm — Her İkonun Tutulduğu Ölçü

| Özellik | Kural |
|---|---|
| Nesne | Elde tutulabilecek tek gerçek nesne, anlamı için seçilmiş; sembol, sahne, karakter değil |
| Açı | Üç çeyrek, önden-soldan, hafif yukarıdan; setin hepsinde aynı. Düz nesneler (kart, hesap makinesi) aynı yöne geriye yatar |
| Oran | Minyatür ve tıknaz: kalın duvar, iri düğme, yumuşak yuvarlatılmış kenar; ince ve kırılgan parça yok |
| Malzeme | Nesne neden yapılmışsa: mat plastik, fırçalanmış metal, seramik, deri, ahşap; oyuncak parlaklığı yok |
| Renk | Palete göre sıcak ya da serin nötr gövde + en çok bir vurgu parçası (`reference/prompt-template.md` § 4) |
| Işık | Sol üstten yumuşak stüdyo ışığı; tek temas gölgesi |
| Zemin | Üretimde düz beyaz, kesimden sonra saydam |
| Ayrıntı | İnce ama sakin; yazı, rakam, logo hiçbir yerde |

## 4. Erişilebilirlik

- **Yanında metin varsa `alt=""`.** Kart başlığı, sekme adı ya da boş durum
  cümlesi zaten anlamı söylüyor; ekran okuyucu "zil" demesin. Neredeyse her
  kullanım budur.
- **İkon tek başına anlam taşıyorsa** (yalnız ikonlu sekme; kaçınılır) `alt`
  nesneyi değil anlamı söyler: `alt="Hizmetler"`, `alt="zil"` değil. Daha iyisi
  görünür etiket ya da `aria-label` taşıyan buton + `alt=""`.
- **Dokunma hedefi** ikon değil kart ya da sekmedir; 44 × 44 px (interaction-craft § 2).
- **Kontrast:** ikon metin değildir, kontrast oranı aranmaz; ama seçili/seçilmemiş
  farkı yalnız ikonun hareketiyle anlatılmaz, metin ağırlığı ya da gösterge de değişir.
- **`draggable={false}`**: masaüstünde sürüklenen hayalet resim karttaki tıklamayı bozar.

## 5. İki Tema

İkon iki temada aynı dosyadır; koyu tema için ayrı üretim yapılmaz. Koyu
zeminde parlama, dış çizgi ya da renkli hale eklenmez. Zemin gölgesi koyuda
zor görünür; bu doğrudur, güçlendirilmez. Önizlemenin koyu panelinde beyaz
kenar, gri kutu ya da delik varsa sorun kesimdedir (§ 9).

## 6. Hareket Azaltma

Hareket azaltma hareketi kaldırır, durumu değil (interaction-craft § 0):
basış ve üzerine gelme opaklığa ya da hiçliğe iner, tek seferlik eylem
oynamaz, `don` seçili halin son karesini anında gösterir, `suzul` durur.
CSS sorgusu JS'te oynayan animasyonu durdurmaz; `motion/react` tarafında
`useReducedMotion()` ayrıca okunur (bileşen `reference/motion.md` § 3).

## 7. Hareket Sayıları

Her ikonun tek bir eylemi olur ve o nesnenin kendi eylemidir. Basış ve
üzerine gelme her ikonda ortaktır; tablonun altındaki eylemler manifestteki
`eylem` alanıyla seçilir. Değerler ikon yüksekliğinin yüzdesi ya da derecedir.

| An | Ne olur | Süre ve eğri | Uyar |
|---|---|---|---|
| Basış (iniş) | ikon `y +3%`, ölçek .97; kart .98 | 100 ms | Her ikon |
| Basış (dönüş) | dinlenmeye; en çok bir aşım, ≤ %1, yalnız ikonda | ~220 ms, `--ease-brand` ya da yay | Her ikon |
| Üzerine gelme | `y −4%`; zemin gölgesi .85 ölçek, opaklık .7 | giriş 240 ms `--ease-brand`, çıkış %55 (~130 ms) | Yalnız `(hover: hover)` |
| `bas` (dokunuş, klavye) | basışın aynısı, kodla | 320 ms toplam | Zil, düğme, hesap makinesi, film makinesi |
| `sallan` | tabandan 6° → −4° → 2° → 0 | 600 ms, `--ease-move` | Çalar saat, zil, telefon |
| `zipla` | `y −6%` → 0 → `+0.6%` (oturma) → 0 | 520 ms, `--ease-move` | Valiz, kutu, çaydanlık |
| `don` (seçilme) | `rotateY −18°` → 0, perspektif 600 px, aşım yok; seçili kaldıkça son karede | 420 ms, `--ease-brand` | Ev, bina, sekme ikonu |
| `suzul` (bekleme) | `y −2%` → 0, döngü | 3200 ms, `--ease-move` | Boş durum; ekranda tek ikon |
| Hareket azaltma | yalnız opaklık ya da hiçbiri; seçili son hal anında | 150 ms giriş, 100 ms çıkış | Hepsi |

- Dönme ve basma merkezi nesnenin bastığı yer: `transform-origin: 50% 90%`.
- Dokunuş eylemi dinlenmeye döner; seçili hal son karesini tutar.
- Bir satırda ya da ızgarada en çok bir ikon aynı anda kendiliğinden oynar.
  Eylemler kademeyle sırayla oynatılmaz: interaction-craft § 2 kademe tavanı
  240 ms, sekiz ikonluk şerit bunu aşar ve vitrin gibi durur.
- Süreler interaction-craft § 2 ile aynı kaynaktan: basış 100/~220, çıkış %55,
  hareket azaltma yedeği 150/100. Değişirse orada değişir, burada izlenir.

## 8. Doğrula

- **Betik:** `check-icons.mjs <manifest> --check` temiz; `?` bulgularının her
  biri gözle bakılıp ya kabul ya düzeltilmiş.
- **Üç zemin:** her `<ad>.onizleme.png`de beyaz, gri ve koyu panelde kenar
  temiz, gri kutu yok, açık parçalarda delik yok, gölge yalnız nesnenin altında.
- **Gösterim boyu:** seti gerçek boyunda (48 ve 96 px) yan yana koy; her siluet
  tanınıyor, komşusundan ayrışıyor, hiçbiri ötekilerden iri ya da küçük durmuyor.
- **Çapa kıyası:** her ikonun açısı, ışık yönü, malzemesi ve sıcaklığı çapayla
  aynı; çapanın nesnesi hiçbir ikona sızmamış.
- **Yazı taraması:** her ikonu 1024 px'te büyütüp tuş, kadran, ekran, etiket
  üzerinde harf ya da rakam ara.
- **Hareket:** her eylemi `0 / 25 / 50 / 75 / 100 %` anlarında dondur
  (`Animation.currentTime`, motion'da `animate(...).time`); son kare dinlenme
  haliyle aynı, kart kenarı kaymıyor. Basışı 50 ms arayla on kez yap: kuyruk,
  zıplama, takılı kalan hal yok.
- **Dokunmatik:** 390 px ve dokunma öykünmesinde üzerine gelme hali takılmıyor.
- **Hareket azaltma** açık ve kapalı ayrı ayrı; seçili hal azaltmada da görünüyor.
- **Ağ:** sayfaya giden ikonlar @1x/@2x; 1024 px ana kopya `public/` dışında.
- Bitti raporu **"Doğrulayamadıklarım"** satırıyla biter: gerçek telefon,
  Safari, ekran okuyucu, görsel modelin kendisi (oturumda yoksa) gibi bakılamayan
  her şey adıyla yazılır. Görmediğini geçti sayma, çünkü rapor Ahmet'in "bitti"
  kararına girdi oluyor.

## 9. Sık Sorunlar

| Belirti | Neden | Ne yapılır |
|---|---|---|
| Koyu temada ince beyaz kenar | Zemin hazır araçla silinmiş, kenar zeminle karışık | Ham dosyadan `cut-icons.mjs` ile yeniden kes |
| Gri gövdenin bir kısmı saydam | Gövde gölge sanıldı | `--golge-esik 0` |
| Beyaz ya da çok açık nesnenin kenarı yenmiş | Nesne ile zemin arasında belirgin sınır yok | `--tolerans 8`; olmazsa vurgu parçası koyu bir nesne seç |
| Kulp içi beyaz kaldı | İç boşluk kenara bağlı değil | `--delik` |
| Zıplarken gölge de havalanıyor | Gölge resimde | `--golgesiz` + CSS zemin elipsi |
| Biri ötekilerden iri | Model farklı çerçevelemiş | Önce yeniden üret; eşik sette değiştirilmez |
| Rakam ya da harf var | Model nesneye yazı ekledi | Nesneyi "boş tuşlu", "çentikli kadranlı" diye yeniden yaz |
| Yeni ikon çapanın nesnesine benziyor | Çapa cümlesi eksik ya da yetmedi | Cümleyi kontrol et, sonra tek yedek referans |

## 10. Kaçınılacak Hatalar

Her düzeltme tarihli tek satırla girer.

- 2026-12-19: dış kaynaktaki basış süresi (900 ms yay) kendi tablomuzla
  çelişiyordu; interaction-craft § 2'nin 100/~220 ms'si alındı, dış sayı değil.
- 2026-12-19: kenar alfası zeminden uzaklık rampasıyla hesaplanınca doygun
  renkli nesnede kenar tam opak kalıp beyaz hale bırakıyordu; alfa, içerideki
  saf renge göre izdüşümle çözülür (`cut-icons.mjs --self-test` "hale yok").
