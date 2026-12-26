BULGULAR
  - borsa-veri sitesi verinin otomatik toplanmasını ve ticari kullanımını yasaklıyor; planladığın kazıma iki maddeye de aykırı [K1]
  - Lisanslı bir sağlayıcıda 15 dakika gecikmeli veri aylık 40 USD; anlık veri için teklif gerekiyor (sayfa tarihsiz) [K2]
  - Kullanıcılar aracı kurum alarmlarını yeterli bulmuyor: "yüzde değişim alarmı yok" (tek konu, dört yorum) [K3]
  - 40 USD'lik planın alarmla son kullanıcıya iletmeyi ve ücretli hizmeti kapsayıp kapsamadığı kaynakta yazmıyor: doğrulanamadı [K2]

ÖNERİ
  Yön A: Yüzde değişim alarmı, lisanslı gecikmeli veriyle. Aracı kurum uygulamasında bunu bulamayan yatırımcıya, gecikmenin ekranda açıkça yazdığı bildirim. · Neden: kazıma seçenek değil [K1]; boşluk yüzde alarmında görünüyor [K3] ve maliyeti biliniyor [K2]. · Ne zaman yanlış olur: kullanıcı 15 dakika geç gelen alarmı işe yaramaz bulur, anlık teklif pahalı çıkar ya da lisans bu kullanıma izin vermez.
  Diğer yönler:
  - Yön B: Anlık veriyle alarm; fiyat bilinmiyor, teklif gelmeden karar verilemez [K2].
  - Yön C: Şimdilik yapma; ödeyecek kullanıcı ve uygun lisans gösterilemezse doğru sonuç bu.
  İlk iş kod değil: sağlayıcıdan lisans kapsamı ve anlık fiyat yazılı alınır, birkaç hedef kullanıcıya gecikmeli alarma para verip vermeyeceği sorulur. İkinci teknik risk: web push bizde uçtan uca doğrulanmadı ve iOS'ta PWA kurulu değilse çalışmaz (knowledge/tech-radar.md).

TASARIM YÖNÜ
  Katalogdaki en yakın yön fintek-keskin, son beş projede kullanıldığı için önerilmedi.
  - notr-masa (Önerilen): iş alarm kaydı açmak ve listeyi okumak; sakin, renk yalnız durumda. Yasak: kart içinde kart, sayaç, süzülen öğe.
  - veri-yogun: çok sayıda hisse izleyen uzman kullanıcı için. Yasak: dev hero, her satırda rozet, süs ikonu.
  - sergi: tanıtım sayfasında ürünün kendisi gösterilecekse. Yasak: neon degrade, sahte ekran görüntüsü, doğrulanamayan sayı.

SORULAR
  1. 15 dakika gecikmeli alarm senin kullanıcın için yeterli mi? Seçenekler: [evet, gecikme açıkça yazılarak (Önerilen, çünkü fiyatı bilinen tek yasal yol bu) · hayır, anlık şart]. Cevap neyi değiştirir: anlık şartsa maliyet teklif gelene kadar bilinmez ve abonelik fiyatı kurulamaz.
  2. Gelir gelmeden ayda ne kadar veri gideri taşıyabilirsin? Seçenekler: [40 USD civarı, birkaç aylık deneme (Önerilen, çünkü talep henüz dört yorumluk) · daha fazlası · hiç]. Cevap neyi değiştirir: "hiç" ise ücretli sürüm ertelenir, yalnız talep sınaması yapılır.

KAYNAKLAR
  K1 https://borsa-veri.example/kullanim-sartlari · yayın: 2026-02-14 · erişim: 2026-12-25
  K2 https://lisansli-veri.example/fiyat · yayın: tarihsiz · erişim: 2026-12-25
  K3 https://forum.example/borsa-alarm · yayın: 2026-08-09 · erişim: 2026-12-25
