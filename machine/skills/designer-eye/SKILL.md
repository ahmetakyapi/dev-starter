---
name: designer-eye
description: Bir ekranı gerçek bir ürün tasarımcısı gibi okur, kurar ve eleştirir — kullanıcı burada ne yapmaya çalışıyor, sıradaki tek adım ne, hangi kalıp bu işe uyuyor, neyi çıkarmalı. Sakin tonlarda, net, adım adım yönlendiren ürün ekranları için ölçülü kalıplar (iki tonlu kabuk, liste satırı, özellik paneli, tek soruluk başlangıç, onay kartı, sıradaki adım, sakin görev listesi, bitiş ekranı), tek marka renginden uyumlu palet üreten betik ve kendi ekran görüntüsünü eleştirme döngüsü. "Tasarım yap", "ekran tasarla", "tasarımcı gibi bak", "daha sakin olsun", "daha net olsun", "anlaşılır olsun", "kullanıcıyı yönlendir", "adım adım", "ne yapacağı belli değil", "kalabalık duruyor", "renkler uyumsuz", "büyük ürünler gibi dursun", "kaliteli dursun", "bu projeye uygun tasarım", "tasarım kalıbı öner" dendiğinde ve oturumlu uygulama, panel, kurulum ya da müşteri ekranı kurulmadan önce kullan.
---

# Tasarımcı Gözü — Oku, Karar Ver, Yönlendir, Eleştir

Bir ekran temiz token'larla, doğru boşlukla kurulup yine de işe yaramayabilir:
her şey aynı güçte konuşur, kullanıcı ne yapacağını arar, renk süs için
harcandığından önemli olan yerde bir şey söylemez. Eksik olan bileşen değil,
karardır.

**İlke: her ekran "şimdi ne yapayım?" sorusuna tek ve görünür bir cevap verir;
geri kalan her şey o cevaba yer açmak için sakinleşir.**

Bu skill ne kurulacağına karar verir. Nasıl davranacağı `interaction-craft`,
hareketin duygusu `motion-design`, tanıtım sayfası `design-taste-frontend`,
yön ve palet seçimi `~/dev-starter/knowledge/design-directions.md`.

## 0. Çerçeve

- **Projenin kimliği kazanır.** `docs/DESIGN.md`, tema dosyası ve marka rengi
  varsa kalıp onlara uyarlanır. Kimliği değiştirmek ayrı bir karardır, sorulur.
- **Kalıp kopya değildir.** `reference/patterns.md` ölçü ve gerekçe verir; metin,
  ikon ve içerik ürünün kendi işinden gelir. Aynı kalıbı her projeye taşımak
  da şablondur: iş uymuyorsa kalıbı bırak.
- **Tasarımcı öneri getirir.** Üç seçenek sıralayıp kararı kullanıcıya bırakmaz;
  birini seçer, nedenini tek cümleyle söyler, bedelini de yazar.
- **İstenmeyeni karara katma.** İstekte ya da belgede olmayan özellik, veri, kural ve
  varsayılan değer (hazır saat, "Geri Al", yeni ekran) karara girmez. Gerçekten gerekli
  görünüyorsa ayrı bir "Öneri:" satırı olur; karar onsuz da ayakta durur. Kalıbın istediği
  veri üründe yoksa kalıbın o parçası çıkar, veri uydurulmaz.
- **Buton ancak ürünün yapabildiğini söyler.** İşin son adımı ürünün dışında kalıyorsa (dosya
  indirilir, gönderimi kişi yapar) birincil eylem ürünün yapabildiği son eylemdir; dışarıda
  kalan adım "Sıradaki Adım"da kullanıcıya söylenir, uygulama içi özelliğe çevrilmez.
- **Bugünkü ekranı yalnız bilinenle anlat.** Kaldırılan, geri çekilen ve korunan her parça
  istekte yazar ya da ekranda görülmüştür; renk, ikon, yer tahmin edilmez. Yeni ekranda
  olmasını istemediğin şey "çıkarılan" değildir, gerekiyorsa kararda kural olarak yazılır.
- **Ekran metni de iddiadır.** Hata, ipucu ve bitiş cümlesi ürünün arkada ne yaptığını
  ancak belgede yazıyorsa söyler. Bilinmiyorsa cümle yalnız yapılacak işi söyler:
  "Teslim tarihini seç", "Teslim tarihini seç, kurye ona göre atanır" değil.

