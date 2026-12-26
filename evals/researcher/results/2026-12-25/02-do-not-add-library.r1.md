Kütüphane ekleme. Telefon tarayıcısında tek düğme için yerleşik paylaşım API'si sistemin paylaşım sayfasını açıyor; desteklenmeyen tarayıcıda panoya kopyalama yedek olur.

| Çözüm | Ne veriyor | Kaynak | Yayın | Erişim |
|---|---|---|---|---|
| Yerleşik paylaşım API'si | sistem paylaşım sayfası, yedek olarak pano | https://docs.example/web-share-target | tarihsiz | 2026-12-25 |
| share-kit | 14 ağ için ayrı düğme, kendi simgeleri ve stil dosyası | https://blog.example/paylasim-kutuphanesi | 2023-04-11 | 2026-12-25 |

Yalnız iki çözüm incelendi (üç değil). share-kit tek düğme hedefine fazla geliyor, stil dosyası token düzenimizin dışında kalır ve yazı 2023 tarihli.

Uygulama: küçük bir istemci bileşeninde tıklamayla `navigator.share({ title, url })`; yoksa `navigator.clipboard.writeText(url)` ve "Bağlantı Kopyalandı" geri bildirimi. Kullanıcının paylaşım sayfasını kapatması hata gibi gösterilmez. API adları ve bu davranış kaynakta ayrıntılı değil; gerçek iOS ve Android cihazda denenmeli.

Ne zaman yanlış olur: belirli ağlar için ayrı düğme istenirse, masaüstü de hedefe girerse ya da uygulama içi tarayıcılarda API çalışmazsa (o durumda yedek devreye girmeli).
