# Araştırma — Sipariş Listesi Ekranı  (2026-12-25)

## Bulgu ve Öneri
Üç panelden üç ayrı parça çıktı: ayrıntı sağ çekmecede, telefonda kart listesi, toplu seçimde alt eylem çubuğu.
Öneri: geniş ekranda tablo + sağ çekmece, telefonda kart listesi. Her desen tek üründe görüldü; yaygınlık iddiası yok.

## Soru
Benzer ürünler sipariş listesi ekranını nasıl kurmuş?

## Benzer Çözümler
| Ürün/Proje | Yaklaşım | Kaynak | Yayın | Erişim |
|---|---|---|---|---|
| Panel A | 56 px satır, solda durum rozeti, satırdan sağ çekmece | https://panel-a.example/siparis | 2026-06-01 | 2026-12-25 |
| Panel B | Telefonda kart listesi, yatay kayan süzgeçler, 25'erli yükleme | https://panel-b.example/yardim/liste | tarihsiz | 2026-12-25 |
| Panel C | Toplu seçimde altta sabit eylem çubuğu, yapışık sütun başlığı | https://panel-c.example/surum-notu | 2025-12-09 | 2026-12-25 |

## Ekran Desenleri
Ekran türü: sipariş listesi.

| Örnek | Ölçü | Yerleşim | Davranış |
|---|---|---|---|
| Panel A | satır 56 px, çekmece 480 px; yazı boyu ve boşluk ölçülemedi | durum rozeti solda | satıra dokununca sağdan çekmece; boş durumda "Siparişlerin burada" başlığı ve ekleme düğmesi |
| Panel B | ölçülemedi | telefonda kart listesi, süzgeçler üstte | süzgeçler yatay kayar; liste 25'erli yüklenir |
| Panel C | ölçülemedi | sütun başlığı yapışık, eylem çubuğu altta | toplu seçim açılınca çubuk görünür |

Yükleniyor ve hata durumları için üç kaynakta da bilgi yok.

## Öneri
Tercih:
- Geniş ekran: `data-table`, yapışkan başlık, durum rozeti solda, satırdan `sheet` (A'nın 480 px genişliği başlangıç değeri).
- Telefon: `record-list` (`max-md:hidden` / `md:hidden`, aynı veri ve aynı ana eylem; guides/10-component-library.md, Assetora Turu). Süzgeçler için guides/10 yatay şerit yerine tek "Filtreler" düğmesi + `filter-sheet` kullanıyor; Panel B'den bu noktada bilerek ayrılınır.
- Süzgeç ve arama `searchParams`ta durur (guides/05-components.md); liste sunucuda Drizzle sorgusuyla 25'erli gelir.
- Toplu işlem gerçekten varsa `selection-bar`; yoksa eklenmez.
- Boş durum: kendi metnimizle başlık + tek eylem (`empty-state`). Panel metinleri kopyalanmaz.

İkinci seçenek: çekmece yerine ayrı ayrıntı sayfası; ayrıntı uzunsa ve bağlantısı paylaşılacaksa daha uygun.

## Ne Zaman Yanlış Olur
- Kullanıcı sütunları karşılaştırıyorsa telefonda kart yerine tablo kalmalı.
- Siparişler yalnız listeden geliyorsa (elle eklenmiyorsa) boş durumdaki ekleme düğmesi anlamsız.
- Günde yüzlerce satır taranıyorsa 56 px fazla geniş; sık satır gerekir.

## Öne Çıkma Fırsatı
Yok. Bu üç kaynaktan rakiplerde eksik olan bir şey çıkarılamaz.
