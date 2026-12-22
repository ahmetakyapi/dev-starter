KARAR: Ekran ikiye bölünür, çünkü iki kişi, iki cihaz ve iki sıklık var: depocunun gün boyu art arda yaptığı kısa iş /stock adresinde Tek Soruluk Başlangıç olur (sırayı ekran değil eldeki koli belirler), müdürün ayda bir yaptığı gönderim masaüstünde ayrı adreste Üç Sayı ve İstisna olur. İstisna kuralı bilinmediği için müdürün ekranında yalnız gidecek rakam ve tek eylem durur. Tek ekranı sekmeyle ya da yeniden dizerek toparlamaktan vazgeçildi; bedeli, müdürün yeni bir adrese alışması ve depocunun ürün tablosunu artık okutma ekranında görmemesidir.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, alan boşalıp yeni okutmaya hazır bekler; depocu koliyi rafa koyar ve ekrana dokunmadan sıradakini okutur
**Durumlar**: boş: alan odakta, altında "Koliyi okut" · yükleniyor: okutulan kod alanın altında "Kaydediliyor" yazısıyla durur · hata: alanın altında "Koli kaydedilmedi. Yeniden okut."; okunan kod silinmez, alan yeni okutmaya açık kalır · bitti: "Koli kaydedildi. Rafa koy." ve kolinin kodu; sıradaki okutmaya kadar ekranda kalır

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (tek sayı: stok değeri; istisna listesi yok, kuralı bilinmiyor)
**Birincil Eylem**: "Raporu Muhasebeye Gönder"
**Sıradaki Adım**: gönderilince buton yerini gönderim bilgisine bırakır: hangi ayın raporu, hangi değer, ne zaman gitti; o ay için yapılacak iş kalmaz
**Durumlar**: boş: "Bu ay için stok kaydı yok. Gönderilecek rapor yok." ve gönder butonu görünmez · yükleniyor: rakamın yerinde iskelet, "Rapor hazırlanıyor", buton pasif · hata: hazırlanamazsa rakamın yerinde "Rapor hazırlanamadı" ve "Raporu Yeniden Hazırla"; gönderilemezse butonun yanında "Rapor gönderilmedi. Yeniden gönder.", rakam yerinde kalır · bitti: "Aralık raporu muhasebeye gönderildi", altında gönderilen değer ve tarih

ÇIKAR:
- "Aylık Rapor Oluştur" (/stock'tan kalkar): ayda bir yapılan iş, gün boyu kullanılan ekranda yer tutuyor. Müdürün ekranında da buton değildir; rapor sayfa açılınca hazırlanır, çünkü oluşturmak hazırlık, işi bitiren göndermektir.
- "Dışa Aktar" (/stock'tan kalkar): depocunun işi değil. Müdürün ekranına çerçeveli ikincil buton olarak geçer, gönderimle yarışmaz.
- 2.300 satırlık ürün tablosu (/stock'tan kalkar, silinmez): koli okutmak için taranacak bir liste gerekmez, el terminalinde yalnız kaydırtır. Müdürün ekranında rakamın ve eylemin altına, kapalı başlayan "Ürünleri Göster" bölümüne iner.
- Üç grafik (iki ekrandan da kalkar): ne okutmaya ne göndermeye yarıyor ve hangi soruya cevap verdikleri bilinmiyor.

KORU:
- "Koli Okut" alanı, adı ve /stock adresi: depocunun gün boyu kullandığı yol budur, alışkanlığı bozulmaz; yalnız çevresi boşalır.
- Ürün tablosunun içeriği ve "Dışa Aktar" işlevi: istek toparlamak, veri ya da işlev silmek değil; yalnız yerleri değişir.
