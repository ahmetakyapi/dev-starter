KARAR: Ekran ikiye bölünür, çünkü iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık var. Depocu aynı kısa işi gün boyu art arda yaptığı için /stock Tek Soruluk Başlangıç olur (tek alan, sonuç hemen altında, alan yenisine hazır); müdür ayda bir tek rakam gönderdiği için rapor Üç Sayı ve İstisna kalıbıyla kendi ekranına taşınır, dikkat isteyen ürün kuralı bilinmediğinden istisna listesi kurulmaz, tek sayı yeter. Her şeyi tek ekranda sekmeyle toplamaktan vazgeçildi; bedeli, müdürün rapor için ayrı bir adrese gitmesidir.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, el terminalinde, bir eli kolide
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koli Okut" (alanın kendisi; ekran açılınca odak alandadır, yanında ikinci buton yok)
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, depocu onu rafa koyar; alan boşalır, odak alanda kalır, sıradaki koli dokunmadan okutulur
**Durumlar**: boş: odaklı alan ve "Koliyi okut" · yükleniyor: okutulan kod alanın altında, yanında "Okunuyor" · hata: "Bu koli okunamadı. Etiketi düzeltip yeniden okut."; okunan kod görünür kalır, alan yeni okutmaya hazırdır · bitti: "Koli okutuldu. Rafa koy."; ayrı bitiş ekranı yok, çünkü iş gün boyu sürer

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna
**Birincil Eylem**: "Aylık Rapor Oluştur" (ekrandaki tek dolgulu buton, stok değerinin yanında)
**Sıradaki Adım**: rapor aynı yerde hazır olarak görünür; müdür stok değerini kontrol eder ve raporu muhasebeye gönderir
**Durumlar**: boş: "Stokta ürün yok, raporlanacak değer yok"; buton pasif · yükleniyor: stok değerinin yerinde iskelet; rapor oluşurken butonda "Rapor Oluşturuluyor" · hata: "Rapor oluşturulamadı. Yeniden dene."; stok değeri ekranda kalır, "Aylık Rapor Oluştur" yeniden basılabilir · bitti: "Aylık rapor hazır. Muhasebeye gönder."

ÇIKAR:
- "Aylık Rapor Oluştur", /stock'tan rapor ekranına: ayda bir yapılan iş, gün boyu okutma yapan depocunun yanında durmaz.
- "Dışa Aktar", /stock'tan rapor ekranına, çerçeveli ikincil buton olarak: çıktı almak masaüstü işidir, birincil eylemle yarışmaz.
- 2.300 satırlık ürün tablosu, /stock'tan rapor ekranının altına, kapalı "Ürünler" bölümüne: koli okutmak için tablo taranmaz; müdür rakamı kontrol etmek isterse açar.
- Üç grafik, iki ekrandan da: ne okutmaya ne de tek rakamı göndermeye yarıyor; hangi soruya cevap verdikleri girdide yazmıyor.

KORU:
- "Koli Okut" alanı ve /stock adresi: depocunun gün boyu kullandığı giriş yeri değişmez, yalnız çevresi boşalır.
- "Aylık Rapor Oluştur" ve "Dışa Aktar" işlevleri ile ürün verisi: yerleri değişir, yaptıkları iş değişmez.
