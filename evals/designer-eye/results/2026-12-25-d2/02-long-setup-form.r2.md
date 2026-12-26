KARAR: 14 alanlı form, yayına çıkmak için gereken üç konuyu sırayla soran bir adım akışına bölünür; kalan 11 alan yayından sonraya, isteğe bağlı ayrı bir ekrana geçer. Canlı önizlemeden vazgeçildi, çünkü üründe böyle bir görünüm olduğu bilinmiyor; bedeli tek sayfa yerine üç geçiş. Öneri: her adım geçişte kaydedilsin, dönen kuaför kaldığı yerden devam etsin.

### Salon Adı (/setup/name)
**Kim**: salonunu ilk kez kuran kuaför, akşam, telefonda
**Tek İş**: salona ad vermek
**Kalıp**: Adım Akışı. "Adım 1 / 3", tek soru: "Salonunun adı ne?"
**Birincil Eylem**: "Saatlere Geç"
**Sıradaki Adım**: çalışma saatleri sorulur
**Durumlar**: boş: alan boş, altında örnek yerine yalnız "Salon adı" etiketi · yükleniyor: buton meşgul görünür, genişliği değişmez · hata: "Salon adını yaz"; gönderilemezse "Geçilemedi. Yeniden dene.", yazılan durur · bitti: 2. adım açılır

### Çalışma Saatleri (/setup/hours)
**Kim**: aynı kuaför
**Tek İş**: salonun açık olduğu gün ve saatleri girmek
**Kalıp**: Adım Akışı. "Adım 2 / 3", gün listesi, telefonda saat seçici; "Geri" metin butonu
**Birincil Eylem**: "Hizmete Geç"
**Sıradaki Adım**: ilk hizmet sorulur
**Durumlar**: boş: hiçbir gün seçili değil · yükleniyor: buton meşgul · hata: "En az bir günün saatini gir"; "Kapanış saati açılıştan sonra olmalı" · bitti: 3. adım açılır

### İlk Hizmet (/setup/service)
**Kim**: aynı kuaför
**Tek İş**: ilk hizmeti girip salonu yayınlamak
**Kalıp**: Adım Akışı. "Adım 3 / 3", tek konu: ad, süre, fiyat; fiyat ve süre sayısal klavyeyle
**Birincil Eylem**: "Salonu Yayınla"
**Sıradaki Adım**: salon yayına çıkar, diğer bilgiler ekranı "Salonun yayında" başlığıyla açılır
**Durumlar**: boş: üç alan boş · yükleniyor: buton meşgul, ikinci basış yok sayılır · hata: eksik alanın altında "Hizmet adını yaz" / "Süreyi gir" / "Fiyatı gir"; yayınlanamazsa "Salon yayınlanamadı. Yeniden dene.", yazılanlar durur · bitti: "Salonun yayında"

### Diğer Bilgiler (/setup/details)
**Kim**: salonunu yeni yayınlamış kuaför, isterse şimdi, isterse sonra
**Tek İş**: kalan bilgileri isteğe bağlı tamamlamak
**Kalıp**: Form. 11 alan kısa gruplar halinde, hiçbiri zorunlu değil; üstte "Salonun yayında. Bunları sonra da girebilirsin." ve atlamak için "Şimdilik Geç" metin bağlantısı
**Birincil Eylem**: "Bilgileri Kaydet"
**Sıradaki Adım**: bilgiler kaydedilir, kullanıcıya kaydedildiği söylenir; başka yapması gereken yoktur
**Durumlar**: boş: alanlar boş, ekran bu haliyle geçilebilir · yükleniyor: buton meşgul · hata: ilgili alanın altında neyin düzeltileceği; kaydedilemezse "Kaydedilemedi. Yeniden dene." · bitti: "Bilgiler kaydedildi"

ÇIKAR: İlk akıştan 11 isteğe bağlı alan (yayın için gerekmiyor, yarıda bırakmaya yük bindiriyor). En alttaki genel "Kaydet" (ne olacağını söylemiyor; yerine adımın adını taşıyan butonlar).
KORU: 14 alanın hepsi (hiçbiri silinmiyor, yalnız sırası değişiyor). Üç zorunlu konu: salon adı, çalışma saatleri, en az bir hizmet. Geri dönünce yazılanların durması.
