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

Sıra hep aynıdır: **ekranın işi → katalogla eşleme → kod → ekran görüntüsünden
eleştiri**. Katalogda olanı yeniden yazmak hatadır.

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
**Bileşenler**:

| İş / Parça | Katalog Bileşeni | Neden (ve neden komşusu değil) | Durumlar |
|---|---|---|---|
| Onay | `approval-card` | ne ve sonucu yan yana; `confirm` diyaloğu bağlamı örter | dolu, yükleniyor, hata |
| Gecikme özeti | YOK → yeni, katalogda bekleme süresine göre gruplayan parça yok | | boş, dolu |
```

`## Ekran Detayları` başlığı şarttır, denetim yalnız onun altını okur. "Sıradaki
Adım" birincil eylemden SONRA ne olacağını söyler.

Beşini ürün belgelerinden ve koddan doldur. Yalnız oradan çıkmayanı sor. "Ne
için geldi" satırında iki fiil varsa ekran ikidir ya da biri ikincildir.

Var olan ekranda önce gerçekten aç ve bak (390, 834 ve 1440). Sonra şunu yaz: göz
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

### Referans Araştır

Yeni bir ekran türü kurulurken o türden en az üç örneğe bak. Önce katalog (§ 3,
madde 1): uyan hazır örnekler bu üçe sayılır. Biri işe tam uyuyorsa onu kur, web'e
çıkma. Uymuyorsa ya da üçten azsa kalanını ürünün kendi alanından ve komşu alandan
tamamla. Her birinden yalnız **ölçü, yerleşim ve davranış**
alınır: sütun sayısı, yoğunluk, birincil eylemin yeri, genişlik küçülünce ne
olduğu, boş ve hata durumu. Kod, metin, görsel ve marka alınmaz. Referansın adı
ve adresi depoya yazılmaz; yalnız ölçülen karar yazılır. Erişemediysen bunu söyle.

## 3. Katalogla Eşle

Künyedeki her iş ve parça, koddan önce tabloda bir satır olur.

1. **Bütün ekran ya da bölüm:** önce hazır örnekler:
   `grep -i "<iş sözcüğü>" ~/dev-starter/storybook/stories/examples/catalog.ts`
   (`llms.txt`nin örnek bölümü aynı ekranları listeler). Uyan varsa projeye göre iki yol:
   - Projede `components.json` varsa: `npx shadcn@latest add https://dev-starter-storybook.vercel.app/r/<id>.json`.
     Var olan dosyanın üstüne yazmayı sorarsa hayır de, `--overwrite` verme; farkı oku ve elle birleştir.
     Komut `app/dev-starter.css`i de getirir ve oradaki palet projeninkinin önüne geçer: projenin
     kendi rengi varsa o dosyanın en altına `:root:root` içinde `--primary` ailesini yaz (koyu tema ayrı).
   - Yoksa (şablondan açılan proje): `shadcn init` çalıştırma, token dosyanı değiştirir. Aynı satırdaki
     `source.file`ı (yol `~/dev-starter/` köküne göre) oku, göreli ve `@/` import'larıyla birlikte `components/` altına al; eksik kütüphane
     bileşenlerini `add-ui.mjs` ile kur, örnek metni `lib/content.ts`ine kendi metninle yaz. Landing
     şablonunda bölüm çoğu zaman zaten vardır (`components/sections/`): önce oraya bak.
2. **Parça:** `grep -i -B3 "<iş sözcüğü>" ~/dev-starter/snippets/ui/registry.json`
   (ya da `llms.txt`de aynı arama; iki dosya da bütünüyle okunmaz). İki aday
   varsa `~/dev-starter/guides/10-component-library.md` → "Ne Zaman, Ne Zaman Değil".
3. Projenin kendi primitifi varsa hücreye dosya yolu yazılır
   (`components/ui/panel.tsx`).
4. Hiçbiri uymuyorsa `YOK → yeni, <gerekçe>`. "Biraz farklı görünsün" gerekçe
   değildir; token ve prop ile uyarlanır.

`screen-check` tablodaki her adı katalogda arar; uydurulan ad ✗ olur.

## 4. Kur — Dikkat Bütçesi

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
6. **Yazım tek düzen.** Başlık, alt başlık, soru başlığı, boş durum başlığı ve buton Title
   Case ("Kayıtlı Adres Yok"); altındaki açıklama cümledir. İki satırlı başlıkta ikinci satır
   da öyle: "Uygulamana Gereken Her Şey / Fikirden Yayına Kadar".
7. **Hiyerarşi tonla.** Uygulama içinde başlık gövdeden az büyüktür; güçlü,
   gövde ve soluk üç ton yeter. Büyük punto sayı ve tarihe kalır.
8. **Hareket bir soruya cevap verir.** "Nereden geldi, nereye gitti, ne
   değişti?" Cevap vermiyorsa yok. Sık yapılan işlerde (menü, arama, klavye)
   animasyon beklemedir.
9. **Görünen her denetim çalışır.** Örnek ekranda da: menü satırı bir sayfa açar, süzgeç
   süzer, düğme bir şeyi değiştirir. Çalışmayacak düğme çizilmez; ürün parçası
   maketse `inert` olur, tıklanır gibi durmaz.
