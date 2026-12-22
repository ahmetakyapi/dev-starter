KARAR: Bu ekran toparlanmaz, ikiye bölünür: iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık (gün boyu / ayda bir) tek ekranda birbirinin önünü kesiyor. İkisinde de Sıradaki Adım kalıbı var: `/stock` yalnız okutma ekranı olur, aylık rapor masaüstünde kendi adresine taşınır. Vazgeçilen, her şeyi tek bakışta gösteren ekran; bedeli, müdürün rapora menüden bir tık fazla gitmesi ve ürün tablosunun depocunun önünden kalkması.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, bir elinde koli, el terminalinde
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Sıradaki Adım
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okunan koli alanın hemen altında büyük yazıyla görünür, alan boşalır ve odakta kalır; depocu koliyi rafa koyar, ekrana dokunmadan sıradakini okutur
**Durumlar**: boş: "İlk koliyi okut", alan odakta · yükleniyor: okunan kod yerinde durur, yanında "Kaydediliyor" · hata: alanın altında neden ve çözüm, "Bu kod tanınmadı, koli kaydedilmedi. Etiketi düzeltip yeniden okut."; bağlantı koparsa kod silinmez, "Yeniden Dene" çıkar · bitti: "Koli kaydedildi, rafa koy" yazısı sıradaki okutmaya kadar kalır, ayrı bitiş ekranı açılmaz

### Aylık Stok Raporu (/stock/monthly-report)
**Kim**: müdür, ayda bir, masaüstünde, işi hatırlamadan geliyor
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Sıradaki Adım
**Birincil Eylem**: "Aylık Rapor Oluştur"
**Sıradaki Adım**: kart yerinde değişir, ayın adı ve toplam stok değeri görünür, tek dolgulu buton "Raporu Dışa Aktar" olur; müdür inen dosyayı muhasebeye gönderir
**Durumlar**: boş: "Bu ay için kayıtlı stok yok, rapor oluşturulamaz" ve buton pasif · yükleniyor: kartın içinde "Rapor hazırlanıyor", buton ikinci kez basılmaz · hata: kartta "Rapor oluşturulamadı, stok kayıtların değişmedi" ve "Yeniden Dene" · bitti: "Rapor indirildi. Şimdi dosyayı muhasebeye gönder." ve dosyanın adı

ÇIKAR:
- "Aylık Rapor Oluştur" `/stock`tan kalkar, rapor ekranına taşınır: depocunun işi değil, okutma alanının yanında yanlış basılır.
- "Dışa Aktar" `/stock`tan kalkar, raporun ikinci adımı olur: rapor oluşmadan görünmez, iki buton aynı anda yarışmaz.
- 2.300 satırlık ürün tablosu `/stock`tan kalkar: el terminalinde taranmaz ve okutmaya yardım etmez. Silinmez; rapor ekranında kartın altında kapalı "Ürün Dökümü (2.300)" olarak durur, müdür tutarı kontrol etmek isterse açar.
- Üç grafik iki ekrandan da kalkar: ne koliyi rafa koymaya ne stok değerini göndermeye yarıyor, yanıtladıkları bir soru yazılı değil.

KORU:
- "Koli Okut" alanı, adı ve `/stock` adresi: depocunun gün boyu kullandığı alışkanlık; yalnız çevresi boşalır.
- Stok kayıtları ve raporun hesaplama biçimi: istek ekranı toparlamak, muhasebeye giden sayı değişmemeli.