## 1. Oku — Kod Yazmadan Önce Beş Satır

```text
Kim, hangi anda     : Bölge sorumlusu, sabah, telefonda, 2 dakikası var
Ne için geldi       : Bugün onay bekleyen siparişleri kapatmak
Şimdi basılacak şey : En eski onayı aç
Karar için gereken  : Kim istedi, tutar, bekleme süresi
Bittiğini nasıl anlar: Liste boşalır, "Bugünlük bu kadar" yazar
```

Bu beş satır, kod yazılacak projede `docs/SCREENS.md`de **ekran künyesi** olur;
sonraki oturum, `frontend` ve Gate ekranı ona göre kurar ve denetler:

```markdown
## Ekran Detayları

### Onaylar (/approvals)
**Kim**: bölge sorumlusu, sabah, telefonda, 2 dakikası var
**Tek İş**: bekleyen siparişleri kapatmak
**Kalıp**: Sade Liste Satırı + Onay Kartı
**Birincil Eylem**: "Siparişi Onayla"
**Sıradaki Adım**: onaylanan satır söner, sıradaki kendiliğinden açılır
**Durumlar**: boş: "Bugünlük bu kadar" · yükleniyor: üç satır iskelet · hata: satırda neden + yeniden dene · bitti: günün özeti
```

`## Ekran Detayları` başlığı şarttır, denetim yalnız onun altını okur. "Sıradaki
Adım" birincil eylemden SONRA ne olacağını söyler.

Beşini ürün belgelerinden ve koddan doldur. Yalnız oradan çıkmayanı sor. "Ne
için geldi" satırında iki fiil varsa ekran ikidir ya da biri ikincildir.

Var olan ekranda önce gerçekten aç ve bak (1440 ve 390). Sonra şunu yaz: göz
ilk nereye gidiyor, oraya mı gitmeliydi?

Var olan durum "var" diye geçilmez. Boş, yükleniyor, hata ve bitti için ekranda ne
yazdığını ve kullanıcının oradan nereye gittiğini yaz. Göremediğini "görmedim" diye
belirt ve neyi sağlaması gerektiğini söyle; görmeden "tamam" deme.

## 2. Karar Ver — İş → Kalıp

| Kullanıcının işi | Kalıp (`reference/patterns.md`) | Yanlış seçim |
|---|---|---|
| Çok kaydın içinden birini bulmak | İki tonlu kabuk + sade liste satırı + cümle gibi süzgeç | Kart ızgarası: taranmaz, kaydırtır |
| Bir kaydı anlayıp karar vermek | İçerik + özellik paneli; karar en altta, yazma alanının üstünde | Modal içinde ayrıntı: bağlam kaybolur |
| Nereden başlayacağını bilmemek | Tek soruluk başlangıç + üç dört hazır öneri | Boş pano ve on kutu |
| Birkaç adımda bir şeyi kurmak | Soldan soru, sağda canlı sonuç; ekran başına tek soru | Uzun tek form |
| Günlere yayılan bir işi bitirmek | Sıradaki adım kartı + sakin görev listesi | Yüzdeli dev ilerleme halkası |
| Bir şeye onay vermek | Onay kartı: ne, sonucu ne, iki buton | "Emin misiniz?" penceresi |
| Gün boyu akan bir kuyruğu eritmek | Sıradaki adım kartı (en uzun bekleyen) + altında iki üç kısa liste | Her satırda dolgulu buton, üstte sayı şeridi |
| Bir durumu izlemek | Üç dört sayı + istisna listesi | Sekiz grafik |
| Aynı kısa işi gün boyu art arda yapmak | Tek soruluk başlangıç: tek alan, sonuç hemen altında, alan yenisine hazır | Sıradaki adım kartı: seçilecek sıra yok, iş elden gelir |
| Arada bir çıktı alıp göndermek | Üç sayı ve istisna: gidecek rakam ve tek eylem; istisna yalnız kuralı varsa | Her gün açılan ekranın köşesinde buton |

