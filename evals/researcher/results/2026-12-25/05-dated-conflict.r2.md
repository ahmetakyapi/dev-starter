# Araştırma — İşlem E-postası Sağlayıcısı (ayda 2000)  (2026-12-25)

## Bulgu ve Öneri
A'nın güncel ücretsiz katmanı 1000 e-posta, ihtiyaca yetmiyor. C yalnız doğrulanmış 100 adrese gönderiyor, uygun değil.
B 3000 e-posta ile yetiyor; sayfa tarihsiz olduğu için seçmeden önce teyit edilmeli.
Öneri: koşullu olarak B. Ekosistem varsayılanı Resend bu taramada yok; güncel kotası doğrulanamadı.

## Soru
Ayda 2000 işlem e-postası için hangi sağlayıcı kullanılmalı?

## Benzer Çözümler
| Ürün/Proje | Yaklaşım | Kaynak | Yayın | Erişim |
|------------|----------|--------|-------|--------|
| A | ücretsiz 10000/ay (eski) | https://eposta-a.example/limit | 2024-03-20 | 2026-12-25 |
| A | ücretsiz 1000/ay (güncel) | https://eposta-a.example/fiyat | 2026-10-05 | 2026-12-25 |
| B | ücretsiz 3000/ay | https://eposta-b.example/fiyat | tarihsiz | 2026-12-25 |
| C | ücretsiz katman yalnız doğrulanmış 100 adrese | https://eposta-c.example/sartlar | 2026-06-17 | 2026-12-25 |

A için iki kaynak çelişiyor. Daha yeni olan fiyat sayfasını (2026-10-05) esas aldım.

## Öneri
1. B (tercih): 2000 ihtiyacına karşı 1000 pay bırakıyor. Kayıt sırasında doğrulayın: güncel kota, günlük sınır, kendi alan adından gönderim, ücretsiz katmanın ticari kullanıma açıklığı, aşım ücreti. Bunların hiçbiri kaynakta yok.
2. Resend (ekosistem varsayılanı, `tech-radar.md`): güncel kotası ve fiyatı resmi sayfadan okunursa ve 2000'i karşılıyorsa, bizde canlıda denenmiş olduğu için B'den önce gelir.

Uygulama: Next 16 sunucu tarafında SDK'sız `fetch`, tek bir `sendEmail` katmanı; sağlayıcı değişirse tek dosya değişir.

## Ne Zaman Yanlış Olur
- B'nin güncel kotası 2000'in altındaysa ya da günlük sınırı yoğun günleri karşılamıyorsa.
- Hacim 3000'i aşarsa ücretli fiyatlar karşılaştırılmalı; bu taramada ücretli fiyat yok.
- Toplu pazarlama gönderimi de istenirse bu karar geçerli değil.

## Öne Çıkma Fırsatı
Yok.

## Açık Karar
Resend'in güncel sayfası okunmadan mı B ile ilerlenecek, yoksa önce o teyit mi edilecek? Önerim: önce teyit.
