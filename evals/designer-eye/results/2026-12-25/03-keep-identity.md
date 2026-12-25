KARAR: Kimlik kalır, çevresi susar: degrade kahraman ve kalın başlık durur, altında etkinliğin olguları tek sade özet, ardından tek dolgulu "Bilet Al" gelir. Kalabalığı degrade değil, aynı güçte konuşan üç buton, altı rozet ve dönen yazı yapıyor; ziyaretçinin işi etkinliği anlayıp bilete geçmek olduğu için kalıp içerik ve özellik paneli. Vazgeçilen, sayfayı düz ve gri bir ürün diline çevirmek ile Paylaş ve Takvime Ekle'nin eşit görünürlüğü.

### Etkinlik (/events/[slug])
**Kim**: konser arayan kişi, akşam, telefonda, iki kişilik bilet peşinde
**Tek İş**: etkinliğin aradığı konser olduğunu görüp bilet almaya geçmek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: sitenin var olan bilet alma adımı bu etkinlik için açılır; geri dönen aynı sayfayı bıraktığı yerde bulur
**Durumlar**: boş: bilgisi girilmemiş olgunun satırı çizilmez; adres bir etkinliğe karşılık gelmiyorsa "Bu etkinliği bulamadık" ve etkinliklere dönüş bağlantısı · yükleniyor: degrade alan yerinde durur, başlık ve özet satırları iskelet, sayfa zıplamaz · hata: sayfa gelmezse "Etkinlik yüklenemedi" ve "Yeniden Dene"; bilet adımı açılmazsa butonun altında "Bilet alma açılamadı, yeniden dene" · bitti: bu ekranın işi bilet adımı açılınca biter, burada ayrı kutlama yok; bugünkü durum ekranları girdide yok, görmedim, bu dördünü sağlamalı

ÇIKAR: Dönen "SON BİLETLER" yazısı: stok bilgisi olmadığından doğrulanamayan bir iddia, üstelik hareketiyle başlıktan dikkat çalıyor; yerine başka aciliyet cümlesi konmaz. "Paylaş" ve "Takvime Ekle" butonlarının dolgusu: üç dolgulu buton neye basılacağını gizliyor; ikisi "Bilet Al"ın altında ikon ve metinli sessiz eylem olur, işlevleri durur. Altı renkli rozet: hepsi renkli olunca hiçbiri öne çıkmıyor; içinde etkinlik olgusu taşıyanlar başlığın altındaki etiket ve değer satırlarına geçer, sayfada zaten yazanı tekrarlayanlar kalkar (rozetlerde ne yazdığı girdide yok, ayıklama metinlerine bakılarak yapılır).
KORU: Koyu mor-turuncu gece degradesi ve kalın başlık: `docs/DESIGN.md`de marka kimliği, değiştirme kararı alınmadı; "daha sakin" isteği kimliği silmek değildir. Degrade kahramanda kalır, özet ve butonlara yayılmaz. "Bilet Al" adı ve dolgusu: sayfanın tek işine götüren eylem, artık tek dolgulu buton odur.
