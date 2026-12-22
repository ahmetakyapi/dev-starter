KARAR: Ekran İçerik + Özellik Paneli kalıbına oturur; telefonda panel, kahramanın hemen altında kısa bir bilgi özeti olur, çünkü kullanıcı etkinliği anlayıp bilet almaya karar veriyor. Kalabalığı yapan marka değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazıdır: degrade ve kalın başlık kalır, çevresi sakinleşir. Paylaş ve Takvime Ekle'nin öne çıkmasından vazgeçildi; bedeli, bu iki eylemin daha az fark edilmesidir.

### Etkinlik (/events/[slug])
**Kim**: konsere iki kişilik bilet arayan kullanıcı, akşam, telefonda
**Tek İş**: bu etkinliğin aradığı konser olduğunu anlayıp bilet almaya geçmek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Bilet Al" (ekrandaki tek dolgulu buton, düz marka renginde; telefonda tam genişlik)
**Sıradaki Adım**: "Bilet Al"a basınca var olan bilet alma akışı bu etkinlikle açılır; kullanıcı iki kişilik biletini orada alır
**Durumlar**: boş: eksik etkinlik bilgisinin satırında "Henüz açıklanmadı" yazar, kahraman ve başlık yerinde durur · yükleniyor: degrade zemin hemen gelir, başlık ve bilgi satırları iskelet olarak kendi yerinde bekler · hata: "Etkinlik bilgileri yüklenemedi. Bağlantını kontrol edip yeniden dene." ve "Etkinliği Yeniden Yükle" · bitti: bilet alma akışı açılır, geri dönen kullanıcı etkinliği bıraktığı yerde bulur

ÇIKAR:
- Dönen "SON BİLETLER" yazısı tamamen kalkar: stok bilgisi yok, yani doğrulanamayan bir aciliyet iddiası; ayrıca sürekli hareketi dikkati "Bilet Al"dan çalıyor. Yerine başka bir aciliyet metni konmaz.
- Paylaş ve Takvime Ekle'nin dolgusu kalkar: ikisi de işlevini korur, "Bilet Al"ın altında ikonlu, dolgusuz ikincil eylem olur; bilet almadan önce gereken işler değiller.
- Altı renkli rozet kalkar: karar için gereken bilgi, özette etiketi ve değeri hizalı düz satıra iner; tür bildiren en çok iki tanesi nötr etiket olarak kalır, aynı şeyi tekrarlayan silinir. Altı renk hiçbirini öne çıkarmıyor.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`de marka kimliği ve değiştirme kararı yok. Kahramanda aynı renklerle durur; griye çevrilmez, soluklaştırılmaz, buton ve etiketlere de yayılmaz.
- Kalın başlık: aynı kimliğin parçası ve ekranın hangi etkinlik olduğunu ilk bakışta söyleyen öğe; ağırlığı ve yazı tipi değişmez.
- "Bilet Al" etiketi ve kahramanın hemen altındaki yeri: işin adını açıkça söylüyor, telefonda aramadan bulunuyor.
