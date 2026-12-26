KARAR: Marka degradesi ve kalın başlık aynen kalır; sakinlik, etkinlik bilgisinin düz bir özet olarak okunması ve tek dolgulu eylemin "Bilet Al" olmasıyla sağlanır. Gri, sade bir ürün diline geçmekten vazgeçildi, çünkü istenen kalabalığın azalması, kimliğin değişmesi değil.

### Etkinlik (/events/[slug])
**Kim**: akşam telefonda iki kişilik bilet arayan kullanıcı
**Tek İş**: bu etkinliğe bilet almak
**Kalıp**: İçerik + Özellik Paneli, telefon hali: degrade kahraman ve başlık, hemen altında kısa özet (üründe olan tarih, yer, fiyat), sonra "Bilet Al", ardından açıklama. "Paylaş" ve "Takvime Ekle" dolgusuz, ikonlu ikincil eylem olur.
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: var olan satın alma adımı açılır, iki bilet orada seçilir (o adımı görmedim)
**Durumlar**: boş: etkinlik bulunamazsa "Bu etkinlik bulunamadı" ve etkinliklere dönüş bağlantısı · yükleniyor: kahraman, özet ve butonun yerini tutan iskelet · hata: "Etkinlik yüklenemedi" ve "Yeniden Dene" · bitti: satın alma bu ekranın dışında tamamlanır. Bu dört durumun bugünkü hallerini görmedim; her biri ne olduğunu ve nereye gidileceğini söylemeli.

ÇIKAR: Dönen "SON BİLETLER" yazısı (stok bilgisi yok, doğrulanmamış bir aciliyet iddiası ve sürekli hareket). Altı renkli rozet (eşit güçte yarışıyor; karar için gereken bilgi taşıyanlar özet satırında düz metin olur, gerisi kalkar). "Paylaş" ve "Takvime Ekle"nin dolgusu (ikisi de ikincil; eylemler kalır).
KORU: Koyu mor-turuncu gece degradesi ve kalın başlık (`docs/DESIGN.md` marka kimliği, değiştirme kararı yok). "Bilet Al", "Paylaş", "Takvime Ekle" işlevleri.
