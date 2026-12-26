# Araştırma — Sipariş Listesi Ekranı  (2026-12-25)

## Bulgu ve Öneri
Üç panel incelendi: biri satır + yan çekmece, biri telefonda kart listesi, biri toplu işlem çubuğu ve yapışık başlık anlatıyor.
Öneri: masaüstünde tablo + sağdan ayrıntı paneli, telefonda kart listesi; toplu işlem seçim açılınca altta.
Kanıt sınırlı: her davranış tek üründe görüldü, "sektör böyle yapıyor" denemez.

## Soru
Benzer ürünler sipariş listesi ekranını nasıl kurmuş?

## Benzer Çözümler
| Ürün/Proje | Yaklaşım | Kaynak | Yayın | Erişim |
|------------|----------|--------|-------|--------|
| Panel A | Satır listesi, dokununca sağdan çekmece | https://panel-a.example/siparis | 2026-06-01 | 2026-12-25 |
| Panel B | Telefonda kart listesi, yatay süzgeçler, parça parça yükleme | https://panel-b.example/yardim/liste | tarihsiz | 2026-12-25 |
| Panel C | Toplu seçim, sabit eylem çubuğu, yapışık sütun başlığı | https://panel-c.example/surum-notu | 2025-12-09 | 2026-12-25 |

## Ekran Desenleri
Ekran türü: sipariş listesi.

| Örnek | Ölçü | Yerleşim | Davranış |
|---|---|---|---|
| Panel A | satır 56 px, çekmece 480 px; yazı boyu ve boşluk ölçülemedi | durum rozeti solda | satıra dokununca sağdan çekmece; boş durumda başlık ve ilk siparişi ekleten düğme |
| Panel B | ölçülemedi | telefonda kart; süzgeçler üstte, yatay kayar | 25'erli yüklenir (tetikleyici: kaydırma mı düğme mi, belirtilmemiş) |
| Panel C | ölçülemedi | altta sabit eylem çubuğu, yapışık sütun başlığı | çubuk toplu seçim açılınca görünür |

Yükleniyor ve hata durumları üç kaynakta da anlatılmıyor.

## Öneri
Tercih: tek veri kaynağından iki görünüm.
- Masaüstü: `data-table`, yapışık başlık, satıra tıklayınca sağdan `sheet` (yaklaşık 480 px); seçim varken `selection-bar`.
- Telefon: `record-list` (kart); süzgeçler için `filter-sheet`. Panel B'deki yatay süzgeç şeridi az sayıda süzgeç varsa seçenek; bizde çekmece kararı kayıtlı.
- Veri: Next 16 sunucu bileşeninde Drizzle ile 25'erli sayfalama; süzgeçler adres çubuğunda.
- Boş durum: tek cümle + tek eylem, metin projeye göre yazılır. "Hiç sipariş yok" ile "süzgece uyan yok" ayrılır (bu ayrım kaynaklardan değil, bizim önerimiz).

Satır yüksekliği: Panel A'nın 56 px'i, ekosistemin `veri-yogun` yönündeki 32-36 px ile farklı. Günde çok sayıda satır taranıyorsa 32-36 px; dokunmayla kullanılıyorsa daha yüksek satır.

## Ne Zaman Yanlış Olur
- Kullanıcı siparişi açmadan sütunları karşılaştırıyorsa kart görünümü zorlaştırır.
- Ayrıntı ekranı çok uzunsa çekmece yerine ayrı sayfa gerekir.
- Toplu işlem yoksa `selection-bar` gereksizdir.

## Öne Çıkma Fırsatı
Yok; incelenen üç kısa kaynak bunu söylemeye yetmiyor.
