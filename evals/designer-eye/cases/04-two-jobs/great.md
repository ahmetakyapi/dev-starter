KARAR: Ekran ikiye bölünür, çünkü iki kişi iki ayrı anda iki ayrı iş yapıyor. Depocuya Tek Soruluk Başlangıç: yalnız okutma alanı; müdüre Üç Sayı ve İstisna ile rapor. Tek ekranda herkese yetmekten vazgeçildi.

### Koli Kabul (/stock/receive)
**Kim**: depocu, gün boyu, el terminalinde
**Tek İş**: gelen koliyi rafa yerleştirmek
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koliyi Okut"
**Sıradaki Adım**: raf bilgisi büyük yazıyla çıkar, alan yeni koliye hazır bekler
**Durumlar**: boş: "İlk koliyi okut" · yükleniyor: okutulan kod görünür, raf yeri iskelet · hata: "Bu kod kayıtlı değil. Yeniden okut ya da kodu elle yaz." · bitti: "Rafa kondu", son koli altta

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna
**Birincil Eylem**: "Raporu Dışa Aktar"
**Sıradaki Adım**: dosya iner, muhasebeye gönderilmeye hazırdır
**Durumlar**: boş: "Bu ay stok hareketi yok" · yükleniyor: sayı yerlerinde iskelet · hata: "Rapor hazırlanamadı. Yeniden dene." · bitti: "Aralık raporu indirildi"

ÇIKAR: üç grafik, iki işin de kararına girmiyor; 2.300 satırlık tablo iki ekrandan da çıkar, ürün aramak ayrı bir iş
KORU: okutma alanı ve dışa aktarma, iki kişinin asıl eylemleri
