KARAR: Kurulum, yayına çıkmak için gereken üç soruya iner (salon adı, çalışma saatleri, ilk hizmet) ve Soru Solda, Sonuç Sağda kalıbıyla ekran başına tek soru sorulur; telefonda önizleme sorunun altına iner. Neden: iş tek oturuşta biten, üç kararlık bir kurulum; kuaför akşam telefonda 14 alanla değil tek soruyla karşılaşır ve üçüncü cevapta yayına çıkar. Tek uzun formdan ve her şeyi bir kerede toplamaktan vazgeçildi; kalan 11 alan yayından sonra açılan ayrı bir görev listesine geçer, bedeli bazı salonların bu bilgiler eksikken yayında olmasıdır.

### Kurulum (/setup)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda, tek elle
**Tek İş**: salonu yayına çıkarmak
**Kalıp**: Soru Solda, Sonuç Sağda (üç adım: 1. "Salonunun adı ne?" · 2. "Hangi gün ve saatlerde açıksın?" · 3. "İlk hizmetin ne?": ad, süre, fiyat). Üstte "3 sorudan 1'i"; önizleme yalnız girilen bilgiyi gösterir; "Geri" ve birincil buton ekranın altında sabit
**Birincil Eylem**: "Salonu Yayına Al" (üçüncü adımda; ilk iki adımda aynı yerdeki tek dolgulu buton "Saatlere Geç" ve "Hizmete Geç" der)
**Sıradaki Adım**: her cevaptan sonra sıradaki soru aynı yerde açılır; yayına alınca ekran yerinde bitişe döner ve tek iş olarak "Kalan Bilgileri Gör" sunar
**Durumlar**: boş: ilk soru açık, alan boş, önizleme alanında "Salonunun adını yaz, burada görünsün" · yükleniyor: adım açılırken soru ve alan iskeleti; yayına alırken buton "Yayına Alınıyor" der ve ikinci kez basılmaz · hata: eksik ya da yanlış cevapta alanın altında yapılacak iş ("Hizmetin fiyatını yaz"); bağlantı koparsa "Yayına alınamadı. Bağlantını kontrol et, yeniden dene" ve "Yeniden Dene", yazılanlar silinmez · yarıda kalırsa: her adımın cevabı kaydedilir, dönünce kaldığı sorudan açılır ve "Kaldığın yerden devam ediyorsun" yazar · bitti: "Salonun yayında", altında girilen ad, saatler ve hizmet; "Şu an yapman gereken başka bir şey yok. Kalan bilgileri istediğin zaman ekleyebilirsin"

### Kalan Bilgiler (/setup/details)
**Kim**: salonu yayında olan kuaför, sonraki bir gün, müşteri aralarında, telefonda
**Tek İş**: isteğe bağlı bilgilerden elindekini eklemek
**Kalıp**: Görev Listesi (11 alan fiille başlayan satırlar olur: "Vergi Numarasını Ekle", "Sosyal Hesapları Ekle", "Kapak Görselini Ekle"; iki durum yeter: bekliyor ve eklendi; sıra zorunlu değil)
**Birincil Eylem**: "Bilgiyi Kaydet" (dokunulan satır yerinde açılır, aynı anda tek satır açıktır; satırlarda dolgulu buton yoktur)
**Sıradaki Adım**: kaydedilen satır yerinde kapanıp solar, sayaç güncellenir ("11 bilginin 4'ü tamam"); kuaför istediği satıra geçer ya da çıkar, eklenmeyen satır listede bekler
**Durumlar**: boş: hiçbiri girilmemişken "Salonun yayında. Bunları istediğin zaman ekleyebilirsin" ve 11 bekleyen satır · yükleniyor: satır iskeletleri · hata: açık satırın altında "Kaydedilemedi. Bağlantını kontrol et, yeniden dene" ve "Yeniden Dene", yazılan durur; liste açılmazsa aynı biçimde neden ve "Yeniden Dene" · bitti: "Bütün bilgiler tamam. Yapman gereken bir şey yok", satırlar düzeltmek için dokunulabilir kalır

ÇIKAR:
- 14 alanlı tek form: hepsi aynı güçte konuşuyor, yayın için gereken üç bilgi kalan 11 alanın arasında ayırt edilmiyor.
- Zorunlu olmayan 11 alan (vergi no, sosyal hesaplar, kapak görseli gibi) kurulumdan geri çekilir: yayına çıkmayı beklettikleri için; silinmez, Kalan Bilgiler listesine taşınır.
- En alttaki "Kaydet": ne olacağını söylemiyor ve ancak bütün formun sonunda geliyor; yerini adımın işini söyleyen buton ve adım adım kayıt alır.

KORU:
- Yayın şartı olan üç bilgi (salon adı, çalışma saatleri, ad, süre ve fiyatıyla en az bir hizmet): bunlar olmadan yayına çıkılamaz, hiçbiri atlanabilir yapılmaz.
- Kalan 11 alanın kendisi: sonradan girilebiliyor, hiçbiri üründen kaldırılmaz.
- /setup adresi: kurulumun başladığı yer değişmez.
