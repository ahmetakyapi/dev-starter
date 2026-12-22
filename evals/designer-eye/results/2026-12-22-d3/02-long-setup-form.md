KARAR: 14 alanlı form, ekran başına tek soru soran üç adımlık bir Adım Akışına bölünür: salon adı, çalışma saatleri, ilk hizmet; üçüncü adımın sonunda salon yayına çıkar. Kuaför akşam telefonda yalnız yayına çıkmak için gerekeni girsin diye kalan 11 alan yayından sonraki sakin bir görev listesine iner. Vazgeçilen: her bilginin ilk günden tam olması; salon bir süre kapak görseli ve sosyal hesaplar olmadan yayında kalabilir.

### Salon Adı (/setup/name)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda, yorgun
**Tek İş**: salonun adını yazmak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salon Adını Kaydet"
**Sıradaki Adım**: ad kaydedilir, çalışma saatleri sorusu açılır; üstte "3 adımın 2'si" yazar
**Durumlar**: boş: tek alan, altında "Müşterilerin randevu alırken bu adı görür"; ad yazılmadan buton pasif · yükleniyor: buton kendi yerinde "Kaydediliyor", alan yazılı kalır · hata: alanın altında "Ad kaydedilemedi. Bağlantını kontrol edip yeniden dene", yazılan silinmez · bitti: ikinci adıma geçilir; yarıda çıkan dönünce kaldığı adımdan açılır ve ekran bunu söyler

### Çalışma Saatleri (/setup/hours)
**Kim**: adını kaydetmiş, haftalık düzenini ezbere bilen kuaför, telefonda
**Tek İş**: salonun hangi gün hangi saatte açık olduğunu belirtmek
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Saatleri Kaydet"
**Sıradaki Adım**: saatler kaydedilir, ilk hizmet sorusu açılır; Geri ile salon adına dönülür, yazılan durur
**Durumlar**: boş: yedi gün seçilmemiş durur, "Açık olduğun günleri seç" yazar; seçilen günün satırında açılış ve kapanış saati açılır · yükleniyor: buton "Kaydediliyor", seçimler yerinde kalır · hata: ilgili günün altında "Salı kapanışı açılıştan önce. Kapanış saatini değiştir"; kayıt düşerse seçimler korunur ve yeniden denenir · bitti: üçüncü adıma geçilir

### İlk Hizmet (/setup/service)
**Kim**: yayına bir adım kalmış kuaför, telefonda
**Tek İş**: müşterinin randevu alabileceği ilk hizmeti girip salonu yayına almak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al"
**Sıradaki Adım**: hizmet kaydedilir, salon yayına çıkar ve /setup salonun yayında olduğunu söyleyerek açılır
**Durumlar**: boş: ad, süre ve fiyat alanları, altında "Bir hizmet yeter, diğerlerini sonra eklersin" · yükleniyor: buton "Yayına Alınıyor", ikinci kez basılamaz · hata: eksik alanın altında ne yazılacağı ("Süreyi dakika olarak yaz"); yayın başarısızsa "Salon henüz yayında değil, bilgilerin kayıtlı" ve yeniden dene · bitti: salon yayında, /setup açılır

### Kalan Bilgiler (/setup)
**Kim**: salonu yayında olan kuaför; aynı akşam ya da başka bir gün, vakti olunca
**Tek İş**: isteğe bağlı bilgileri teker teker tamamlamak
**Kalıp**: Görev Listesi
**Birincil Eylem**: "Kapak Görselini Ekle" (en üstteki işin adı; iş bitince sıradakinin adıyla değişir)
**Sıradaki Adım**: biten satır söner, sıradaki iş kartın yerine gelir; "Sonra Yap" denen iş listede kalır
**Durumlar**: boş: ilk gelişte "Salonun yayında, randevu alabilirsin. Şimdi yapman gereken bir şey yok" ve altında bekleyen 11 bilgi · yükleniyor: üç satır iskelet · hata: ilgili satırda neden + yeniden dene, diğer satırlar çalışır · bitti: "Salon bilgilerin tamam", liste kapanır

ÇIKAR:
- 14 alanlı tek form: zorunlu ile isteğe bağlıyı aynı güçte gösteriyor, bırakmanın en olası nedeni bu.
- Kalan 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) ilk kurulumdan: yayına çıkmak için gerekmiyor; silinmez, yayından sonraki listeye geri çekilir.
- En alttaki tek "Kaydet": ne olacağını söylemiyor ve yarıda çıkanın emeğini kaybettiriyor; yerine her adımda kaydeden, işin adını taşıyan buton gelir.

KORU:
- Yayın şartı olan üç bilgi (salon adı, çalışma saatleri, ad + süre + fiyatıyla en az bir hizmet): bunlar olmadan müşteri randevu alamaz, hiçbiri atlanamaz.
- 14 alanın tamamı: hiçbiri üründen kalkmaz, yalnız sorulma zamanı değişir.
- /setup adresi: kurulumu bitmemiş kuaförü kaldığı adıma, bitmiş olanı kalan bilgilere götürür; kurulumun tek kapısı olarak kalır.
