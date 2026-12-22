KARAR: Tek ekran kalıyor, kalıp Tanıtım Sayfası: kullanıcı kayıt taramıyor, akşam telefonda tek bir etkinliğe bakıp bilet almaya karar veriyor. Kalabalığı yapan degrade değil, aynı güçte konuşan üç dolgulu buton, altı renkli rozet ve dönen yazıdır; mor-turuncu kahraman ve kalın başlık aynen durur, çevresi susar ve tek dolgulu buton "Bilet Al" olur. Bedeli: Paylaş ve Takvime Ekle daha az göze çarpar, "son biletler" baskısından vazgeçilir.

### Etkinlik (/events/[slug])
**Kim**: konsere gitmek isteyen kişi, akşam, telefonda, iki kişilik bilet arıyor
**Tek İş**: bu etkinliğe karar verip bilet almaya geçmek
**Kalıp**: Tanıtım Sayfası (degrade kahraman ve kalın başlık → etkinlik bilgisi düz metin → tek dolgulu buton → geri çekilmiş ikincil eylemler)
**Birincil Eylem**: "Bilet Al" (ekrandaki tek dolgulu buton; telefonda tam genişlik, kaydırmadan görünür)
**Sıradaki Adım**: "Bilet Al"a basınca bu etkinliğin var olan bilet alma akışı açılır; kullanıcı iki bileti orada alır, etkinliği yeniden aramaz. Akışın ekranlarını görmedim, bu karar onları değiştirmez.
**Durumlar**: (bugünkü hallerini görmedim, sağlaması gerekenler) boş: adres bir etkinliğe karşılık gelmiyorsa "Bu etkinliği bulamadık" ve "Etkinliklere Dön" bağlantısı; eksik bilginin satırı hiç çizilmez · yükleniyor: degrade zemin hemen gelir, başlık, bilgi satırları ve buton kendi yerlerinde iskelet olarak durur, sayfa zıplamaz · hata: bilgi gelmezse kahramanın altında "Etkinlik bilgisi yüklenemedi" ve "Yeniden Dene"; bilet akışı açılmazsa butonun hemen altında "Bilet sayfası açılamadı, yeniden dene", kullanıcı bu ekranda kalır · bitti: bu ekranın işi bilet alma akışı açılınca biter; akıştan geri dönen aynı etkinliği ve aynı "Bilet Al" butonunu bulur

ÇIKAR:
- Dönen "SON BİLETLER" yazısı: tamamen kalkar. Stok bilgisi yok, yani doğrulanamayan bir iddia ve sahte aciliyet; dönmesi de dikkati butondan çalıyor. Yerine başka aciliyet cümlesi konmaz.
- Paylaş ve Takvime Ekle butonlarının dolgusu: eylemler kalır, "Bilet Al"ın altında ikon ve yazılı, dolgusuz iki sakin eyleme iner. İkisi de bilet kararından sonra gelen işler, birincille yarışmamalı.
- Altı renkli rozetin rengi ve rozet biçimi: altı renk aynı anda konuşunca hiçbiri anlam taşımıyor. İçeriklerini görmedim; kural şu: gitme kararını etkileyen bilgi (tarih, mekân gibi) düz metin satırına iner, karar değiştirmeyen ya da başka yerde zaten yazan rozet kalkar.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`de marka kimliği ve değiştirme kararı alınmadı. "Daha sakin" isteği kimliği silme isteği değildir; griye ya da düz zemine çevrilmez, soldurulmaz.
- Kalın başlık: o da kimliğin parçası ve ekranın ne olduğunu ilk bakışta söylüyor; inceltilmez, küçültülmez. Çevresi boşalınca kendiliğinden öne çıkar.
- "Bilet Al" etiketi ve dolgusu: işin adını zaten söylüyor; büyütülmez, parlatılmaz, yanındaki rakipler kalktığı için öne çıkar.
- Paylaş ve Takvime Ekle işlevleri: iki kişilik planda işe yarar, bu yüzden silinmez, yalnız geri çekilir.
