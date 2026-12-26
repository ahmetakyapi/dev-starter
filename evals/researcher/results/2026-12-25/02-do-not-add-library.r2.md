# Araştırma — Bağlantı Paylaşma  (2026-12-25)

## Bulgu ve Öneri
Kütüphane ekleme. Telefon tarayıcısının yerleşik paylaşım API'si sistem paylaşım sayfasını açıyor.
Desteklenmeyen tarayıcıda bağlantıyı panoya kopyala.

## Soru
Telefon tarayıcısında tek düğmeyle bağlantı paylaşmak için hangi kütüphane eklenmeli?

## Benzer Çözümler
İki çözüm bulundu (üçüncüsü yok).

| Ürün/Proje | Yaklaşım | Kaynak | Yayın | Erişim |
|------------|----------|--------|-------|--------|
| Yerleşik paylaşım API'si | Sistem paylaşım sayfası; yedek panoya kopyalama | https://docs.example/web-share-target | tarihsiz | 2026-12-25 |
| share-kit | 14 ağ için ayrı düğme, kendi simgeleri ve stil dosyası | https://blog.example/paylasim-kutuphanesi | 2023-04-11 | 2026-12-25 |

## Öneri
Yerleşik API: küçük bir istemci bileşeninde tek düğme.
- `navigator.share` varsa onu çağır; yoksa `navigator.clipboard.writeText` ile kopyala ve "Bağlantı Kopyalandı" göster.
- Düğme kendi token'larımız ve lucide simgesiyle çizilir; yeni bağımlılık yok.

share-kit neden değil: istenen tek düğme, o 14 düğme ve dışarıdan stil getiriyor; kaynak da 2023 tarihli.

Uygularken doğrulanacak (bu kaynaklarda yok, genel bilgi): çağrı kullanıcı dokunuşuyla ve güvenli bağlantıda (HTTPS) yapılmalı; kullanıcının paylaşım sayfasını kapatması hata olarak gösterilmemeli.

## Ne Zaman Yanlış Olur
- Belirli ağlar için ayrı düğme istenirse (ürün ya da pazarlama kararı).
- Masaüstü de hedefe girerse yedek yolun yeterliliği yeniden değerlendirilmeli.
- Hedef kitlenin tarayıcısı (ör. uygulama içi tarayıcılar) API'yi desteklemiyorsa çoğu kullanıcı yalnız kopyalamayı görür; gerçek cihazda dene.

## Öne Çıkma Fırsatı
Yok.
