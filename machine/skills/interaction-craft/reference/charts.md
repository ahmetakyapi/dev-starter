# Grafik — Yeniden Çizilmeyen, Devam Eden

Sahibi: aralık değişimi, eksen, işaretçi, gösterge (legend), canlı veri. Grafik
seçimi ve renk `~/dev-starter/guides/10-component-library.md` → grafikler;
sayının dönmesi `text.md`.

**İlke: grafik ekrandakinden yeni duruma TEK saatle yürür; hiçbir zaman
boşalıp yeniden çizilmez.**

## Tablo

| An | Davranış | Sayı |
|---|---|---|
| 7 → 30 → 90 gün | Çizgi zamanda kayar: aynı gün aynı gün olarak yer değiştirir; eksen, ızgara ve uç nokta aynı anda | 480 ms `--ease-move` |
| Ölçek değişimi | Ortak eksen değerleri kayar, giden ilk yarıda söner, gelen sonra belirir | 480 ms, tek saat |
| Çubuklar ilk kez | Tabandan büyür, soldan sağa | 560 ms, kademe 24 ms, toplam en çok 240 |
| Çubuk değeri değişir | O anki boyundan yürür; sıfırdan başlamaz | 480 ms |
| İşaretçi | Bütün çizim alanı hedef; en yakın x'e oturur, ipucu kutusu üstte gider | kılavuz 120, kutu 160 ms |
| Gösterge kapatma | Seri söner, kalanlar ölçeğe yayılır; çip soluk kalır, silinmez | 200 + 480 ms |
| Yeni veri bekleme | Eski grafik durur, gelince yürür; yükleniyor ekranına dönmez | - |

## Kurallar

- Nokta sayısı değişen çizgide `d` metnini doğrudan ara değerleme: çizgi karışır.
  Aynı zaman damgalarına ya da eşit sayıda noktaya örneklenir.
- Bileşene aralıkla değişen `key` verilmez; grafik sökülüp yeniden kurulur.
- Çubuk ve alan sıfırdan başlar; eksen 1, 2, 2,5, 5 adımlarıyla, 3–6 değer. Yeni
  veri mevcut ölçeğe sığıyorsa ölçek değişmez.
- Ölçülmeyen nokta `null`dır, çizgi orada kopar. İki boşluk arasında tek kalan
  ölçüm nokta olarak çizilir: tek noktalı yol SVG'de hiç görünmez, veri kaybolur.
- Renk seriye aittir, sıraya değil: biri gizlenince ötekiler boyanmaz.
- Grafik tek Tab durağı, oklarla nokta nokta; aralık değişince bir cümle okunur
  ("Son 90 gün, ₺185.556, %31 artış"). Aynı sayılara tablo olarak ulaşılır.
- Hareket azaltmada yeni durum doğrudan görünür.

## Bizde

`line-chart`, `area-chart`, `bar-list`, `chart-card`. Aralık geçişinde ortak
saat henüz yok: aralık anahtarı olan ekranda bu tabloyla denetle.

## Doğrula

Geçişi yarıda dondur: çizgi tek, düzgün eğri; eksen etiketi kendi ızgara
çizgisinin üstünde. 7, 30, 90'a yarım saniyede bas: yeniden başlama yok.
