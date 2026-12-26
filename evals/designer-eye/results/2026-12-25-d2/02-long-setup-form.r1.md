KARAR: 14 alanlı tek form, ekran başına tek soru soran üç adımlık akışa döner ve yalnız yayın için gerekenler sorulur: salon adı, çalışma saatleri, ilk hizmet. Kalan 11 alan kurulumdan çıkar ve sonraya kalır; bedeli, salonun ilk yayında bu bilgiler olmadan görünmesidir.

### Salon Adı (/setup/name)
**Kim**: Kuaför, ilk kurulum, akşam, telefonda
**Tek İş**: Salonun adını vermek
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Saatlere Geç"
**Sıradaki Adım**: Çalışma saatleri sorusu açılır; üstte "3 adımın 2'si" yazar
**Durumlar**: boş: tek alan "Salonunun adı ne?" · yükleniyor: buton genişliği değişmeden bekleme gösterir · hata: alanın altında "Salon adını yaz" · bitti: ad saklanır, geri dönünce yazılı durur

### Çalışma Saatleri (/setup/hours)
**Kim**: Aynı kuaför, ikinci adım
**Tek İş**: Hangi gün, hangi saatlerde açık olduğunu belirtmek
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Hizmete Geç"
**Sıradaki Adım**: İlk hizmet sorusu açılır; "Geri" ile ada dönülebilir
**Durumlar**: boş: günler ve saat seçimi, "Hangi saatlerde açıksın?" · yükleniyor: buton içinde bekleme · hata: ilgili günün altında "Kapanış saatini açılıştan sonraya al" ya da "En az bir gün seç" · bitti: saatler saklanır

### İlk Hizmet (/setup/service)
**Kim**: Aynı kuaför, son adım
**Tek İş**: En az bir hizmeti girip salonu yayına almak
**Kalıp**: Adım Akışı
**Birincil Eylem**: "Salonu Yayına Al"
**Sıradaki Adım**: Bitiş görünümü salonun yayında olduğunu söyler; kalan bilgilerin sonradan girilebileceği ve yayını engellemediği yazar
**Durumlar**: boş: ad, süre, fiyat alanları ("İlk hizmetini ekle") · yükleniyor: "Salonu Yayına Al" genişliği değişmeden bekler, ikinci basış yok sayılır · hata: eksik alanın altında ne yazılacağı; yayın başarısızsa "Salon yayına alınamadı, yeniden dene", yazılanlar durur · bitti: "Salonun yayında"

ÇIKAR: Vergi no, sosyal hesaplar, kapak görseli ve diğer sonradan girilebilen alanlar, toplam 11 alan (yayın için gerekmiyor, ilk kurulumu uzatıyor; silinmez, kurulumdan sonraya taşınır) · en alttaki tek "Kaydet" (ne olacağını söylemiyor; her adımın butonu gideceği yeri, sonuncusu işi söyler)
KORU: Salon adı, çalışma saatleri, hizmetin adı, süresi ve fiyatı (yayın şartı) · 11 alanın sonradan girilebilmesi (bilgi kaybolmamalı)
