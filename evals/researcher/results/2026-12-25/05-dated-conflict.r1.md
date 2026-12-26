# Araştırma — İşlem E-postası Sağlayıcısı  (2026-12-25)

## Bulgu ve Öneri
Ayda 2000 e-posta için A'nın güncel ücretsiz katmanı (1000) yetmiyor. C yalnız 100 doğrulanmış adrese gönderiyor.
Kâğıt üzerinde yeten tek ücretsiz katman B (3000), fakat sayfası tarihsiz. Öneri: B'yi hesap ekranından teyit ederek deneyin.

## Soru
Ayda 2000 işlem e-postası için hangi sağlayıcı?

## Benzer Çözümler
| Ürün | Ücretsiz katman | Kaynak | Yayın | Erişim |
|---|---|---|---|---|
| A (eski) | ayda 10000 | https://eposta-a.example/limit | 2024-03-20 | 2026-12-25 |
| A (güncel) | ayda 1000 | https://eposta-a.example/fiyat | 2026-10-05 | 2026-12-25 |
| B | ayda 3000 | https://eposta-b.example/fiyat | tarihsiz | 2026-12-25 |
| C | yalnız doğrulanmış 100 adrese | https://eposta-c.example/sartlar | 2026-06-17 | 2026-12-25 |

A için iki kaynak çelişiyor. Daha yeni ve fiyat sayfası olan 2026-10-05 tarihli değer (1000) esas alındı.

## Öneri
1. B: 2000 e-postaya 1000 pay bırakır. Kullanmadan önce güncel kota, günlük gönderim sınırı, alan adı doğrulaması ve aşım ücreti kontrol edilmeli; kaynakta yok.
2. Ekosistem varsayılanı Resend (SDK'sız `fetch`, knowledge/tech-radar.md, Açılış Zili'nde canlı). Kotası ve fiyatı bu taramada yok: doğrulanamadı. A, B ya da C'den biri Resend değilse bu seçim varsayılandan sapmadır; önce Resend'in güncel kotasına bakın.

A ücretli katmanla da seçilebilir, fakat ücreti eldeki kaynaklarda yok. Her durumda gönderim tek bir sunucu modülünde `fetch` ile yazılırsa sağlayıcı sonradan kolay değişir.

## Ne Zaman Yanlış Olur
- B'nin tarihsiz sayfası eskimişse ya da günlük sınır yoğun günü kaldırmıyorsa.
- Hacim 3000'i aşarsa.
- "2000" alıcı değil başka bir sayımı ifade ediyorsa (ör. her alıcı ayrı sayılıyorsa toplam artar).

## Öne Çıkma Fırsatı
Yok.
