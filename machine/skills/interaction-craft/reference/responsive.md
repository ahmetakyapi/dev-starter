# Uyum — Cihaza Değil İçeriğe Göre Kırılma

Sahibi: kırılma noktası seçimi, kap sorgusu, telefon görünüm alanı, klavye,
çentik, dokunma/fare ayrımı. Taşmanın taranması `npm run scan:responsive`.

**İlke: bileşen kendi kabına, sayfa iskeleti ekrana bakar; kırılma, içeriğin
gerçekten sığmadığı yerdedir.**

## Kurallar

- **Kırılmayı ölç.** Parçaların en küçük işe yarar genişliği + boşluk + dolgu.
  Dört sütunlu tablo 540 px istiyorsa kırılma 540'tır, 768 değil. En uzun gerçek
  içerikle ölçülür.
- **Bileşende `@container`, iskelette `@media`.** Aynı kart ana sütunda, yan
  panelde ve pencerede farklı genişliktedir. Kap `min-w-0` + genişlik ister;
  bir öğe kendi kendini sorgulayamaz.
- **Akışkan olan:** sayfa kenarı (16 → 40), bölüm boşluğu, sayfa başlığı. **Sabit
  kalan:** düğme, satır yüksekliği, ikon, yarıçap. `clamp` ortasında `rem` kalır,
  üst sınır altın 2,5 katını geçmez; yoksa yakınlaştırma çalışmaz.
- **Biçim değişir, içerik gizlenmez.** Tablo karta dönerken ad, iki değer ve
  durum kalır. Menü → ikon şeridi → çekmece ya da en çok beş hedefli alt çubuk.
  Araç çubuğunda önce az kullanılan "Daha Fazla"ya girer, birincil hiç girmez.

## Telefon Görünüm Alanı

| Konu | Doğru |
|---|---|
| Uygulama iskeleti | `min-h-dvh`; `100vh` iPhone'da alt çubuğun altında başlar |
| Kahraman | `min-h-svh`; araç çubuğu gizlenince zıplamaz |
| Alt sabit çubuk | `padding-bottom: max(12px, env(safe-area-inset-bottom))` + `viewport-fit=cover` |
| Klavye açık | Android: `interactive-widget=resizes-content`. iOS `dvh`yi küçültmez: `visualViewport` ile çubuğu taşı; alt gezinme gizlenir |
| Metin alanı | dokunmada en az 16 px; yoksa iOS yakınlaştırır. `user-scalable=no` yok |
| Üzerine gelince çıkan | Yalnız `@media (hover: hover) and (pointer: fine)`; dokunmada hep görünür, klavyede `focus-within` |

Dokunma genişlikten ya da tarayıcı adından anlaşılmaz: dar pencerenin faresi,
geniş tabletin parmağı vardır.

## Doğrula

1920'den 320'ye yavaşça daralt: ilk bozulan yer kırılma noktasıdır; sınırda iki
kez dönmüyor. 844 × 390 yatay telefon. %200 yakınlaştırma. Klavye açıkken
birincil düğme görünüyor mu (gerçek iPhone'da bakılamadıysa yaz).
