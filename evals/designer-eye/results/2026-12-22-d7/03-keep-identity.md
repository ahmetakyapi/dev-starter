KARAR: İçerik + Özellik Paneli: kullanıcı akşam telefonda tek bir konseri anlayıp bilet kararı veriyor; degrade kahraman ve kalın başlık yerinde kalır, altına düz yazılı etkinlik bilgisi ve tek dolgulu "Bilet Al" gelir. Kalabalığı yapan marka degradesi değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazıdır; sakinlik bunları azaltarak sağlanır, sayfayı griye çevirmekten vazgeçildi. Bedeli: Paylaş ve Takvime Ekle daha az göze çarpar.

### Etkinlik (/events/[slug])
**Kim**: konsere gitmek isteyen kişi, akşam, telefonda, iki kişilik bilet arıyor
**Tek İş**: bu konserin doğru konser olduğunu görüp bilet almaya geçmek
**Kalıp**: İçerik + Özellik Paneli (telefonda panel, başlığın altında kısa özet olur)
**Birincil Eylem**: "Bilet Al" (ekrandaki tek dolgulu buton, düz renk, telefonda tam genişlik, bilgi özetinin hemen altında)
**Sıradaki Adım**: "Bilet Al"a basınca sitenin var olan bilet alma adımı bu etkinlik için açılır; o adım girdide anlatılmıyor, görmedim, iki bilet seçiminin orada yapılabildiği kontrol edilmeli
**Durumlar**: (bugünkü hâllerini görmedim, sağlaması gereken) boş: adres bir etkinliğe karşılık gelmiyorsa "Bu etkinliği bulamadık" + "Ana Sayfaya Dön" · yükleniyor: degrade zemin hemen gelir, başlık ve bilgi satırlarının yeri iskeletle tutulur, buton yer değiştirmez · hata: "Etkinlik bilgileri açılamadı. Bağlantını kontrol edip yeniden dene." + "Yeniden Dene", degrade zemin kalır · bitti: bu ekranda satın alma bitmez, iş bilet alma adımına geçince tamamlanır; burada kutlama ya da onay yazısı yok

ÇIKAR:
- Dönen "SON BİLETLER" yazısı: kalkar; stok bilgisi yok, yani doğrulanamayan bir iddiayla acele ettiriyor, hareketi de dikkati bilet kararından çekiyor. Yerine başka bir aciliyet cümlesi konmaz.
- Altı renkli rozet: rozet biçimi kalkar; altı renk aynı anda konuşunca hiçbiri okunmuyor. İçeriklerini görmedim: karar için gereken bilgi (tarih, mekân gibi) varsa etiket ve değer olarak düz yazıya döner, gerekmeyen silinir.
- "Paylaş" ve "Takvime Ekle" butonlarının dolgusu: işlevleri kalır, "Bilet Al"ın altında dolgusuz, sessiz iki eyleme çekilir; üç dolgulu buton birincil eylemi gizliyor.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`de marka kimliği, değiştirme kararı yok; "daha sakin" isteği kimliği silme izni değildir. Tonu ve doygunluğu da düşürülmez.
- Kalın başlık: aynı belgede kimliğin parçası; etrafı boşalınca konserin adını ilk okunan şey yapar.
- "Bilet Al" eylemi ve adı: kullanıcının geliş nedeni, işi açıkça söylüyor.
