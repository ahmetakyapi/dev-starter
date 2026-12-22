KARAR: 14 alanlı form, yalnız yayına çıkmak için gerekenleri soran üç ekranlık bir Adım Akışı olur (salon adı, çalışma saatleri, ilk hizmet); kalan 11 alan yayından sonra Görev Listesine geçer. Çünkü ilk üçü tek oturuşta, telefonda biten zorunlu kararlar, diğerleri günlere yayılabilen işler; bugünkü form ikisini aynı ağırlıkta gösterdiği için kuaför bitişi göremiyor. Vazgeçilen: her şeyi tek seferde toplamak (bedeli, bazı salonlar yayına kapak görseli ya da sosyal hesap olmadan çıkar) ve canlı önizleme (telefonda klavye açıkken soruya yer kalmaz).

### Salon Adı (/setup/name)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda, yorgun
**Tek İş**: salonun adını yazmak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Saatlere Geç"
**Sıradaki Adım**: ad kaydedilir, çalışma saatleri açılır; üstte "3 adımın 2'si" yazar
**Durumlar**: boş: tek alan, üstünde "Salonunun adı ne?", altında "Üç kısa adımda yayındasın, kalanını sonra eklersin" · yükleniyor: buton yerinde "Kaydediliyor" der, ad ekranda kalır · hata: ad boşsa alanın altında "Salon adını yaz, müşterilerin seni bu adla görecek"; bağlantı koparsa "Kaydedilemedi, yazdığın duruyor" + "Yeniden Dene" · bitti: ad kayıtlı; yarıda çıkan dönünce kaldığı adımdan açılır ve "Kaldığın yerden devam ediyorsun" yazar

### Çalışma Saatleri (/setup/hours)
**Kim**: adını yazmış, haftalık düzenini ezbere bilen kuaför
**Tek İş**: hangi günler, hangi saatler arasında açık olduğunu girmek
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Hizmete Geç"
**Sıradaki Adım**: saatler kaydedilir, ilk hizmet açılır; üstte "3 adımın 3'ü" yazar
**Durumlar**: boş: "Hangi günler açıksın?" sorusu ve yedi gün, hiçbiri seçili değil; gün seçilince açılış ve kapanış saati altında belirir · yükleniyor: buton "Kaydediliyor" der, seçimler ekranda kalır · hata: ilgili günün altında "Salı için kapanış, açılıştan sonra olmalı"; hiç gün yoksa "En az bir açık gün seç"; bağlantı koparsa seçimler durur + "Yeniden Dene" · bitti: saatler kayıtlı; "Geri" ile dönünce seçilenler aynen durur

### İlk Hizmet (/setup/service)
**Kim**: yayına bir adımı kalmış kuaför
**Tek İş**: tek bir hizmeti ad, süre ve fiyatıyla girip yayına çıkmak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al"
**Sıradaki Adım**: salon yayına girer, bitiş ekranı açılır ve kalan bilgileri gösterir
**Durumlar**: boş: "En çok yaptığın hizmet hangisi?" sorusu, üç alan (ad, süre, fiyat), altında "Bir tane yeter, diğerlerini sonra eklersin" · yükleniyor: buton "Yayına alınıyor" der ve ikinci basışı almaz · hata: eksik alanın altında "Fiyatı yaz, örneğin 400"; yayına alınamazsa "Salon henüz yayında değil, bilgilerin kayıtlı" + "Yeniden Dene" · bitti: "Salonun yayında" başlıklı ekrana geçer

### Salonun Yayında (/setup/details)
**Kim**: yayına yeni çıkmış kuaför; bu akşam bırakabilir ya da başka gün boş vaktinde döner
**Tek İş**: kalan 11 bilgiyi istediği zaman, birer birer tamamlamak
**Kalıp**: Görev Listesi (en üstte tek Sıradaki Adım kartı)
**Birincil Eylem**: "Kapak Görseli Ekle"
**Sıradaki Adım**: görsel eklenince kart kısa bir onay gösterir ve yerini sıradaki eksik bilgiye bırakır; "Sonra Yap" denen iş listede kalır
**Durumlar**: boş: ilk açılışta "Salonun yayında. Şu an yapman gereken bir şey yok", altında kapak görseli kartı ve "11 bilginin 0'ı tamam" · yükleniyor: başlık durur, kart ve satırlar iskelet olur · hata: yalnız ilgili satırda neden + "Yeniden Dene"; salonun yayında kaldığı yazar · bitti: kart kalkar, "Salon bilgilerin tamam" yazar, satırlar düzenlemek için durur

ÇIKAR:
- 14 alanlı tek form: zorunlu ile isteğe bağlıyı ayırmıyor, bitişi göstermiyor.
- Kalan 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) ilk kurulumdan: yayına çıkmak için gerekmiyor; silinmez, yayından sonraki listeye çekilir.
- En alttaki tek "Kaydet": ne olacağını söylemiyor ve emeği sona kadar riske atıyor; her adım kendi kaydını yapar, son buton yayını adıyla söyler.
KORU:
- Yayın şartı olan üç bilgi (salon adı, çalışma saatleri, ad + süre + fiyatıyla en az bir hizmet): bunlar olmadan randevu alınamaz, hiçbiri atlanamaz.
- 14 alanın tamamı: hiçbir veri kaybolmaz, yalnız sorulma zamanı değişir.
- Ürünün mevcut renk ve yazı kimliği: sorun görünüşte değil, sorma sırasında.
