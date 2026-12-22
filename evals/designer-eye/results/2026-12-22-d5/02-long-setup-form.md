KARAR: Tek form ikiye bölünür: yayına çıkmak için gereken üç bilgi, ekran başına tek soruluk Adım Akışı olur; kalan 11 alan yayından sonra açılan Görev Listesi'ne taşınır. Çünkü ilk kurulum tek oturuşluk, sırası belli ve kısa bir iştir; kalan alanlar ise sırası esnek, günlere yayılabilen ve yayını bekletmemesi gereken işlerdir. Vazgeçilen: her şeyi bir kerede toplamak ve canlı önizleme (telefonda klavye açıkken görünmez); bedeli, salonun ilk gün kapak görseli gibi ayrıntılar eksikken yayına çıkmasıdır.

### Salonu Kur (/setup)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda, iş çıkışı yorgun
**Tek İş**: salonu randevuya açacak üç bilgiyi girip yayına çıkmak
**Kalıp**: Adım Akışı (3 adım, ekran başına tek soru: "Salonunun adı ne?" → "Hangi gün ve saatlerde açıksın?" → "İlk hizmetin ne?": ad, süre, fiyat)
**Birincil Eylem**: "Salonu Yayınla" (son adımda; ilk iki adımda aynı yerdeki tek buton "Devam")
**Sıradaki Adım**: "Devam" cevabı kaydedip sıradaki soruyu açar; "Salonu Yayınla" salonu yayına alır ve aynı yerde bitiş özetini gösterir, oradan Salon Bilgileri'ne geçilir
**Durumlar**: boş: ilk soru açık, üstte "3 adımın 1'i", altında "Kalan bilgileri yayından sonra ekleyebilirsin"; yarıda bırakan dönünce kaldığı adımda açılır: "Kaldığın yerden devam ediyorsun, yazdıkların duruyor" · yükleniyor: buton yerinde "Yayınlanıyor…" olur ve ikinci kez basılmaz, cevaplar ekranda kalır · hata: eksik alanın altında ne yapılacağı ("Hizmetin süresini yaz, randevu aralığı buna göre açılır"); bağlantı koparsa "Yayınlanamadı, yazdıkların duruyor" + "Yeniden Dene" · bitti: "Salonun yayında. Müşterilerin randevu alabilir, şu an yapman gereken bir şey yok." + ad, saatler ve hizmetin özeti + "Salon Bilgilerini Tamamla"

### Salon Bilgileri (/setup/details)
**Kim**: salonu yayında olan kuaför, müşteri arasında ya da başka bir akşam, telefonda, birkaç dakikası var
**Tek İş**: eksik kalan isteğe bağlı bilgileri istediği zaman, tek tek tamamlamak
**Kalıp**: Görev Listesi (üstte tek sıradaki iş, altında kalanlar; sıra zorunlu değil, her satır yalnız kendi alanını açar)
**Birincil Eylem**: "Kapak Görselini Ekle" (üstteki sıradaki işin adını taşır, iş değişince etiket de değişir)
**Sıradaki Adım**: bilgi kaydedilince satır soluklaşıp tik alır, sıradaki eksik iş kartın yerine gelir; "Sonra Yap" denen iş listede bekler
**Durumlar**: boş: "Salonun yayında. Bu 11 bilgi isteğe bağlı, istediğin zaman ekle." + ilk iş · yükleniyor: sıradaki iş ve satırların yerinde iskelet · hata: açık alanın altında neden ve çözüm ("Görsel yüklenemedi, bağlantını kontrol et") + "Yeniden Dene"; girilen silinmez, salon yayında kalır · bitti: "Bütün bilgiler tamam, yapman gereken bir şey kalmadı"; satırlar düzenlemek için açık kalır

ÇIKAR:
- 14 alanlı tek form: ilk bakışta bütün yükü gösteriyor, zorunluyla isteğe bağlıyı aynı güçte konuşturuyor; yarıda bırakmanın en olası nedeni bu.
- Vergi no, sosyal hesaplar, kapak görseli ve kalan isteğe bağlı alanlar (toplam 11) ilk kurulumdan çıkar: yayına çıkmak için gerekmiyor. Silinmez, Salon Bilgileri'ne taşınır.
- En alttaki "Kaydet": ne olacağını söylemiyor ve emeği sona kadar riske atıyor. Yerine adım adım kayıt ve "Salonu Yayınla" gelir.
- İkinci ve sonraki hizmetler ilk kurulumda sorulmaz: yayın için bir hizmet yeter.

KORU:
- Üç zorunlu bilgi (salon adı, çalışma saatleri, bir hizmetin adı, süresi ve fiyatı): bunlar olmadan yayına çıkılamaz, atlanamaz.
- 11 isteğe bağlı alanın kendisi: ürün bunları istiyor; değişen yalnız sorulduğu an.
- /setup adresi: kurulumun girişi aynı kalır, yarıda bırakan aynı yere döner.
