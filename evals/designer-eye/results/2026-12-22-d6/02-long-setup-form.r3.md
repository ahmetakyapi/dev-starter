KARAR: Tek form, ekran başına tek soruluk üç adıma iner: salon adı, çalışma saatleri, ilk hizmet. Bu iş tek oturuşta biten kısa bir kurulumdur ve yayına çıkmak için yalnız bu üçü gerekir; kalan 11 alan yayından sonra, sırası serbest bir listede durur. Vazgeçilen: her şeyi bir kerede toplamak; bedeli, salonun ilk gün vergi no, sosyal hesap ve kapak görseli gibi bilgiler eksikken yayına çıkmasıdır.

### Kurulum (/setup)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda
**Tek İş**: salonu yayına çıkarmak
**Kalıp**: Soru Solda, Sonuç Sağda (telefonda tek sütun: üstte soru, altında o ana kadar girilenlerin önizlemesi, ekranın altında sabit Geri + birincil buton). Adımlar: 1) "Salonunun adı ne?" 2) "Hangi gün, hangi saatler açıksın?" 3) "İlk hizmetin ne?" (ad, süre, fiyat). Üstte "3 adımın 1'i" yazar.
**Birincil Eylem**: "Salonu Yayına Al" (yalnız üçüncü adımda; ilk iki adımda aynı yerde tek buton "Devam", çünkü sıra belli)
**Sıradaki Adım**: salon yayına çıkar, aynı yerde bitiş ekranı açılır ve kalan bilgilere geçiş verir
**Durumlar**: boş: ilk adım boş alanla açılır, "Salonunun adı ne?" sorulur, önizleme henüz görünmez · yükleniyor: adım açılırken soru ve alan iskeleti; yayına alırken buton "Yayına Alınıyor" der ve ikinci kez basılmaz · hata: eksik alanın altında ne yapılacağı yazar ("Salon adını yaz", "En az bir açık gün seç", "Hizmetin fiyatını yaz"); bağlantı koparsa "Yayına alınamadı. Bağlantını kontrol edip yeniden dene", yazılanlar silinmez; yarıda çıkan, kaldığı adımdan devam eder ve "Kaldığın yerden devam ediyorsun" yazısını görür · bitti: "Salonun yayında. Şu an yapman gereken başka bir şey yok." altında salon adı, saatler ve hizmetin özeti, tek buton "Kalan Bilgileri Gör"

### Salon Bilgileri (/setup/details)
**Kim**: salonu yayında olan kuaför, müsait bir anında, telefonda, birkaç dakikası var
**Tek İş**: sonraya kalan bilgilerden birini tamamlamak
**Kalıp**: Görev Listesi (11 alan, günlere yayılabilir ve sırası serbest; satır adı fiille başlar: "Vergi Numarasını Ekle", "Sosyal Hesapları Ekle", "Kapak Görseli Ekle"; yalnız iki durum var: bekliyor ve eklendi)
**Birincil Eylem**: "Bilgiyi Kaydet" (satıra dokununca açılan tek alanın altında; listede dolgulu buton yok)
**Sıradaki Adım**: kaydedilen satır yerinde soluklaşıp tik alır, "11 bilginin 1'i tamam" sayısı güncellenir, kuaför listeden istediği satıra geçer ya da çıkar
**Durumlar**: boş: hiçbiri girilmemişken "Salonun yayında. Bunları istediğin zaman ekleyebilirsin" ve bekleyen 11 satır · yükleniyor: satır iskeleti; kaydederken yalnız açık satırın butonu bekler · hata: açık alanın altında "Kaydedilemedi. Yeniden dene", yazılan ya da seçilen durur, öteki satırlar kullanılabilir · bitti: "Bütün bilgiler tamam", satırlar soluk durur ve dokununca değiştirilebilir

ÇIKAR:
- 14 alanlı tek form: çoğu kullanıcı yarıda bırakıyor, zorunlu ile isteğe bağlı aynı güçte duruyor.
- Vergi no, sosyal hesaplar, kapak görseli ve sonradan girilebilen öteki alanlar (toplam 11) kurulumdan geri çekilir: yayına çıkmak için gerekmiyor. Silinmez, Salon Bilgileri listesine taşınır.
- En alttaki "Kaydet": ne olacağını söylemiyor ve ancak bütün formun sonunda görünüyor; yerini "Salonu Yayına Al" alır.

KORU:
- Salon adı, çalışma saatleri ve en az bir hizmet (ad, süre, fiyat) zorunluluğu: yayının şartı bu, daha azıyla salon yayına çıkamaz.
- 11 alanın kendisi: ürün bu bilgileri topluyor, değişen yalnız sorulduğu an.
- /setup adresi: kurulum aynı yerden başlar.
