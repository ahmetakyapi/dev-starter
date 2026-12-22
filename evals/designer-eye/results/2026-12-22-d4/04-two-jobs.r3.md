KARAR: Ekran ikiye bölünür, çünkü iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık var: /stock depocunun gün boyu art arda yaptığı okutmaya kalır (Tek Soruluk Başlangıç; seçilecek sıra yok, iş elden gelir), ayda bir yapılan rapor kendi adresine taşınır (Üç Sayı ve İstisna; önce gidecek rakam, sonra tek eylem). Her şeyin tek ekranda görünmesinden vazgeçildi; bedeli, müdürün masaüstünde ayrı bir adres açması ve depocunun terminalde ürün tablosunu görmemesi.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir elinde koli
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (aynı kısa iş gün boyu tekrarlandığı için tek alan, sonuç hemen altında; hazır öneri satırları yok)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan kolinin ürünü ve adedi alanın hemen altında yazar, alan boşalır ve odak içinde kalır; depocu koliyi rafa koyar, ekrana dokunmadan sonrakini okutur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okunan kod alanın altında "Kaydediliyor" yazısıyla durur · hata: alanın altında neden ve çıkış, "Bu kod kayıtlı değil. Etiketi yeniden okut ya da kodu elle yaz."; bağlantı koptuysa "Kaydedilmedi, yeniden dene" ve okunan kod silinmez · bitti: "Koli kaydedildi" yazısı ürün adı ve adetle kalır, yeni okutmada yerini sonrakine bırakır

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (arada bir çıktı alınan iş: üstte toplam stok değeri, ürün sayısı ve önceki aya göre fark; altında yalnız değeri eksik ürünler)
**Birincil Eylem**: "Aylık Raporu Dışa Aktar"
**Sıradaki Adım**: dosya iner, butonun yanında hangi ayın raporu olduğu ve toplam değer yazar; müdür dosyayı muhasebeye iletir
**Durumlar**: boş: "Bu ay için stok kaydı yok", buton pasif ve nedeni yanında · yükleniyor: sayıların yerinde iskelet, dosya hazırlanırken butonda "Rapor hazırlanıyor" · hata: "Rapor oluşturulamadı, stok kayıtların değişmedi" + "Yeniden Dene"; değeri eksik ürün varsa toplamın yanında kaç ürünün eksik olduğu ve listesi · bitti: "Aralık raporu indirildi. Şimdi muhasebeye iletebilirsin."

ÇIKAR:
- "Aylık Rapor Oluştur" ve "Dışa Aktar", /stock'tan kalkar: ayda bir ve başka birinin işi; gün boyu açık terminalde yalnız yanlış dokunuş üretir. İkisi rapor ekranında tek eylemde birleşir, çünkü müdür için raporu oluşturmakla dosyayı almak aynı iştir.
- 2.300 satırlık ürün tablosu, /stock'tan kalkar: okutma işi listeden ürün seçmeyi gerektirmez, el terminalinde de taranmaz. Silinmez; rapor ekranında toplamın dökümü olarak "Bütün Ürünleri Göster" ile açılır, kapalı başlar.
- Üç grafik, iki ekrandan da kalkar: ne okutmada ne rakamı göndermede bir soruya cevap veriyor. Önceki aya göre fark tek sayıyla söylenir.

KORU:
- "Koli Okut" alanı ve /stock adresi: depocunun gün boyu kullandığı alışkanlık; alan yerinde kalır, yalnız çevresi boşalır.
- Tablodaki ürün verisi ve dışa aktarılan dosyanın içeriği: muhasebeye giden rakam bunlara dayanıyor; değişen yalnız yerleri.
- Projenin renkleri ve kimliği: istek toparlamak, yeniden giydirmek değil.
- Bugünkü boş, yükleniyor ve hata hâllerini görmedim; girdide yok. Yukarıdaki durumlar sağlanması gerekendir, var olanın onayı değil.
