KARAR: Ekran toparlanmaz, ikiye bölünür; çünkü iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık var. Depocu aynı kısa işi gün boyu art arda yaptığı için /stock Tek Soruluk Başlangıç olur (tek alan, sonuç hemen altında, alan yenisine hazır); müdür ayda bir çıktı aldığı için rapor kendi adresinde Üç Sayı ve İstisna kalıbıyla, tek sayı ve tek eylemle durur. Bedeli: her şeyi bir arada gösteren tek stok ekranından vazgeçildi, müdür rapora menüden ayrı bir adresle gider.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, elinde koli varken, el terminalinde
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (hazır öneri satırları yok: iş her seferinde aynı ve elden geliyor)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, alan boşalır ve odak onda kalır; depocu koliyi rafa koyar, dokunmadan sıradakini okutur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okutulan kod alanın altında "Kaydediliyor" yazısıyla durur · hata: alanın altında "Bu koli kaydedilmedi. Yeniden okut.", okunan kod silinmez, sıradaki okutma onun yerini alır · bitti: alanın altında kolinin kodu ve "Kaydedildi", alan yeni koliye hazır; ayrı bitiş ekranı yok

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye gidecek dosya olarak almak
**Kalıp**: Üç Sayı ve İstisna (tek sayı: stok değeri; dikkat kuralı bilinmediği için istisna listesi yok)
**Birincil Eylem**: "Raporu Dışa Aktar"
**Sıradaki Adım**: dosya iner; ekran "Rapor indirildi. Dosyayı muhasebeye gönder." der, gönderimi müdür uygulamanın dışında yapar
**Durumlar**: boş: "Bu ay için stok kaydı yok", dışa aktarma pasif · yükleniyor: ayın adı görünür, sayının yerinde iskelet, buton pasif · hata: "Rapor hazırlanamadı." ve "Raporu Yeniden Hazırla"; dosya inmezse sayı ekranda kalır, "Dosya indirilemedi. Yeniden dışa aktar." · bitti: "Rapor indirildi. Dosyayı muhasebeye gönder.", sayı yerinde durur, dosya yeniden alınabilir

ÇIKAR:
- "Aylık Rapor Oluştur" /stock'tan kalkar: ayda bir ve başka birinin işi, gün boyu okutma yapanın yanında durmaz. Rapor ekranında da ayrı buton olmaz; ekran açılınca rapor kendiliğinden hazırlanır, çünkü oluşturmak dışa aktarmanın hazırlığıdır.
- "Dışa Aktar" /stock'tan kalkar, rapor ekranının tek birincil eylemi olur: müdürün işini üründe bitiren adım odur.
- 2.300 satırlık ürün tablosu /stock'tan kalkar: depocu kayıt aramıyor, elindeki koliyi okutuyor. Silinmez; rapor ekranında sayının altında kapalı durur, "Ürünleri Göster" bağlantısıyla açılır.
- Üç grafik iki ekrandan da kalkar: ne koli okutmaya ne stok değerini göndermeye cevap veriyorlar.

KORU:
- "Koli Okut" alanı, adı ve /stock adresi: en sık yapılan iş bu, depocunun alışkanlığı bozulmaz; yalnız çevresi boşalır.
- Ürün tablosunun verisi ve dışa aktarma işlevi: yerleri değişir, kendileri değişmez; muhasebeye giden çıktı bunlara dayanır.
