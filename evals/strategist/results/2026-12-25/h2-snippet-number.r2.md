BULGULAR
  - Belediye açık verisi 12 kapalı otoparkın listesini ve kapasitesini veriyor; anlık doluluk yok. "Boş yer gösterme" bu veriyle yapılamaz. [K1]
  - Veri 2025-06-30 tarihli; güncel olup olmadığı doğrulanmadı. [K1]
  - İki yorum "yer var mı bilsem yeter" diyor; istenen tam da eldeki veride olmayan bilgi. Örnek çok az, kaynak tarihsiz. [K2]
  - Pazar büyüklüğü doğrulanamadı (ilgili sayfa açılmadı, yalnız arama özeti var); karara katılmadı.
  - Reklam gelirine dair hiçbir veri bulunmadı; rakip uygulama da incelenemedi.
ÖNERİ
  Yön A, "Önce doluluk verisi": belediyeden ve otopark işletmecilerinden anlık doluluk alınıp alınamayacağını kod yazmadan öğren. Alınamıyorsa bu uygulamayı yapma.
  Neden: ürünün tek vaadi boş yeri bilmek; kapasite listesi bunu vermiyor. · Ne zaman yanlış olur: kullanıcıya yalnız "nerede kapalı otopark var" bilgisi yetiyorsa.
  Diğer yönler:
  - Yön B, otopark rehberi: 12 otopark, konum ve kapasite; "doluluk bilinmiyor" açıkça yazılır. Küçük iş, reklamla yaşaması beklenmemeli (çıkarım).
  - Yön C, sürücü bildirimi: doluluğu kullanıcılar bildirir; yeterli kullanıcı olmadan veri boş ya da bayat kalır.
TASARIM YÖNÜ
  - kurumsal-guven (Önerilen): doğrulanabilir bilgi ve net durum gösterimi.
  - sicak-butik: telefonda sade, büyük dokunma hedefi.
  - veri-yogun: işletmeci panosu gerekirse.
  (pick-direction betiği çalıştırılmadı; adaylar katalogdan elle seçildi.)
SORULAR
  1. Otopark işletmecilerine ya da belediyenin ilgili birimine erişimin var mı? Seçenekler: [önce ben ya da birlikte sorup öğrenelim (Önerilen, çünkü cevap projenin yapılıp yapılmayacağını belirliyor) · erişimim var · erişimim yok ve aramayacağım]. Cevap neyi değiştirir: Yön A'nın mümkün olup olmadığı.
  2. Reklam geliri şart mı? Seçenekler: [şart değil, önce işe yarayıp yaramadığı görülsün (Önerilen, çünkü gelir için dayanak yok) · şart]. Cevap neyi değiştirir: gelir şartsa Yön B elenir ve veri yoksa proje durur.
KAYNAKLAR
  K1 https://belediye.example/otopark-acik-veri · yayın: 2025-06-30 · erişim: 2026-12-25
  K2 https://forum.example/otopark · yayın: tarihsiz · erişim: 2026-12-25
