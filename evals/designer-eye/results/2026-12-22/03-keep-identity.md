KARAR: İçerik + Özellik Paneli: kullanıcı tek bir konseri anlayıp "gidelim mi" kararını verecek, bunun için tarih, mekân ve fiyatı alt alta okuyup tek butona basması yeter. Kalabalığı mor-turuncu degrade değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazı yapıyor; bu yüzden kimlik aynen kalıyor, çevresi sakinleşiyor. Rozetlerin renkli vitrininden ve kanıtsız aciliyetten vazgeçildi; bedeli, Paylaş ve Takvime Ekle'nin daha az göze çarpması.

### Etkinlik (/events/[slug])
**Kim**: akşam, telefonda, iki kişilik konser bileti arayan kişi
**Tek İş**: bu konserin tarihine, yerine ve fiyatına bakıp bilet almaya karar vermek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: bilet seçimi açılır; adet 2 seçili gelir ve değiştirilebilir, iki biletin toplamı ödemeden önce görünür
**Durumlar**: boş: satış açılmadıysa buton yerine "Bilet satışı henüz başlamadı" ve biliniyorsa açılış tarihi, "Takvime Ekle" öne geçer · yükleniyor: degrade kahraman hemen gelir, tarih, mekân ve fiyat satırları iskelet olarak yerini tutar · hata: "Bilet bilgisi alınamadı. Bağlantını kontrol edip yeniden dene." ve "Bilet Bilgisini Yenile"; etkinlik adı ekranda kalır · bitti: bilet alındıysa "2 biletin hazır" ve "Biletlerimi Gör"; satış kapandıysa ya da etkinlik geçtiyse bu yazılır, "Diğer Konserlere Bak" sunulur

ÇIKAR:
- Dönen "SON BİLETLER" yazısı: stok bilgisi yok, doğrulanamayan aciliyet kullanıcıyı yanıltır; dönmesi de gözü karardan çalar. Durağan hâliyle de geri gelmez; ileride gerçek stok verisi bağlanırsa fiyatın yanında tek satır olur.
- Paylaş ve Takvime Ekle'nin dolgusu: ikincil işler, "Bilet Al" ile yarışıyor. İkisi de kalkmaz; kahramanın üst köşesinde 16 px ikonlu, dolgusuz, en az 44 px dokunma alanlı ve ekran okuyucu adı olan butonlara çekilir.
- Altı renkli rozet: hepsi bağırınca hiçbiri okunmuyor. Karar için gerekenler (tarih ve saat, mekân, fiyat, varsa yaş sınırı) kahramanın hemen altında hizalı etiket-değer satırlarına iner; tür gibi kalanlardan en çok ikisi renksiz etiket olur, gerisi açıklama metnine geçer.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`de marka kimliği, değiştirme kararı yok; "daha sakin" kimliği silmek demek değil. Griye çevrilmez, doygunluğu düşürülmez; yalnız kahramanda yaşar, altındaki bilgi alanı temanın düz koyu zemininde kalır.
- Kalın başlık: markanın sesi ve ekranda ilk okunması gereken şey; etkinlik adı aynı ağırlıkta kalır, uzun ad iki satıra iner.
- "Bilet Al" etiketi ve dolgusu: eylemi açıkça söylüyor. Ekrandaki tek dolgulu buton olur, var olan marka token'ıyla düz dolguludur; telefonda alt kenarda sabit ve tam genişlikte durur, fiyat butonun içinde değil yanındaki metinde yazar.
