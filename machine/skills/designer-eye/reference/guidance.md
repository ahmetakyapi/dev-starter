# Yönlendirme — Kullanıcıyı Doğru Adıma Götürmek

**İlke: kullanıcı planı ezberlemez; ekran ona sıradaki adımı söyler, kalanı
sakince gösterir, yanlış yola sapınca nasıl döneceğini yazar.**

## 1. Hangi Biçim

| Durum | Biçim | Bizde |
|---|---|---|
| Tek oturuşta, sırası zorunlu, 2–7 karar | Adım akışı: ekran başına tek soru | `step-flow`, `stepper` |
| Günlere yayılan, sırası esnek, 5+ iş | Sıradaki adım kartı + görev listesi | `setup-card`, `task-list`, `phase-checklist` |
| Kullanıcı yalnız bekliyor (kargo, başvuru) | Durum çizgisi: geçti, şimdi, sonra | `stage-flow`, `timeline`, `step-rail` |
| Ürünü tanıtmak | Gerektiği yerde tek ipucu; tur değil | `empty-state`, yenilik kartı |

Yedi adımı geçen akış ya bölünür ya da görev listesine döner. Bir karar bir
varsayılanla geçilebiliyorsa adım değildir: varsayılanı koy, sonradan
değiştirilebildiğini söyle.

## 2. Sıradaki Adım

- Ekranda bir tane, en üstte, listedekinden belirgin büyük.
- Üç parça: fiille başlayan ad ("Elektriği Üzerine Al"), neden şimdi ("Taşınmadan
  en az 3 gün önce gerekir"), tahmini süre. Neden ve süre biliniyorsa yazılır, uydurulmaz.
- Buton işin adını taşır: "Başvuruyu Aç". Adım akışında ara buton gideceği adımı söyler:
  "Adrese Geç", "Ödemeye Geç"; son buton işi bitirir. "Devam", "İleri", "Sonraki" yazılmaz.
- Bitince kart yerinde değişir: kısa onay, sonra yeni sıradaki adım. Kullanıcı
  listeye dönüp aramaz.
- Sıra zorunlu değilse kullanıcı listeden başka işe geçebilir; atlanan iş kaybolmaz,
  listede durur. Ayrı bir "Sonra Yap" butonu yalnız üründe erteleme varsa konur.

## 3. Görev Listesi

- Aşamalara böl, aşama adı kısa; satır adı fiille başlar.
- **En az durum.** Çoğu listede ikisi yeter: bitti ve bekliyor. Üçüncüsü yalnız
  "henüz başlanamaz"; dördüncüyü eklemeden önce kullanıcının o ayrımla ne
  yapacağını yaz.
- Biten iş sessizleşir (soluk metin, küçük tik), bekleyen öne çıkar. Yeşil dolu
  rozetlerle kutlanan liste, kalanı gizler.
- Başlanamayan iş soluktur ve bağlantı değildir; neyi beklediğini söyler
  ("Kira sözleşmesinden sonra").
- Sıra gerekmiyorsa zorlanmaz. Gerekiyorsa nedeni yazılır.
- İlerleme "12 işin 5'i tamam" diye yazılır; tek başına yüzde ne kaldığını söylemez.

## 4. Soru Ekranı

- En sık durum ilk seçenek ve gerekirse önceden seçili.
- Bilginin neden istendiği biliniyorsa altında tek satırla söylenir, bilinmiyorsa
  neden uydurulmaz; izin ve hassas bilgi
  işe yarayacağı adımda istenir, girişte değil.
- Daha önce girilen bir daha sorulmaz. Geri dönünce yazılan durur.
- Sonucu geri alınmayan gönderimden önce "Kontrol Et" ekranı: her cevap ve
  yanında "Değiştir"; değiştirince kontrol ekranına geri döner.

## 5. Yoldan Çıkınca

- Hata olduğu yerde, ne olduğu + ne yapılacağı: "Abone numarası 10 haneli.
  Faturanın sağ üstünde yazar." Yazılan silinmez.
- Uygun olmayan cevap çıkmaz sokak değildir: neden olmadığı ve başka yol.
- Yarıda kalan akış kaydedilir; dönünce kaldığı adımdan açılır ve bunu söyler.
- Bekleme uzunsa ne beklendiği ve sayfadan ayrılıp ayrılamayacağı yazılır.

## 6. Bitiş

- Üç soruya cevap: ne oldu, şimdi ne olacak, bir şey yapmam gerekiyor mu.
- Kutlama bir kez ve gerçek bitişte (`success-bloom`); her satırda değil.
- Bitiş ekranı boş değildir: özet, indirilecek belge ya da tek anlamlı sonraki iş.

## 7. Öğretme

- Okutma, yaptır: ilk kayıt gerçek işin kendisidir, örnek alıştırma değil.
- İpucu işin yanında, bir tane, kapatılınca kapalı kalır.
- Tur gerekiyorsa en çok üç durak, atlanabilir, yardım menüsünden yeniden açılır.
  Dördüncü durağı isteyen ekran anlatılmak değil sadeleşmek istiyordur.

## 8. Görsel ve Hareketle Yönlendirme

- Görsel adımın ne olduğunu anlatır: ürünün küçük gerçek parçası ya da tek
  çizim (`spot-art`, `pen-illustration`). Anlatmayan görsel yer kaplar.
- Biten satır yerinde söner, sıradaki kart onun yerine gelir; göz takip eder.
- Bilgi hiçbir zaman yalnız hareketle verilmez: durum yazıyla da durur, canlı
  bölge bir kez söyler, odak yeni adımın başlığına gider.
- Yanıp sönen ok, zıplayan buton, sürekli parlayan kart yok. Dikkat boyut, yer
  ve boşlukla çekilir.

## Doğrula

1. Ekran görüntüsünü işi bilmeyen taze bir subagent'a ver: "Şimdi neye
   basarsın, basınca ne olur?" Cevap sıradaki adımla aynı mı?
2. Akışı yalnız klavyeyle ve 390 px'te sonuna kadar yürü.
3. Ortada sayfayı yenile, geri bas, yanlış cevap ver, bir işi atla.
4. Bütün işler bitmişken ve hiçbiri başlamamışken ekrana bak.