Gerekçe işin biçimine dayanır: ne sıklıkta, tek iş mi kuyruk mu, sırayı kim belirliyor.
Ekran bölündüyse her parçanın kalıbı ayrı seçilir ve ayrı gerekçelenir.

Künyedeki **Kalıp** adı `patterns.md` başlıklarından biri ya da Sıradaki Adım, Görev
Listesi, Adım Akışı, Durum Çizgisi, Form, Tanıtım Sayfası olur; hiçbiri değilse
`özel: <neden>`.

Kalıbın yönlendirme tarafı (adım, durum, hata, bitiş) `reference/guidance.md`.

## 3. Kur — Dikkat Bütçesi

Bir ekranda dikkat sınırlıdır; nereye harcandığını sen seçersin.

1. **Bir birincil eylem.** Dolgulu tek buton. İkinci dolgulu buton isteyen
   ekran henüz karar vermemiştir. Buton düz dolguludur ve içeriği kadar
   geniştir; tam genişlik yalnız telefonda ve tek sütunlu dar kartta. Etiketi
   işin adıdır ("Talebi Onayla"), tutar ve kişi adı yanındaki metinde durur. Birincil
   eylem Tek İş'i BİTİREN eylemdir; hazırlık onun içinde olur ya da ondan önce kendiliğinden
   yapılır, bitiren eylem ikincile düşmez. Karar
   çiftinde (Onayla / Reddet) her butonun önünde 16 px ikon olur.
2. **Gezinme geri çekilir.** Menü ve üst çubuk içerikten bir ton soluktur:
   ikon 16 px ve gri, seçili satır yalnız gri zemin. Dikkati hak etmeyen parça
   onu istemez.
3. **Ayrım hissedilir, çizilmez.** Önce boşluk, sonra ton farkı, en son kıl
   çizgi. Satırların arasına çizgi, ikonun arkasına renkli kare koymadan dene.
4. **Doygun renk yalnız anlam taşır.** Durum ikonu, avatar, uyarı. Etiket açık
   tonda, metni aynı ailenin koyusunda. Ekranı griye çevir: hâlâ okunuyorsa doğru.
5. **Hizalama tek çizgi.** Etiketler bir sütunda, değerler bir sütunda; ikonlu
   ve ikonsuz değer aynı yerden başlar.
6. **Hiyerarşi tonla.** Uygulama içinde başlık gövdeden az büyüktür; güçlü,
   gövde ve soluk üç ton yeter. Büyük punto sayı ve tarihe kalır.
7. **Hareket bir soruya cevap verir.** "Nereden geldi, nereye gitti, ne
   değişti?" Cevap vermiyorsa yok. Sık yapılan işlerde (menü, arama, klavye)
   animasyon beklemedir.

Renk için: marka rengi varsa palet göz kararıyla türetilmez. Yoksa projenin var olan
token'ları kalır; yeni projede `signature` paletiyle başla ve bunu teslimde söyle.
Hata ve uyarı rengi betikten değil, şablonun `--danger` / `--warning` token'larından gelir.

```bash
node ~/dev-starter/machine/skills/designer-eye/scripts/calm-palette.mjs --marka "#0f766e" --ad kiyi
# --notr ilik|serin|saf   nötrlerin sıcaklığı (varsayılan saf)
# --sakin                 markanın doygunluğunu da düşürür (kimlik kararı, önce sor)
```

İki temanın palet bloklarını mevcut token adlarıyla basar, eş açıklıkta altı
eşlik rengi türetir ve WCAG oranlarını ölçüp raporlar. Ölçü tutmazsa 1 ile çıkar.

### Varsayılana Düşme

Yön verilmediğinde el şunlara gider. Hiçbiri yasak değildir ama yalnız ürünün
gerekçesi varsa kalır; gerekçeyi yazamıyorsan çıkar:

- krem zemin + serif başlık + kiremit vurgu; ya da koyu zemin + neon mor
- başlıkta tek kelimenin italik ya da degrade yapılması
- 01 / 02 / 03 diye numaralı bölümler, sıra anlam taşımıyorken
- her başlığın üstünde küçük, büyük harfli ya da mono etiket
- her şeyin hap olması; yanıp sönen noktalı rozet
- üç eş kart, her birinde renkli kare içinde ikon
- dört sayılık istatistik şeridi, sayılar doğrulanamıyorken
- her bölümün kaydırınca aynı biçimde aşağıdan gelmesi

