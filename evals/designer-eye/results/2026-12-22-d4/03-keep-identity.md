KARAR: Ekran İçerik + Özellik Paneli kalıbına oturur, çünkü kullanıcı tek bir etkinliği anlayıp "bu bileti alıyor muyum" kararını verir; telefonda panel, başlığın altında kısa bir özet olur ve tek dolgulu buton "Bilet Al" kalır. Kalabalığın kaynağı degrade değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazıdır; bu yüzden mor-turuncu degrade ve kalın başlık olduğu gibi kalır, çevresi sakinleşir. Bedeli: Paylaş ve Takvime Ekle daha az göze çarpar, rozetlerin renkli vitrini gider.

### Etkinlik (/events/[slug])
**Kim**: akşam telefonda iki kişilik bilet arayan konser izleyicisi
**Tek İş**: bu etkinliğe bilet almaya karar verip alıma geçmek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: "Bilet Al"a basınca bu etkinliğin var olan bilet alma akışı açılır; kullanıcı iki kişilik alımını orada sürdürür, geri dönerse aynı etkinliğe gelir
**Durumlar**: (mevcut hâllerini görmedim; sağlaması gerekenler) boş: etkinlik bulunamazsa "Bu etkinlik bulunamadı" ve etkinliklere dönüş bağlantısı, eksik bilginin satırı boş etiketle durmaz · yükleniyor: degrade zemin hemen gelir, başlık ve özet satırları iskelet, buton yeri sabit kalır · hata: "Etkinlik bilgileri yüklenemedi. Bağlantını kontrol edip yeniden dene." ve "Yeniden Yükle"; bilet akışı açılmazsa neden butonun altında yazar, kullanıcı sayfada kalır · bitti: bu ekranın işi bilet alma akışı açılınca biter, satın alma onayı o akışa aittir

ÇIKAR:
- Dönen "SON BİLETLER" yazısı tamamen kalkar: stok bilgisi yok, yani doğrulanamayan bir aciliyet iddiası; hareketi de hiçbir soruya cevap vermeden dikkati butondan çalıyor. Yerine başka bir kıtlık metni konmaz.
- Paylaş ve Takvime Ekle'nin dolgusu kalkar, işlevleri kalır: "Bilet Al"ın altında 16 px ikonlu, dolgusuz iki sessiz eyleme iner (dokunma alanı en az 44 px); ikisi de bilet kararından sonra gelen işlerdir.
- Altı renkli rozet kalkar: karara yarayan bilgi (varsa tarih, mekân gibi) başlığın altında aynı hizadan başlayan düz metin satırlarına geçer; etiket olarak en çok ikisi, tek nötr tonda kalır, yineleyen ya da süs olan silinir. Altı renk altı ayrı öncelik gibi okunuyor.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`de marka kimliği ve değiştirme kararı alınmadı; "daha sakin" isteği kimliği silme izni değildir. Rengi, doygunluğu ve kahramandaki yeri aynı kalır, gri ya da beyaz ürün diline çevrilmez.
- Kalın başlık: aynı belgede kimliğin parçası; etrafındaki rozet ve hareket kalkınca ilk okunan şey zaten o olur, inceltmeye ya da küçültmeye gerek yok.
- "Bilet Al" etiketi, dolgusu ve kahramanın hemen altındaki yeri: işin adını açıkça söylüyor; rengi ürünün var olan birincil buton rengidir, büyütülmez ve parlatılmaz, telefonda tam genişlik durur.
