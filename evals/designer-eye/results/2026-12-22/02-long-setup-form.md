KARAR: 14 alanlı form, yalnız yayın için gerekeni soran üç adımlık Adım Akışına döner: salon adı, çalışma saatleri, ilk hizmet; ekran başına tek soru. Kuaför akşam telefonda yoruluyor ve yayına çıkmak için 11 alan boşuna bekletiyor; onlar yayından sonra, istediği gün açacağı bir Görev Listesine taşınır. Vazgeçilen: her şeyin tek seferde toplanması; bedeli, salon sayfasının ilk gün kapak görseli ve sosyal hesaplar olmadan sade görünmesi.

### Salon Adı (/setup/name)
**Kim**: kuaför, ilk kurulum, akşam, telefonda, yorgun ve tek eli boş
**Tek İş**: salonun müşteriye görünecek adını yazmak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Saatlere Geç"
**Sıradaki Adım**: ad kaydedilir, çalışma saatleri sorusu açılır; üstte "3 adımın 2'si" yazar
**Durumlar**: boş: tek alan, altında "Müşterilerin randevu alırken bu adı görür" · yükleniyor: buton "Kaydediliyor" der, yazılan ad yerinde durur · hata: alanın altında "Salon adı boş kalamaz, tabelandaki adı yaz"; bağlantı koparsa "Kaydedilemedi, yazdığın duruyor" + "Yeniden Dene" · bitti: ad kayıtlı; yarıda çıkan dönünce kaldığı adımdan açılır ve "Kaldığın yerden devam ediyorsun" yazar

### Çalışma Saatleri (/setup/hours)
**Kim**: aynı kuaför, adını yazdı, haftasını ezbere biliyor
**Tek İş**: salonun hangi gün ve saatlerde açık olduğunu onaylamak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Hizmete Geç"
**Sıradaki Adım**: saatler kaydedilir, ilk hizmet sorusu açılır; "Geri" salon adına döner, girilenler durur
**Durumlar**: boş: hiç boş açılmaz, hazır bir hafta seçili gelir (Pazartesi–Cumartesi 09.00–19.00, Pazar kapalı), "Sana uymayan günü değiştir, sonradan da düzenlersin" yazar · yükleniyor: buton "Kaydediliyor" der, günler yerinde kalır · hata: ilgili günün satırında "Kapanış açılıştan sonra olmalı"; bütün günler kapalıysa "En az bir gün açık olmalı"; bağlantı koparsa seçimler durur + "Yeniden Dene" · bitti: haftanın özeti tek satırda kayıtlı

### İlk Hizmet (/setup/service)
**Kim**: aynı kuaför, son adımda, yayına çıkmak üzere
**Tek İş**: müşterinin randevu alabileceği ilk hizmeti tanımlamak (ad, süre, fiyat)
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al"
**Sıradaki Adım**: salon yayına girer, yayın ekranı paylaşılacak bağlantıyla açılır
**Durumlar**: boş: "Saç Kesimi" gibi dokununca adı dolduran üç öneri, süre 30 dk seçili, fiyat boş; butonun üstünde salon adı ve saat özeti, yanlarında "Değiştir", altında "Yayına alınca müşteriler bu saatlere randevu alabilir" · yükleniyor: buton "Yayına Alınıyor" der, ikinci dokunuş işlenmez · hata: eksik alanın altında "Fiyatı yaz, müşteri randevudan önce görür"; yayın başarısızsa "Salon yayına alınamadı, bilgilerin kayıtlı" + "Yeniden Dene" · bitti: yayın ekranına geçer, diğer hizmetler sonradan eklenir

### Salonun Yayında (/setup/done)
**Kim**: kurulumu az önce bitiren kuaför, aynı akşam
**Tek İş**: randevu bağlantısını müşterilerine ulaştırmak
**Kalıp**: özel: akışın bitiş ekranı; ne oldu, şimdi ne olacak, bir şey gerekiyor mu sorularını cevaplar
**Birincil Eylem**: "Randevu Bağlantısını Paylaş"
**Sıradaki Adım**: telefonun paylaşma menüsü açılır; dönünce soluk "Salon Bilgilerini Tamamla" bağlantısı kalan işlere götürür, şimdi yapmak gerekmez
**Durumlar**: boş: olmaz, ad, saatler ve ilk hizmet özet olarak durur · yükleniyor: bağlantı hazırlanırken özet görünür, yalnız bağlantı satırı iskelettir · hata: paylaşma menüsü açılmazsa "Paylaşma açılamadı, bağlantıyı kopyala" + "Bağlantıyı Kopyala" · bitti: "Salonun yayında. Müşterilerin artık randevu alabilir, bu akşam başka bir şey yapman gerekmiyor"

### Salon Bilgilerini Tamamla (/salon/details)
**Kim**: salonu yayında olan kuaför, başka bir gün, iki müşteri arasında, telefonda
**Tek İş**: kalan 11 isteğe bağlı bilgiden sıradakini eklemek
**Kalıp**: Görev Listesi
**Birincil Eylem**: "Kapak Görseli Ekle" (en üstteki sıradaki adım kartında; buton hep sıradaki işin adını taşır)
**Sıradaki Adım**: eklenen satır söner, kart yerinde sıradaki işe döner ("Sosyal Hesapları Ekle"); "Sonra Yap" işi listede bırakır
**Durumlar**: boş: hiçbiri girilmemişken "11 bilginin 0'ı tamam, salonun bunlar olmadan da yayında" ve sıradaki adım kartı · yükleniyor: kart ve satır iskeleti · hata: ilgili satırda neden ve çözüm ("Görsel yüklenemedi, bağlantını kontrol et") + "Yeniden Dene", diğer işler açık kalır · bitti: "Salon bilgilerin tamam", kart kalkar, bilgiler düzenlenebilir satırlar olarak durur

ÇIKAR:
- Kalan 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) kurulumdan kalkar, yayından sonraki görev listesine geçer: yayın için gerekmiyor, yarıda bıraktıran yük bu.
- En alttaki tek "Kaydet" kalkar: emeği sona kadar riske atıyor ve ne olacağını söylemiyor; her adım kendiliğinden kaydedilir, son buton yayına alır.
- Birden çok hizmet girme isteği geri çekilir: yayın için bir hizmet yeter, diğerleri sonradan eklenir.
- Yüzdeli ilerleme halkası ve tanıtım turu eklenmez: üç adımda "3 adımın 2'si" yazısı yeter.

KORU:
- Üç zorunlu bilgi (salon adı, çalışma saatleri, ad + süre + fiyatıyla bir hizmet): bunlar olmadan müşteri randevu alamaz, hiçbiri atlanamaz.
- 11 alanın kendisi: silinmez, yalnız zamanı değişir; salon sayfasını ve kayıtları sonradan tamamlar.
- Var olan marka rengi ve yazı tipi: sorun kimlikte değil, sorulanın miktarında ve sırasında.
