KARAR: Ekran ikiye bölünür, çünkü iki kişi, iki cihaz ve iki sıklık var: /stock yalnız koli okutmaya kalır (Tek Soruluk Başlangıç; iş gün boyu art arda tekrarlanır, sırayı ekran değil depocunun elindeki koli belirler), aylık iş /stock/report adresine taşınır (Üç Sayı ve İstisna; müdür ayda bir gelir, gidecek rakamı kontrol edip çıktıyı alır). Tek ekranda sekme ya da "daha düzenli" bir pano kurmaktan vazgeçildi, çünkü depocu yine kullanmadığı tablo ve butonların arasından okuturdu. Bedeli: müdür raporu artık ana ekranın köşesinde değil menüdeki "Stok Raporu"nda bulur, depocu da ürün tablosunu okutma ekranında görmez.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir elinde koli
**Tek İş**: eldeki koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (tek alan, sonuç hemen altında; öneri satırı yok, çünkü iş her seferinde aynı)
**Birincil Eylem**: "Koliyi Okut"
**Sıradaki Adım**: okunan kolinin ürün adı ve adedi alanın hemen altında büyük yazılır, depocu koliyi rafa koyar; alan kendiliğinden boşalır ve odak içinde kalır, dokunmadan sıradaki koli okutulur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okunan kod alanın altında "Kaydediliyor" yazısıyla durur, alan yeni okutmaya açık kalır · hata: kodun yanında neden ve çıkış, "Bu kod kayıtlı değil. Etiketi yeniden okut ya da kodu elle yaz."; bağlantı koparsa "Kaydedilemedi" ve "Yeniden Dene", okunan kod silinmez · bitti: "Kaydedildi" ve ürün adı, sıradaki okutmaya kadar ekranda kalır; ayrı bitiş ekranı yok, çünkü kuyruğun sonu yok

### Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, rakamı muhasebeye iletecek
**Tek İş**: ayın stok değerini kontrol edip muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (en üstte büyük yazılan toplam stok değeri, yanında geçen aya göre fark ve ürün sayısı; altında yalnız değeri eksik ürünler)
**Birincil Eylem**: "Aylık Raporu Oluştur"
**Sıradaki Adım**: rapor hazır olunca buton yerini "Raporu Dışa Aktar"a bırakır; müdür dosyayı indirir ve muhasebeye gönderir. İki eylem yan yana değil, art arda durur
**Durumlar**: boş: "Bu ay için stok kaydı yok. Koliler okutuldukça değer burada görünür." ve buton pasif; değeri eksik ürün yoksa tek satır "Eksik değer yok, rapor hazırlanabilir" · yükleniyor: sayıların yerinde iskelet; oluştururken "Aralık raporu hazırlanıyor" ve buton ikinci kez basılamaz · hata: butonun altında "Rapor oluşturulamadı. Stok kayıtların duruyor." ve "Yeniden Dene"; sayılar ekranda kalır · bitti: "Aralık raporu hazır", toplam değer, oluşturulma tarihi ve kalan tek iş: "Dosyayı indirip muhasebeye gönder"

ÇIKAR:
- "Aylık Rapor Oluştur", /stock'tan /stock/report'a: ayda bir basılan buton, gün boyu kullanılan alanın yanında yanlış dokunuş ve gürültüdür.
- "Dışa Aktar", /stock'tan /stock/report'a, rapor oluştuktan sonraki adıma: aynı işin ikinci yarısıdır, yanında ikinci bir birincil buton gibi durmaz.
- 2.300 satırlık ürün tablosu, /stock'tan tamamen: el terminalinde taranmaz ve okutma için gerekmez. Silinmez; /stock/report'ta sayıların altında "Tüm Ürünleri Göster" ile açılan, başta kapalı döküm olur.
- Üç grafik, iki ekrandan da: ne okutmaya ne gönderilecek rakama yardım ediyor. Aylık değişimi "geçen aya göre" satırı tek başına söyler.

KORU:
- Koli okutma alanı ve /stock adresi: depocunun el alışkanlığı ve terminalde açılan ekran değişmez; alan yalnız yalnızlaşır ve büyür.
- Ürün verisinin tamamı ve rapor ile dışa aktarmanın içeriği: muhasebenin aldığı dosya aynı kalır, yalnız yeri ve sırası değişir.
- Projenin renkleri, yazı tipi ve bileşenleri: istek toparlamak, kimlik değiştirmek değil.
