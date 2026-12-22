KARAR: 14 alanlı tek form, yalnız yayına çıkmak için gerekenleri soran üç adımlık bir akışa iner: salon adı, çalışma saatleri, ilk hizmet. Kuaför akşam, telefonda ve ilk kez kuruyor; ekran başına tek soru ve altında yazdıkça dolan sonuç, onu yarıda bırakmadan yayına götürür. Kalan 11 alan yayından sonraya, sırası serbest bir listeye geçer. Vazgeçilen: her bilgiyi baştan toplamak; bedeli, salonun ilk gün vergi no, sosyal hesaplar ya da kapak görseli olmadan yayında olabilmesi.

### Salon Kurulumu (/setup)
**Kim**: kuaför, ilk kurulumunda, akşam, telefonda
**Tek İş**: salonu yayına çıkarmak
**Kalıp**: Soru Solda, Sonuç Sağda (telefonda sonuç sorunun altında, eylem çubuğu ekranın altında sabit). Üç adım: 1) "Salonunun adı ne?" 2) "Hangi gün ve saatlerde açıksın?" 3) "İlk hizmetini ekle": ad, süre, fiyat. Üstte "3 adımın 1'i" yazar; önizleme yalnız girilen bilgiyi gösterir
**Birincil Eylem**: "Salonu Yayına Al" (son adımda; ara adımlarda aynı yerdeki tek buton gideceği adımı söyler: "Çalışma Saatlerine Geç", "İlk Hizmete Geç")
**Sıradaki Adım**: salon yayına çıkar, akış yerinde bitiş özetine döner; oradan kalan bilgilere geçilebilir, geçmek zorunlu değildir
**Durumlar**: boş: ilk soru açık, alan boş, önizlemede uydurma ad ya da saat yok · yükleniyor: butonda "Yayına Alınıyor", ikinci kez basılamaz, girilenler ekranda durur · hata: eksik alanın altında yapılacak iş yazar ("Hizmetin fiyatını yaz"); yayına alma başarısızsa "Salon yayına alınamadı. Yeniden dene." ve buton yerinde kalır, yazılanlar silinmez; yarıda çıkan dönünce kaldığı adımdan açılır ve "Kaldığın yerden devam ediyorsun" yazar · bitti: "Salonun yayında", salon adı, saatler ve ilk hizmetin özeti, altında "Kalan bilgileri istediğin zaman ekleyebilirsin" ve "Kalan Bilgileri Aç"

### Kalan Bilgiler (/setup/details)
**Kim**: salonu yayında olan kuaför, vakit bulduğunda, telefonda
**Tek İş**: sonraya bırakılan bilgileri tamamlamak
**Kalıp**: Görev Listesi (11 satır, sıra serbest, iki durum: bekliyor ve bitti; satır adı fiille başlar: "Vergi Numarasını Ekle", "Sosyal Hesapları Ekle", "Kapak Görselini Ekle"; dokunulan satır yerinde açılır, aynı anda tek satır açık kalır)
**Birincil Eylem**: "Bilgiyi Kaydet" (yalnız açık satırda görünür)
**Sıradaki Adım**: kaydedilen satır yerinde kapanıp soluklaşır, sayaç "11 bilginin 1'i tamam" olur; kuaför başka satır seçer ya da çıkar, kalanlar listede bekler
**Durumlar**: boş: hiçbiri girilmemişken "Salonun yayında. Bunları istediğin zaman ekleyebilirsin." ve 11 bekleyen satır · yükleniyor: liste için satır iskeleti, kaydederken yalnız o satırın butonu bekler · hata: açık satırın altında "Kaydedilemedi. Yeniden dene.", yazılan silinmez, diğer satırlar kullanılabilir · bitti: "Bütün bilgiler tamam"; satırlar soluk durur, dokununca düzenlenir

ÇIKAR:
- 14 alanın tek ekranda durması: zorunlu olanla sonraya kalabilen aynı güçte görünüyor, kullanıcıların çoğu yarıda bırakıyor.
- Yayın için gerekmeyen 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi): kurulum akışından geri çekilir, silinmez; Kalan Bilgiler listesine geçer.
- En alttaki "Kaydet": ne olacağını söylemiyor ve bütün formun sonunda bekliyor; yerine her adımda gideceği yeri, sonda "Salonu Yayına Al" işini söyleyen buton gelir.

KORU:
- Salon adı, çalışma saatleri ve en az bir hizmet (ad, süre, fiyat) zorunluluğu: yayına çıkmanın şartı bunlar, hiçbiri atlanamaz.
- 14 alanın tamamı: bilgi kaybı yok, yalnız sorulduğu an değişiyor.
- /setup adresi: kurulum aynı yerden başlar.
