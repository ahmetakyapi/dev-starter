KARAR: Kurulum, ekran başına tek soru soran üç adımlık bir akışa iner: salon adı, çalışma saatleri, ilk hizmet; üçüncü adım salonu yayına alır. Kuaför akşam telefonda, tek oturuşta bitirebilsin diye yalnız yayın için gerekenler sorulur; kalan 11 alan yayından sonra, sırası serbest bir görev listesinde durur. Vazgeçilen: her şeyi tek seferde toplamak; bedeli, salonların bir kısmının vergi no ya da kapak görseli eksikken yayında olması. Telefonda klavye açıkken yer kalmadığı için canlı önizleme de konmaz.

### Salon Kurulumu (/setup)
**Kim**: kuaför, ilk kez kuruyor, akşam, telefonda
**Tek İş**: salonu yayına çıkarmak
**Kalıp**: Adım Akışı (1/3 "Salonunun adı ne?" · 2/3 "Hangi gün ve saatlerde açıksın?" · 3/3 "İlk hizmetin ne?": ad, süre, fiyat)
**Birincil Eylem**: "Salonu Yayınla" (son adımda; önceki adımlarda aynı yerdeki tek dolgulu buton "Saatlere Geç", sonra "Hizmete Geç" der. Altta sabit çubukta, solunda sakin "Geri")
**Sıradaki Adım**: her adım geçilince kaydedilir ve sonraki soru açılır; "Salonu Yayınla"dan sonra aynı adreste yayın onayı ve kalan bilgiler listesi gelir
**Durumlar**: boş: ilk açılışta 1. adım, boş ad alanı ve "3 adımda yayındasın"; saatler hazır değerle doldurulmaz · yükleniyor: basılan butonda "Kaydediliyor", son adımda "Yayınlanıyor"; yazılanlar ekranda kalır, ikinci basış alınmaz · hata: eksik alanın altında yapılacak iş ("Hizmetin fiyatını yaz"); kayıt ya da yayın başarısızsa butonun üstünde "Kaydedilemedi. Yeniden dene." ya da "Yayınlanamadı. Yeniden dene.", yazılan silinmez; yarıda çıkan dönünce kaldığı adımdan açar ve "Kaldığın yerden devam ediyorsun" yazısını görür · bitti: "Salonun yayında", altında girdiği ad, saatler ve hizmet; "Zorunlu başka bilgi yok, kalanları istediğin zaman ekleyebilirsin"

### Kalan Bilgiler (/setup, yayından sonra)
**Kim**: salonu yayında olan kuaför, boş bir anında, telefonda
**Tek İş**: zorunlu olmayan 11 bilgiden elinde olanı eklemek
**Kalıp**: Görev Listesi (satırlar fiille başlar: "Kapak Görselini Ekle", "Vergi Numarasını Ekle", "Sosyal Hesapları Ekle"; iki durum: bekliyor, bitti)
**Birincil Eylem**: "Kapak Görselini Kaydet" (açılan satırın tek dolgulu butonu, her satırda kendi işinin adını taşır; liste kapalıyken dolgulu buton yoktur, satırın tamamına basılır)
**Sıradaki Adım**: satır kapanır, soluklaşıp tik alır, sayaç "11 bilginin 1'i tamam" olur; kuaför istediği satırdan sürer ya da çıkar, sıra zorlanmaz
**Durumlar**: boş: hiçbiri girilmemişken "11 bilginin 0'ı tamam" ve bütün satırlar açılabilir · yükleniyor: liste için satır iskeleti, kayıtta yalnız o satırda "Kaydediliyor" · hata: açık satırda "Kaydedilemedi. Yeniden dene.", girilen değer durur, öteki satırlar çalışır · bitti: "Bütün bilgiler tamam"; satırlar soluk kalır, değiştirmek için yine açılır

ÇIKAR:
- 14 alanın tek formda birlikte görünmesi: çoğu kullanıcı yarıda bırakıyor ve zorunlu olanla olmayan ayırt edilmiyor.
- Yayın için gerekmeyen 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) ilk kurulumdan: silinmez, yayından sonraki listeye çekilir; çünkü sonradan da girilebilir.
- En alttaki tek "Kaydet": ne olacağını söylemiyor ve bütün emeği sona bağlıyor; yerine adım adım kayıt ve işin adını taşıyan buton gelir.

KORU:
- Yayın şartı (salon adı, çalışma saatleri, ad, süre ve fiyatıyla en az bir hizmet): daha azıyla yayına çıkılamıyor, bu yüzden bu üç adım atlanamaz.
- 11 alanın kendisi: ürün bu bilgileri istiyor, değişen yalnız sorulduğu an.
- /setup adresi: kurulum için yeni bir yer öğretmeye gerek yok; yarıda kalan da aynı yere döner.
