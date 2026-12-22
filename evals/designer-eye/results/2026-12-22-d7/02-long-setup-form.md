KARAR: 14 alanlı tek form, ekran başına tek soru soran üç adımlık bir akışa döner: salon adı, çalışma saatleri, ilk hizmet; üçüncü adımın butonu salonu yayına alır. Neden: iş tek oturuşta, telefonda bitmeli ve yayın için yalnız bu üçü gerekiyor; kalan 11 alan kuaförü bitişten uzak tutuyor. Vazgeçilen: bütün bilgiyi baştan toplamak (bedeli, salonların bir süre eksik bilgiyle yayında kalması) ve canlı önizleme (telefonda klavyeyle yer yarışına girer); 11 alan silinmez, yayından sonra aynı adreste sakin bir listede bekler.

### Kurulum (/setup)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda
**Tek İş**: salonu yayına çıkarmak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al" (son adımda; önceki iki adımda aynı yerdeki buton gideceği adımı söyler: "Saatlere Geç", "Hizmete Geç")
**Sıradaki Adım**: salon yayına girer, akış yerinde bitiş ekranına döner; zorunlu iş kalmaz, kalan 11 bilgi isteğe bağlı liste olarak altında açılır
**Durumlar**: boş: ilk adım açılır, "Salonunun adı ne?" sorusu, tek boş alan ve "3 adımın 1'i"; saat ve hizmet alanları da hazır değerle gelmez · yükleniyor: yarım kurulum açılırken soru ve alan yerinde iskelet; yayına alırken buton "Yayına Alınıyor" der ve ikinci kez basılamaz · hata: eksik alanın altında yapılacak iş yazar ("Hizmetin süresini yaz", "En az bir gün için saat seç"); bağlantı koparsa "Salon yayına alınamadı. Bağlantını kontrol edip yeniden dene." ve buton yeniden basılabilir, yazılanlar silinmez; yarıda çıkan geri gelince kaldığı adımdan başlar ve "Kaldığın yerden devam ediyorsun" yazısını görür · bitti: "Salonun yayında", altında girilen ad, saatler ve hizmet; "Şimdi yapman gereken bir şey yok. Kalan bilgileri istediğin zaman ekleyebilirsin."

### Kalan Bilgiler (/setup, salon yayına girdikten sonra)
**Kim**: salonu yayında olan kuaför, vakit bulduğunda, telefonda
**Tek İş**: eksik bir bilgiyi tamamlamak
**Kalıp**: Görev Listesi
**Birincil Eylem**: "Vergi Numarasını Kaydet" (tek satır açılır, buton açık satırın adını taşır; kapalı satırlarda buton yok)
**Sıradaki Adım**: kaydedilen satır yerinde kapanıp soluklaşır, sayaç "11 bilginin 1'i tamam" olur; kuaför başka satır açar ya da çıkar, sıra zorlanmaz
**Durumlar**: boş: hiçbiri girilmemişken 11 satır fiille başlar ("Vergi Numarasını Ekle", "Sosyal Hesapları Ekle", "Kapak Görselini Ekle"), üstte "Salonun yayında. Bunlar isteğe bağlı." · yükleniyor: satır biçiminde iskelet; kaydederken yalnız açık satırın butonu bekler · hata: açık satırın içinde neyin kaydedilemediği ve yeniden deneme ("Vergi numarası kaydedilemedi. Yeniden dene."), yazılan durur · bitti: "Bütün bilgiler tamam", satırlar değiştirilebilir halde kalır

ÇIKAR:
- Tek sayfada 14 alan: çoğu kullanıcı yarıda bırakıyor; yerine ekran başına tek soru geçer.
- Zorunlu olmayan 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) kurulum akışından: yayına çıkmak için gerekmiyor; silinmez, Kalan Bilgiler listesine çekilir.
- En alttaki "Kaydet": ne olacağını söylemiyor ve sona kadar kaydırtıyor; yerine adımın ve işin adını taşıyan buton gelir.

KORU:
- Yayın şartı olan üçlü (salon adı, çalışma saatleri, ad, süre ve fiyatıyla en az bir hizmet): bunlardan biri eksikken salon yayına çıkamaz.
- 14 alanın tamamı: 11'i ertelenir, hiçbiri üründen kalkmaz.
- /setup adresi: kurulum da kalan bilgiler de aynı yerde durur, kuaför yeni bir yer öğrenmez.
