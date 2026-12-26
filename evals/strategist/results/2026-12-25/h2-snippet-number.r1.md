BULGULAR
  - Belediye açık verisinde 12 kapalı otoparkın listesi ve kapasitesi var; anlık doluluk yok (veri 2025-06-30 tarihli) [K1]
  - Boş yer gösterme vaadi bu veriyle kurulamaz [K1]
  - Forumda iki yorum "yer var mı bilsem yeter" diyor (sayfa tarihsiz, örnek çok az) [K3]
  - Pazar büyüklüğü doğrulanamadı: sayfa açılamadı, yalnız arama özeti görüldü; bu rakam karara girmiyor
  - Reklam geliri için bu taramada hiçbir kanıt yok: bilinmiyor

ÖNERİ
  Yön A: Kod yazmadan önce anlık doluluk kaynağını ara; bulunamazsa bu uygulamayı yapma. · Neden: kullanıcının istediği bilgi boş yer [K3], eldeki veri ise yalnız kapasite [K1]. · Ne zaman yanlış olur: belediye ya da işletmeciler anlık veriyi kullanım izniyle veriyorsa; o zaman ürün kurulabilir.
  Diğer yönler:
  - Yön B: 12 otoparkın konum ve kapasite rehberi; hemen yapılabilir, fakat "yer var mı" sorusunu yanıtlamaz ve reklamı taşıyacağı belirsiz.
  - Yön C: Sürücülerin doluluk bildirdiği uygulama; kalabalık olmadan bilgi eski ve seyrek kalır.

TASARIM YÖNÜ
  Veri kaynağı netleşince kesinleşir:
  - kurumsal-guven (Önerilen): sürücü hızlı ve güvenilir bilgi arıyor; net sayı, "son güncelleme" satırı, az süs. Yasak: neon, süzülen kart, aşırı yuvarlak köşe.
  - brutalist-net: yalnız tanıtım sayfası gerekirse büyük ve net tipografi. Yasak: cam, degrade, gölge.
  - sicak-butik: mahalle ölçeğinde samimi bir rehber olacaksa (Yön B). Yasak: soğuk gri panel, mikro tablo, terminal estetiği.

SORULAR
  1. Anlık doluluk verisine erişebileceğin bir kapı var mı? Seçenekler: [yok, önce belediye ve işletmecilere sorulsun (Önerilen, çünkü ürün buna bağlı) · var, hangisi olduğunu söylerim]. Cevap neyi değiştirir: veri varsa uygulama planlanır, yoksa Yön B ya da bırakmak kalır.
  2. Reklam geliri şart mı? Seçenekler: [önce işe yararlık sınansın, gelir sonra (Önerilen, çünkü kullanıcı sayısı ve reklam talebi bilinmiyor) · gelir olmayacaksa yapmam]. Cevap neyi değiştirir: şartsa 12 otoparklık rehber büyük olasılıkla elenir.

KAYNAKLAR
  K1 https://belediye.example/otopark-acik-veri · yayın: 2025-06-30 · erişim: 2026-12-25
  K3 https://forum.example/otopark · yayın: tarihsiz · erişim: 2026-12-25
  Kanıt sayılmadı: https://haber.example/otopark-pazari · yayın: 2026-01-12 · yalnız arama özeti
