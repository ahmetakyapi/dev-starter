KARAR: Kalıp İçerik + Özellik Paneli: kullanıcı tek bir etkinliği anlayıp "alıyor muyum?" kararını veriyor; telefonda panel, başlığın altında kısa bir olgu özetine iner ve "Bilet Al" hemen onu izler. Kalabalığı yapan degrade değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazıdır; sakinlik bunları geri çekerek gelir, mor-turuncu gece degradesi ve kalın başlık olduğu gibi kalır. Vazgeçilen: nötr gri ürün diline geçmek (kimlik değişikliği ayrı bir karardır, alınmadı) ve aciliyet yazısının satış baskısı; bedeli, Paylaş ile Takvime Ekle'nin daha az göze çarpmasıdır.

### Etkinlik (/events/[slug])
**Kim**: akşam, telefonda, iki kişilik bilet arayan konser izleyicisi
**Tek İş**: bu konsere gidip gitmeyeceğine karar verip bilet alımını başlatmak
**Kalıp**: İçerik + Özellik Paneli (telefonda sıra: degrade kahraman ve kalın başlık, etiketi soluk değeri açık tonda olgu satırları, "Bilet Al", altında sessiz Paylaş ve Takvime Ekle, sonra etkinlik açıklaması)
**Birincil Eylem**: "Bilet Al" (ekrandaki tek dolgulu buton, markanın var olan birincil rengiyle düz dolgu; telefonda tam genişlik, en az 44 px, 390 px'te ilk ekranda görünür)
**Sıradaki Adım**: "Bilet Al"a basınca bu etkinliğin var olan bilet alma adımı açılır; kullanıcı etkinliği yeniden aramaz, iki kişilik alımına orada devam eder
**Durumlar**: boş: görmedim; bilgisi girilmemiş olgu satırı çizilmez, etkinlik bulunamazsa "Bu etkinliği bulamadık" ve "Etkinliklere Dön" · yükleniyor: görmedim; degrade zemin hemen durur, başlık, olgu satırları ve buton yeri aynı ölçüde iskeletle tutulur, içerik gelince sayfa zıplamaz · hata: görmedim; olguların yerinde "Etkinlik bilgileri yüklenemedi. Bağlantını kontrol edip yeniden dene." ve "Yeniden Yükle", bilet adımı açılmazsa neden butonun altında yazar ve kullanıcı bu ekranda kalır · bitti: bu ekranın işi bilet alma adımı açılınca biter; etkinliğin tarihi geçmişse "Bu etkinlik sona erdi" yazar, "Bilet Al" kalkar, "Etkinliklere Dön" gelir

ÇIKAR:
- Dönen "SON BİLETLER" yazısı tamamen kalkar: arkasında stok bilgisi yok, yani doğrulanamayan bir aciliyet iddiası; sürekli hareketi de gözü karardan çalıyor. Yerine başka bir stok yazısı konmaz.
- Paylaş ve Takvime Ekle'nin dolgusu kalkar: ikisi de ikincil iş, "Bilet Al" ile yarışıyor. "Bilet Al"ın altında, 16 px ikonlu ve yazılı sessiz butonlar olarak kalırlar; dokunma alanı en az 44 px.
- Altı renkli rozet kalkar: altısı birden renkliyken hiçbiri anlam taşımıyor. Karar için gereken bilgi (tarih, yer gibi) düz olgu satırına taşınır, tür belirten en çok iki etiket tek sakin tonda kalır, başlığı ya da olguları tekrarlayan silinir.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`'de marka kimliği ve değiştirme kararı yok. Rengi ve kahramandaki yeri aynı kalır, soldurulmaz; üstündeki metnin kontrastı degradenin en açık noktasında ölçülür.
- Kalın başlık: o da marka kimliği ve etkinliğin adını ilk bakışta söylüyor; çevresi sessizleşince zaten öne çıkar, büyütülmesi gerekmez.
- "Bilet Al" etiketi, Paylaş ve Takvime Ekle işlevleri: etiket işin adını söylüyor, iki işlev de iki kişilik planı haber vermeye ve hatırlamaya yarıyor; değişen yalnız ağırlıkları.
