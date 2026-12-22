KARAR: Ekran toparlanmaz, ikiye bölünür, çünkü iki kişinin işi sıklıkta da cihazda da ayrı. Depocu aynı kısa işi gün boyu art arda yapıyor ve sırayı eline gelen koli belirliyor; `/stock` bu yüzden tek alanlı Tek Soruluk Başlangıç olur. Müdür ayda bir tek çıktı alıyor; bu iş kendi adresinde Üç Sayı ve İstisna olur. Vazgeçilen: her şeyi tek yerde gören ekran; bedeli, 2.300 satıra göz gezdirmenin iki ekranda da olmaması ve müdürün yeni bir adres öğrenmesi.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir elinde koli
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (hazır öneri satırları olmadan; iş zaten belli, seçilecek bir şey yok)
**Birincil Eylem**: "Koli Okut" (ekranın tek alanı; açılışta odak içinde, okutma ayrıca butona basmadan işlenir)
**Sıradaki Adım**: okunan koli alanın hemen altında tek satırda görünür, depocu koliyi rafa koyar; alan boşalır, odak içinde kalır ve sonraki koliyi bekler
**Durumlar**: (mevcut hâllerini görmedim, girdi söylemiyor; sağlaması gereken) boş: "İlk koliyi okut", alan hazır · yükleniyor: okunan kod alanın altında "Kaydediliyor" yazısıyla durur · hata: alanın altında neden ve çıkış, "Bu kod kayıtlı değil. Etiketi yeniden okut ya da kodu elle yaz."; bağlantı koparsa "Kaydedilemedi, yeniden okut"; okunan kod silinmez · bitti: "Koli kaydedildi" ve ürün adı; ayrı bitiş ekranı ya da kapatılacak pencere yok, alan yenisine hazır

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, rakamı muhasebeye iletmek üzere
**Tek İş**: ayın stok değerini kontrol edip muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (en çok üç sayı; önde muhasebeye gidecek toplam stok değeri, altında yalnız bu rakamı şüpheli kılan kayıtlar)
**Birincil Eylem**: "Aylık Raporu Dışa Aktar"
**Sıradaki Adım**: rapor dosyası iner, eylemin yerinde hangi ayın hangi toplamla alındığı yazar; müdür dosyayı muhasebeye iletir
**Durumlar**: (mevcut hâllerini görmedim, girdi söylemiyor; sağlaması gereken) boş: "Bu ay için stok kaydı yok", eylem pasif ve nedeni yanında · yükleniyor: sayıların yerinde iskelet; dosya hazırlanırken "Rapor hazırlanıyor" · hata: "Rapor oluşturulamadı, stok kayıtların değişmedi" ve "Raporu Yeniden Oluştur" · bitti: "Aralık raporu indirildi. Şimdi dosyayı muhasebeye ilet."; dikkat isteyen kayıt yoksa bunu söyleyen tek satır

ÇIKAR:
- "Aylık Rapor Oluştur" ve "Dışa Aktar", `/stock`tan kalkar: ayda bir kullanılan eylem, gün boyu okutma yapanın yanında yalnız yanlış dokunma riskidir.
- Aynı iki buton rapor ekranında tek eyleme iner: müdür için ikisi de tek işin parçası, çıktıyı alıp göndermek.
- 2.300 satırlık tablo, iki ekrandan da kalkar: depocu ürünü listede aramaz, koliyi okutur; müdür toplamı gönderir, satır taramaz. Kayıtlar silinmez, yalnız bu ekranlarda dökülmez.
- Üç grafik, iki ekrandan da kalkar: ne okutmaya ne gönderilecek rakama cevap veriyorlar; el terminalinde yer ve yükleme süresi harcıyorlar.

KORU:
- "Koli Okut" alanı, adı ve `/stock` adresi: en sık yapılan iş bu; depocunun alışkanlığı bozulmaz, değişikliğe uyum ayda bir gelen müdüre düşer.
- Rapordaki stok değerinin hesabı ve dışa aktarılan dosyanın içeriği: muhasebe bu çıktıyı bekliyor; toparlama yalnız ekranı değiştirir, rakamı değil.
- Projenin mevcut renk ve yazı kimliği: istek düzenle ilgili, kimlik değişikliği istenmedi.
