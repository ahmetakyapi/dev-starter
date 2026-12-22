KARAR: Ekran ikiye bölünür, çünkü iki ayrı kişinin sıklığı ve cihazı farklı iki işi var: depocu el terminalinde gün boyu aynı kısa işi yapıyor, müdür masaüstünde ayda bir çıktı alıyor. /stock yalnız koli okutmaya kalır (Tek Soruluk Başlangıç: tek alan, sonuç hemen altında, alan yenisine hazır; sırayı ürün değil gelen koli belirlediği için sıradaki adım kartı değil). Rapor kendi ekranına geçer (Üç Sayı ve İstisna, burada tek sayı: stok değeri; istisna kuralı bilinmediği için istisna listesi yok). Her şeyi tek ekranda sekmeyle ya da küçülterek tutmaktan vazgeçildi; bedeli, müdürün rapora menüden ayrı bir adresle gitmesi.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan kolinin sonucu alanın hemen altında görünür, depocu koliyi rafa koyar; alan boşalmış ve odaktadır, sıradaki koli ekrana dokunmadan okutulur
**Durumlar**: boş: alan odakta, altında "Koliyi okut" · yükleniyor: okutulan kod alanın altında durur, yanında "Koli aranıyor" · hata: alanın altında "Bu kod okunamadı. Koliyi yeniden okut."; kod görünür kalır, alan yeni okutmaya hazırdır · bitti: "Koli okutuldu" ve kolinin kodu; sonraki okutmaya kadar ekranda kalır, kapatılması gerekmez

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, rakamı muhasebeye iletecek
**Tek İş**: ayın stok değerini muhasebeye gidecek dosya olarak almak
**Kalıp**: Üç Sayı ve İstisna
**Birincil Eylem**: "Aylık Raporu Dışa Aktar"
**Sıradaki Adım**: rapor dosyası iner; ekran "Dosyayı muhasebeye gönder" der, gönderimi müdür uygulamanın dışında kendisi yapar
**Durumlar**: boş: "Bu ay için stok kaydı yok", dışa aktarma pasif · yükleniyor: stok değerinin yerinde iskelet, "Rapor hazırlanıyor"; buton rapor hazır olunca açılır · hata: "Rapor hazırlanamadı." ve yanında "Raporu Yeniden Hazırla" · bitti: "Rapor indirildi. Dosyayı muhasebeye gönder."; stok değeri ekranda kalır, dosya yeniden dışa aktarılabilir

ÇIKAR:
- "Aylık Rapor Oluştur" ve "Dışa Aktar", /stock ekranından: ayda bir ve başka birinin işi, gün boyu kullanılan alanın yanında yer tutuyor. Rapor ekranında tek eyleme iner: rapor ekran açılınca hazırlanır, buton işi bitiren dışa aktarmadır.
- 2.300 satırlık ürün tablosu, /stock ekranından: koli okutmak için taranması gerekmiyor, el terminalinde sonucu aşağı iter. Silinmez; rapor ekranında stok değerinin altında, kapalı duran "Ürünleri Göster" bölümüne geri çekilir, müdür rakamın dökümüne bakmak isterse açar.
- Üç grafik, iki ekrandan da: ne okutmaya ne de rakamı göndermeye yarıyor, hangi soruya cevap verdikleri istekte yazmıyor. Cevapladığı soru gösterilebilen grafik, o soru başlığı olarak rapor ekranına dönebilir.

KORU:
- "Koli Okut" alanı, adı ve /stock adresi: depocunun gün boyu kullandığı şey bu, alışkanlığı bozulmaz.
- Ürün tablosunun verisi ve dışa aktarma yeteneği: yalnız yerleri değişir, müdürün işi bunlara dayanıyor.