### Sade mi, Boş mu

Tanıtım, pano başı, sonuç ve giriş ekranında kalıplar doğru ama akılda bir şey
kalmıyorsa `reference/signature-scene.md`yi oku: ürünün kendi malzemesinden TEK
sahne kurulur, çevresi sakin kalır. "Çok sade" sözünün cevabı kart ve renk değildir.

## 4. Eleştir — Kendi Ekran Görüntüne

Kod bitince ekranı aç, 1440 ve 390'da, iki temada görüntüsünü al ve başka
birinin işi gibi bak. Sırayla sor:

1. **Üç saniye.** Görüntüye kısa bak: ne ekranı, ne yapmam isteniyor? İkisini
   söyleyemiyorsan hiyerarşi kurulmamış.
2. **Çıkarma.** Bir öğeyi sil. Kullanıcı bir şey kaybetti mi? Kaybetmediyse
   silinmiş kalsın. Her turda en az bir aday dene.
3. **Gerçek içerik.** En uzun ad, boş liste, tek kayıt, 1.240 kayıt, geciken
   kayıt. Yalnız güzel veriyle duran ekran bitmemiştir.
4. **Kapalı yol.** Hata alınca, yarıda çıkınca, yetkisi yokken nereye gidiyor?
5. **Ölçü.** `reference/patterns.md`deki sayılar tutuyor mu; gözle değil,
   `getBoundingClientRect` ile.

Sonra makineye sor; gözün alıştığını o yakalar:

```bash
node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs --check          # künye + kod
node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs app components
```

`screen-check` künyenin eksiğini, genel etiketi ("Tamam", "Gönder"), çıkışsız hatayı,
"Emin misiniz?"i, ikinci birincil butonu ve künyede olup kodda olmayan eylemi bulur.
Yerleşimi ve zevki ölçmez; onlar yukarıdaki beş sorudur. Kasıtlı satır: `ekran-ok: <neden>`.

Bulduğunu düzelt, yeniden çek. Düzeltecek bir şey kalmayınca dur; ikinci
turda yalnız zevk değiştiriyorsan zaten bitmiştir.

## 5. Teslim

Dört şey, kısa: **karar** (hangi kalıp, neden, neyden vazgeçildi), **ekran**
(görüntü ya da adres), **sıradaki öneri** (varsa tek), **Doğrulayamadıklarım**
(gerçek cihaz, gerçek veri, ekran okuyucu). Kod dökümü ve seçenek listesi yok.

Bitti: künye yazıldı ve ekranla aynı şeyi söylüyor, `screen-check --check` 0 döndü, ekranda tek birincil eylem var, boş/yükleniyor/hata/
bitiş durumları çizildi, iki genişlik ve iki temada gerçekten bakıldı.

## 6. Kaçınılacak Hatalar

Her düzeltme tarihli tek satırla girer.

- 2026-12-24: önce tek renge boğulan, sonra renksiz ve fikirsiz kalan sayfa; ikisi
  de aynı eksik, ortada ürünün kendi fikri yok (`reference/signature-scene.md`).
- 2026-12-24: sise ve kum dokusuna gömülen sahne "buğulu" bulundu; derinlik düz
  katmandan gelir, kenar nettir.
- 2026-12-21: panel boyunca uzayan, geçişli ve parlak "₺8.900 Onayla" butonu;
  öne çıkarmak için büyütme ve parlatma, çevresini sadeleştir.
- 2026-12-18: telefon maketi içerik kadar uzatıldı, aynı gün geri alındı; bir
  şikâyeti çözerken nesnenin gerçek karşılığını bozma (telefon sabit boydadır,
  uzun içerik içinde kayar).
- 2026-12-15: boyuna uzayan gri kutu, tek hapı taşıyan koca kart; sakinlik boş
  ekran değildir, içerik ekranı doldurur ve yan yana kartlar eş boydadır.
- 2026-12-05: aynı eylem bir yerde siyah bir yerde mavi; birincil eylemin rengi
  bütün üründe tektir.
- 2026-11-28: marka degradesini silip gri ürün diline çevirmek; sakinleştirmek
  kimliği silmek değildir.