10. **Sahnenin üstünde eylem nötrdür.** Zemin tam ekran resim ya da güçlü bir renkse
   birincil eylem beyaz dolgu ve koyu yazı, ikincil cam çerçeve; marka rengi sahneyle
   kavga eder, palet değişince de bozulur. Zeminin kendi rengi varsa (krem, kum) eylem
   mürekkep olur. Yazı, resmin en açık yerinde de 4,5:1 tutar: örtü yazının altına konur.

Renk için: marka rengi varsa palet göz kararıyla türetilmez. Yoksa projenin var olan
token'ları kalır; yeni projede palet ürün türüne göre seçilir (`~/dev-starter/guides/00-brand-identity.md` § 2);
seçilmemişse öner, nedenini teslimde söyle.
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

## 5. Eleştir — Kendi Ekran Görüntüne

Kod bitince ekranı aç, 390, 834 ve 1440'ta, iki temada görüntüsünü al (altı
görüntü) ve başka birinin işi gibi bak. Kenar çubuğu olan ekrana bir de 1024'te
bak: içeriğe 768 px kalır, `lg:` ızgarası orada sıkışır (`@container` kullan). Önce ekranın işi yapılıyor mu, sonra
işçilik. Sırayla sor:

1. **Üç saniye.** Görüntüye kısa bak: ne ekranı, ne yapmam isteniyor? İkisini
   söyleyemiyorsan hiyerarşi kurulmamış.
2. **Çıkarma.** Bir öğeyi sil. Kullanıcı bir şey kaybetti mi? Kaybetmediyse
   silinmiş kalsın. Her turda en az bir aday dene; önce tekrar eden bilgiye,
   olağan durumun rozetine ve etiketi tekrarlayan açıklamaya bak
   (`~/dev-starter/guides/05-components.md` § 9).
3. **Gerçek içerik.** En uzun ad, boş liste, tek kayıt, 1.240 kayıt, geciken
   kayıt. Yalnız güzel veriyle duran ekran bitmemiştir.
4. **Kapalı yol.** Hata alınca, yarıda çıkınca, yetkisi yokken nereye gidiyor?
5. **Ölçü.** `reference/patterns.md`deki sayılar tutuyor mu; gözle değil,
   `getBoundingClientRect` ile.

Sonra makineye sor; gözün alıştığını o yakalar:

```bash
node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs --check          # künye + kod (küçük düzeltmede --changed ekle)
node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs app components
```

`screen-check` künyenin eksiğini, genel etiketi ("Tamam", "Gönder"), çıkışsız hatayı,
"Emin misiniz?"i, ikinci birincil butonu ve künyede olup kodda olmayan eylemi bulur.
Eşleme tablosunda katalogda olmayan bileşen adını da bulur.
Yerleşimi ve zevki ölçmez; onlar yukarıdaki beş sorudur. Kasıtlı satır: `ekran-ok: <neden>`.

Bulduğunu düzelt, yeniden çek. Düzeltecek bir şey kalmayınca dur; ikinci
turda yalnız zevk değiştiriyorsan zaten bitmiştir.

## 6. Teslim

Dört şey, kısa: **karar** (hangi kalıp, neden, neyden vazgeçildi), **ekran**
(görüntü ya da adres), **sıradaki öneri** (varsa tek), **Doğrulayamadıklarım**
(gerçek cihaz, gerçek veri, ekran okuyucu). Kod dökümü ve seçenek listesi yok.

Bitti: künye yazıldı ve ekranla aynı şeyi söylüyor, `screen-check --check` 0 döndü, ekranda tek birincil eylem var, boş/yükleniyor/hata/
bitiş durumları çizildi, eşleme tablosu ekranla aynı, üç genişlik ve iki temada gerçekten bakıldı.

## 7. Kaçınılacak Hatalar

Her düzeltme tarihli tek satırla girer.

- 2026-12-29: vitrindeki ürün ekranı çerçevesiz bir resim gibi duruyordu; pencere ya da
  cihaz çerçevesi ver, geçiş çubuğunda yalnız ad değil küçük resim göster.
- 2026-12-29: sayı şeridinin ilk ölçüsü iki satır boyunca uzayıp altı boş kaldı, yanındaki
  hücre de aynı sayıyı tekrar etti; ilk ölçü ötekilerle eş hücrede durur, yalnız altını
  dolduran bir dağılımı varsa uzar, bir sayı şeritte bir kez yazar.
- 2026-12-29: küçük parça koca telefon maketinde yarım ekran duruyordu; içeriği ekranı
  doldurmayan örnek telefonsuz, kendi boyunda gösterilir.
- 2026-12-29: gerçek bir nesneyi satan sayfada düz vektör çizim zayıf kaldı; ürün ve manzara
  gerçekçi görsel ister, yanına satın alma kararını veren bilgi (süre, iade, garanti) konur.
- 2026-12-26: resmi başka markaya da uyan tanıtım sayfası; ürünün kendi nesnesini çiz
  (kargoda paket, otelde oda) ve ziyaretçiye ürünü anlatan TEK bir şey denet. Uygulama
  ekranında sahne yok: orada aynı ilke, birbirini açıklayan sayılar demektir.
- 2026-12-26: gün batımı sahnesinin üstünde mavi buton, krem zeminde mavi ışıma;
  eylem ve ışık zeminin renk ailesinden gelir.
- 2026-12-26: kayıttaki notta "15.00 sonrası" yazarken 11.00 önerildi; ekranın bildiği
  kısıt öneriyi süzer ya da uymayan seçeneğin yanında yazar.
- 2026-12-26: basınca hiçbir şey yapmayan menü, süzgeç ve düğme; örnek de çalışır.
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
