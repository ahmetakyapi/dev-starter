# Araştırma — Küçük Satıcıların Stok Takip Şikayetleri  (2026-12-25)

## Bulgu ve Öneri
Görülen şikayetler: barkod okumama, internetsiz açılmama, iki telefondan girince stokun karışması.
Bırakma oranı: doğrulanamadı. Açılan kaynaklarda bırakma sayısı yok; rapor sayfası açılmadı (403).
Öneri: bunları hipotez sayın ve yapmadan önce satıcılarla sınayın.

## Soru
Küçük satıcılar stok takip uygulamalarından neden şikayetçi ve yüzde kaçı bırakıyor?

## Benzer Çözümler
Adıyla karşılaştırılabilecek ürün bulunamadı (0 / 3); kaynaklar şikayet içeriyor, ürün yaklaşımı içermiyor.

| Kaynak türü | İçerik | Kaynak | Yayın | Erişim |
|---|---|---|---|---|
| Mağaza yorumları | barkod, çevrimdışı | https://yorum.example/pazaryeri-uygulamasi | 2026-09-14 | 2026-12-25 |
| Forum | iki telefon | https://forum.example/satici | tarihsiz | 2026-12-25 |

Kanıt sayılmadı: https://istatistik.example/rapor (yayın 2026-02-01, açılmadı: 403).

## Kullanıcı Şikayetleri
| Tema | Örnek sayısı | Kaynak |
|---|---|---|
| Barkod okumuyor | 3 yorum | mağaza yorumları |
| İnternet yokken açılmıyor | 2 yorum | mağaza yorumları |
| İki telefondan girince stok karışıyor | 1 satıcı | forum |

Toplam altı tekil ses; yaygınlık ya da sıralama için yetmez. Bu şikayetlerin bırakmaya yol açıp açmadığı da kaynaklarda yok.

## Öneri
İlk sürüm yapılacaksa sınama sırası:
1. Barkod okuma, hedef telefonlarda gerçek etiketlerle prototiple denenir.
2. Çevrimdışı açılış ve kayıt (PWA + cihazda kuyruk) kapsamda düşünülür.
3. Çoklu cihaz için stok tek sayının üzerine yazılarak değil, hareket kayıtlarından hesaplanır (Neon + Drizzle).
2 ve 3 birlikte eşitleme işini büyütür; önce satıcılarla hangisinin gerekli olduğu konuşulmalı.

## Ne Zaman Yanlış Olur
- Hedef satıcı barkod kullanmıyorsa, tek telefonla çalışıyorsa ya da interneti kesintisizse ilgili madde düşer.
- Yorumlar tek bir uygulamaya özgü hatalarsa kategori geneline taşınamaz.

## Öne Çıkma Fırsatı
Doğrulanmadı. Çevrimdışı çalışıp iki telefonu tutarlı eşitlemek aday, fakat rakipler incelenmediği için "onlarda yok" denemez.
