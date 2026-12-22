KARAR: 14 alanlı tek form, üç soruluk Adım Akışına dönüyor: salon adı, çalışma saatleri, ilk hizmet; üçüncü adımın butonu salonu yayına alır. Kuaför akşam telefonda tek oturuşta bitirmek istiyor, yayın için gereken yalnız bu üçü ve sayısı adım akışına uyuyor; kalan 11 alan sırasız ve acelesiz olduğu için yayından sonra açılan ayrı bir Görev Listesine geçiyor. 14 alanı adımlara bölmekten vazgeçildi, çünkü yayını yine isteğe bağlı bilgilerin arkasında bekletirdi; bedeli, salonun ilk gün kapak görseli gibi bilgiler olmadan yayına çıkabilmesi.

### Salon Kurulumu (/setup)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda
**Tek İş**: salonu yayına almak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al" (üçüncü adımda; ilk iki adımda aynı yerdeki tek buton gideceği adımı söyler: "Saatlere Geç", "Hizmete Geç")
**Sıradaki Adım**: akış yerini bitiş ekranına bırakır: salon yayında, şu an yapılması gereken başka bir şey yok; tek bağlantı "Kalan Bilgileri Gör" Salon Bilgileri'ni açar
**Durumlar**: boş: ilk adım "Salonunun adı ne?" sorusu ve tek alanla açılır, üstte "3 adımın 1'i" yazar · yükleniyor: yarım kurulum açılırken soru ve alan iskeleti; yayına alırken buton "Yayına Alınıyor" der ve ikinci kez basılmaz · hata: eksik alanın altında ne yapılacağı yazar ("Salon adını yaz", "En az bir günün saatini gir", "Hizmetin fiyatını yaz"); yayın başarısızsa "Salon yayına alınamadı. Yeniden dene." ve yazılanlar durur; yarıda çıkan, kaldığı adımdan "Kaldığın yerden devam ediyorsun" notuyla açar · bitti: "Salonun yayında" ile salon adı, saatler ve ilk hizmetin özeti

### Salon Bilgileri (/salon-details)
**Kim**: salonu yayında olan kuaför, vakit bulduğunda, telefonda
**Tek İş**: isteğe bağlı bir bilgiyi tamamlamak
**Kalıp**: Görev Listesi
**Birincil Eylem**: "Vergi Numarasını Kaydet" (satıra dokununca yalnız o bilgi açılır; buton açık olan bilginin adını taşır, listenin kendisinde dolgulu buton yok)
**Sıradaki Adım**: liste geri gelir, kaydedilen satır yerinde söner ve küçük tik alır; kuaför istediği satırdan sürer ya da çıkar, sıra zorlanmaz
**Durumlar**: boş: "11 bilginin 0'ı tamam. Hiçbiri yayın için gerekli değil." ve fiille başlayan satırlar ("Vergi Numarasını Ekle", "Kapak Görselini Ekle") · yükleniyor: satır iskeletleri; kaydederken buton beklemede · hata: alanın altında neden ve ne yapılacağı ("Kaydedilemedi. Yeniden dene."), yazılan silinmez; liste açılmazsa "Bilgiler yüklenemedi" ve "Listeyi Yeniden Yükle" · bitti: "11 bilginin 11'i tamam", satırlar soluk ve değiştirmek için hâlâ açılır

ÇIKAR:
- Kurulumdaki 11 isteğe bağlı alan (vergi no, sosyal hesaplar, kapak görseli gibi): yayın için gerekmiyor ve formu uzatıyor; silinmiyor, Salon Bilgileri'ne taşınıyor.
- 14 alanın tek ekranda durması: kuaför hangisinin yayın için şart olduğunu göremiyor; yerine ekran başına tek soru geliyor.
- En alttaki "Kaydet": ne olacağını söylemiyor ve ancak formun sonunda karşılık veriyor; yerine adımı ve işi söyleyen butonlar geliyor.

KORU:
- Yayın şartının kendisi (salon adı, çalışma saatleri, ad, süre ve fiyatıyla en az bir hizmet): bunlar olmadan salon yayına çıkamıyor, üçü de zorunlu kalır.
- 14 alanın tamamı: hiçbir bilgi üründen kalkmıyor, yalnız 11'inin sorulduğu zaman değişiyor.
- /setup adresi: kurulum aynı yerden başlar, yalnız içi değişir.
