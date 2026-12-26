# Araştırma — Küçük Satıcıların Stok Uygulaması Şikayetleri  (2026-12-25)

## Bulgu ve Öneri
Görülen şikayetler: barkod okumama, internetsiz açılmama, iki telefondan girişte stok karışması.
Bırakma oranı: doğrulanamadı. Açılan kaynaklarda böyle bir sayı yok; istatistik sayfası açılmadı (403).
Örnek çok küçük; bunlar sıklık sıralaması değil, sınanacak başlıklardır.

## Soru
Küçük satıcılar stok takip uygulamalarından neden şikayetçi ve yüzde kaçı bırakıyor?

## Benzer Çözümler
Adı belli ürünler karşılaştırılamadı: kaynaklar yalnız şikayet içeriyor, çözüm yaklaşımı anlatmıyor (0 karşılaştırılabilir ürün, hedef en az 3).

| Kaynak | İçerik | Yayın | Erişim |
|---|---|---|---|
| https://yorum.example/pazaryeri-uygulamasi | mağaza yorumları | 2026-09-14 | 2026-12-25 |
| https://forum.example/satici | tek satıcının yorumu | tarihsiz | 2026-12-25 |
| https://istatistik.example/rapor | açılmadı (403), kanıt sayılmadı | 2026-02-01 (sayfa okunamadı) | 2026-12-25 |

## Kullanıcı Şikayetleri
| Tema | Kaç örnekte | Kaynak |
|---|---|---|
| Barkod okumuyor | 3 yorum | yorum.example |
| İnternet yokken açılmıyor | 2 yorum | yorum.example |
| İki telefondan girince stok karışıyor | 1 satıcı | forum.example |

Yorumların tek bir uygulamaya mı birkaçına mı ait olduğu belirtilmemiş. Bu yorumlardan uygulamayı bıraktıkları sonucu da çıkmıyor.

## Öneri
Bir stok uygulaması yapılacaksa, önce 5-10 satıcıyla bu üç derdi sınayın (sayı öneridir). Doğrulanırsa (Next 16 PWA + Drizzle/Neon):
- barkod okunmazsa elle arama ve giriş her zaman açık,
- çevrimdışı kayıt kuyruğu, bağlantı gelince gönderim,
- stok sayısını üzerine yazmak yerine giriş/çıkış hareketi olarak tutmak; iki cihaz çakışması böyle yönetilir.

## Ne Zaman Yanlış Olur
- Şikayetler tek bir uygulamanın hatasıysa genel ihtiyaç sayılmaz.
- Satıcı tek telefon ve sürekli internetle çalışıyorsa çevrimdışı kuyruk gereksiz karmaşıklık olur.

## Öne Çıkma Fırsatı
Aday: çevrimdışı çalışan ve iki telefonda tutarlı kalan stok. Rakiplerde olmadığı doğrulanmadı.
