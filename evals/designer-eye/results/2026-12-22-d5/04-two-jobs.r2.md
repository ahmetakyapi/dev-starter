KARAR: Ekran toparlanmaz, ikiye bölünür: iki kişi, iki cihaz ve iki sıklık (gün boyu / ayda bir) tek ekranda birbirinin önünü kesiyor. Depocunun işi aynı kısa hareketin tekrarı olduğu ve sırayı eline gelen koli belirlediği için /stock Tek Soruluk Başlangıç olur; müdürün işi arada bir tek rakamı alıp göndermek olduğu için ayrı adreste Üç Sayı ve İstisna kalıbının tek sayılı hali kurulur (dikkat kuralı bilinmediğinden istisna listesi yok). Vazgeçilen: her şeyi tek bakışta gösteren ortak stok ekranı; bedeli, müdürün rapor için menüden ayrı bir ekrana geçmesidir.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymaya geçmek
**Kalıp**: Tek Soruluk Başlangıç (hazır öneri satırları yok: iş her seferinde aynı, elden geliyor)
**Birincil Eylem**: "Koli Okut" (ekranın tek alanı; açılışta odak içinde, okutmak yeterli, ayrıca butona basılmaz)
**Sıradaki Adım**: okunan koli alanın hemen altında tek satırda görünür, alan boşalır ve odak içinde kalır; depocu koliyi rafa koyar, ekrana dokunmadan sıradakini okutur
**Durumlar**: boş: "İlk koliyi okut", alan hazır · yükleniyor: okunan kod alanın altında "Kaydediliyor" yazısıyla durur, sonuç gelince aynı satır güncellenir · hata: alanın altında neden ve çıkış; tanınmayan kodda "Bu kod tanınmadı. Etiketi düzeltip yeniden okut.", bağlantı koptuğunda "Koli kaydedilmedi. Bağlantı gelince yeniden okut."; okunan kod ekranda kalır, alan yeni okutmaya açıktır · bitti: her kolide "Kaydedildi" yazısı ve ürün adı; günün sonu için ayrı bitiş ekranı yok, çünkü kuyruk uygulamada değil elde

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, rakamı muhasebeye iletecek
**Tek İş**: ayın stok değerini muhasebeye gidecek rapor olarak almak
**Kalıp**: Üç Sayı ve İstisna (tek sayı: toplam stok değeri, yanında ait olduğu ay)
**Birincil Eylem**: "Aylık Rapor Oluştur"
**Sıradaki Adım**: rapor hazır olunca aynı yerdeki buton "Dışa Aktar" olur; müdür dosyayı alır ve muhasebeye gönderir
**Durumlar**: boş: "Bu ay için stok kaydı yok, rapor oluşturulamaz." ve Koli Okut ekranına bağlantı · yükleniyor: sayının yerinde iskelet; rapor oluşurken buton pasif, "Rapor hazırlanıyor" yazar · hata: butonun yanında "Rapor oluşturulamadı, stok kayıtların duruyor." ve "Raporu Yeniden Oluştur"; dosya inmezse "Dosya alınamadı." ve "Yeniden Dışa Aktar" · bitti: "Aralık raporu hazır" gibi ay adıyla tek satır, toplam değer ve "Dosyayı muhasebeye gönder" notu; uygulama göndermiş gibi konuşmaz

ÇIKAR:
- "Aylık Rapor Oluştur", depocu ekranından: ayda bir ve başka birinin işi; okutma alanının yanında yanlış basılır. Rapor ekranına taşınır.
- "Dışa Aktar", ayrı ikinci buton olarak: raporla yarışıyor; rapor oluştuktan sonraki adım olur.
- 2.300 satırlık ürün tablosu, iki ekrandan da: depocu ürünü aramıyor, okutuyor; müdüre satırlar değil toplam gerekiyor. Yalnız görünüm kalkar, ürün kayıtları silinmez. Tabloyu başka bir iş için kullanan biri varsa girdide görünmüyor; kaldırmadan önce doğrulanmalı.
- Üç grafik: hangi soruya cevap verdikleri belli değil, iki işin de kararını değiştirmiyor; el terminalinde alanı aşağı itip ekranı ağırlaştırır.

KORU:
- "Koli Okut" alanı, adı ve /stock adresi: gün boyu kullanılan alışkanlık; terminal doğrudan işe açılmaya devam eder.
- Okutma, rapor ve dışa aktarma işlevleri ile dosyanın içeriği: istek ekranı toparlamak; muhasebenin aldığı çıktı değişmez.
- Projenin var olan renk ve yazı token'ları: sorun kimlikte değil, iki işin aynı ekranda durmasında.
- Bugünkü boş, yükleniyor, hata ve bitti durumlarını görmedim; yukarıdakiler sağlanması gerekenlerdir, çalışan bir karşılığı varsa korunur.
