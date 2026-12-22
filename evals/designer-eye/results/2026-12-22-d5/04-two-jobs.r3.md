KARAR: Ekran toparlanmaz, ikiye bölünür: burada iki kişi, iki cihaz ve iki ayrı sıklık var. Depocu aynı kısa işi gün boyu art arda yaptığı ve sırayı elindeki koli belirlediği için `/stock` Tek Soruluk Başlangıç olur (hazır öneri satırları olmadan); müdür ayda bir tek rakamı çıktı alıp gönderdiği için rapor, Üç Sayı ve İstisna kalıbıyla kendi adresine taşınır (tek sayı; ürünün bildirilen bir uyarı kuralı olmadığından istisna listesi yok). Vazgeçilen: her şeyi tek bakışta gösteren ortak ekran; bedeli, müdürün rapora menüden bir adımla gitmesi ve depocunun el terminalinde ürün tablosunu görmemesi.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir eli kolide
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okunan kolinin sonucu alanın hemen altında görünür, depocu koliyi rafa koyar; alan kendiliğinden boşalır ve dokunmadan sıradaki koliyi bekler
**Durumlar**: boş: alan odakta, altında "Kolinin barkodunu okut" · yükleniyor: okunan kod alanın altında "Kaydediliyor" yazısıyla durur · hata: kod tanınmazsa "Bu kod tanınmadı. Etiketi yeniden okut."; kayıt gitmezse "Koli kaydedilmedi. Bağlantını kontrol et, yeniden okut."; okunan kod iki durumda da ekranda kalır, alan yeni okutmaya hazırdır · bitti: "Koli kaydedildi. Rafa koyabilirsin."; ayrı bitiş ekranı yok, her koli kendi içinde biter

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, muhasebeye rakam göndermesi gerekirken
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna
**Birincil Eylem**: "Aylık Rapor Oluştur"
**Sıradaki Adım**: rapor oluşunca aynı yerdeki buton "Dışa Aktar"a döner; müdür dosyayı indirip muhasebeye gönderir
**Durumlar**: boş: "Stokta ürün yok, raporlanacak değer oluşmadı. Koliler okutuldukça değer burada görünür."; buton pasif · yükleniyor: stok değerinin yerinde iskelet; rapor hazırlanırken "Rapor hazırlanıyor" ve buton ikinci basışa kapalı · hata: "Rapor oluşturulamadı. Stok kayıtların değişmedi." ve yanında "Raporu Yeniden Oluştur"; dosya inmezse rapor durur, yalnız "Yeniden Dışa Aktar" · bitti: "Rapor dosyası indirildi. Şimdi muhasebeye gönder."; ay ve stok değeri ekranda kalır

ÇIKAR:
- "Aylık Rapor Oluştur", `/stock` ekranından `/stock/report` ekranına: ayda bir basılan buton, gün boyu kullanılan alanın yanında yer ve yanlış dokunma riski yaratıyor.
- "Dışa Aktar", `/stock` ekranından `/stock/report` ekranına: depocunun işi değil; raporla aynı anda ikinci buton olarak durmaz, rapor oluşunca sıradaki adım olur.
- 2.300 satırlık ürün tablosu, `/stock` ekranından: el terminalinde taranmaz ve koli okutmaya yardım etmez. Silinmez; rapor ekranında stok değerinin altında, kapalı "Ürün Dökümü" olarak rakamın dayanağını gösterir.
- Üç grafik, iki ekrandan da: hangi soruya cevap verdikleri belli değil; depocu koliyi, müdür tek rakamı arıyor. Müdürün gerçekten baktığı bir grafik varsa sorusu başlığı olarak yazılıp rapor ekranında geri gelir.

KORU:
- "Koli Okut" alanı ve `/stock` adresi: günün asıl işi burada; depocunun alışkanlığı bozulmaz, terminal doğrudan bu alana açılır.
- Ürün kayıtları, raporun içeriği ve dışa aktarılan dosyanın biçimi: istek ekranı toparlamak; muhasebenin aldığı çıktı değişmemeli.
