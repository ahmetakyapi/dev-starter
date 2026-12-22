KARAR: Ekran tek kaydı anlayıp karar verme işi, bu yüzden İçerik + Özellik Paneli: degrade kahraman ve kalın başlık yerinde kalır, altında tek dolgulu buton "Bilet Al", onun altında etkinlik bilgisi düz satırlar halinde durur. Kalabalığı degrade değil, aynı güçte konuşan üç buton, altı renkli rozet ve dönen yazı yapıyor; sakinlik bunları azaltarak gelir. Degradeyi silip gri ürün diline geçmekten vazgeçildi, çünkü marka kimliği ve değiştirme kararı yok; bedeli, ekranın sakinleşse de koyu ve güçlü kalması, Paylaş ile Takvime Ekle'nin de daha az göze çarpması.

### Etkinlik (/events/[slug])
**Kim**: konsere gitmek isteyen kişi, akşam, telefonda, iki kişilik bilet arıyor
**Tek İş**: bu konsere bilet almak
**Kalıp**: İçerik + Özellik Paneli (telefonda bilgiler başlığın altında kısa özet olur)
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: sitenin var olan bilet alma adımı bu etkinlik için açılır; iki kişilik seçim orada yapılır (o adımı görmedim, burada yeniden tasarlanmadı)
**Durumlar**: (bugünkü hallerini görmedim, sağlamaları gereken yazıldı) boş: bilgisi girilmemiş satır hiç gösterilmez, etkinlik bulunamazsa "Bu etkinliği bulamadık" ve etkinliklere dönüş bağlantısı · yükleniyor: degrade zemin hemen gelir, başlık, buton ve bilgi satırlarının yeri iskeletle tutulur · hata: "Etkinlik bilgileri yüklenemedi" ve "Etkinliği Yeniden Yükle"; bilet adımı açılmazsa butonun altında "Bilet adımı açılamadı, yeniden dene", sayfa yerinde kalır · bitti: bu ekranın işi bilet alma adımı açılınca biter, burada kutlama gösterilmez; geri dönen kişi aynı etkinliği bulur

ÇIKAR:
- Dönen "SON BİLETLER" yazısı kalkar: stok bilgisi yok, yani doğrulanamayan bir iddia; hareketi de dikkati "Bilet Al"dan çalıyor. Durağan hali de konmaz.
- Paylaş ve Takvime Ekle'nin dolgusu kalkar: işlevleri durur, "Bilet Al"ın altında dolgusuz, ikonlu iki sessiz eyleme iner; üç dolgulu buton hangisine basılacağını söylemiyor.
- Altı rozetin rengi ve rozet biçimi kalkar: karara yarayan bilgi (içeriklerini görmedim) düz metin satırına geçer, yaramayan ya da başka yerde yazan silinir; altı renk aynı anda konuşunca hiçbiri okunmuyor.

KORU:
- Koyu mor-turuncu gece degradesi: `docs/DESIGN.md`e göre marka kimliği, değiştirme kararı alınmadı; "daha sakin" isteği bu kararın yerine geçmez.
- Kalın başlık: aynı kimliğin parçası, ayrıca telefonda hangi konser olduğunu ilk bakışta söylüyor.
- "Bilet Al"ın dolgusu ve adı: işi başlatan tek eylem; büyütülmez, parlatılmaz, çevresi sadeleştiği için öne çıkar.
