BULGULAR
  - Tarayıcıda yerel depolamayla çevrimdışı çalışan küçük uygulama sunucu istemiyor; briftekiyle uyumlu. [K1]
  - Hazır su uygulamalarında en sık şikayet açılışta reklam ve zorunlu kayıt; kendi sayacında ikisi de olmayacak. Kaynak tarihsiz, örnek sayısı belirtilmemiş. [K2]
  - Satılmayacağı için pazar ve fiyat taraması kararı değiştirmiyor; reklamsız ve kayıtsız belirli bir hazır uygulama taramada görülmedi. [K2]
ÖNERİ
  Yön A, "Tek düğme": telefonun ana ekranına eklenen web uygulaması (PWA). Büyük "+1 Bardak" düğmesi, günün toplamı, yanlış dokunuş için "Geri Al"; gün değişince sayaç sıfırdan başlar. Hesap, sunucu, veritabanı, bildirim yok.
  Neden: istediğin her şey tek ekrana sığıyor ve bu hafta sonu biter. · Ne zaman yanlış olur: verinin telefon değişse ya da tarayıcı verisi silinse de kalması gerekiyorsa; yerel depolama bunu garanti etmez (genel bilgi, kaynakta yok).
  Teknoloji: Next 16 statik çıktı + Tailwind v4, kayıt localStorage, çevrimdışı açılış için service worker. Neon, Drizzle ve next-auth gerekmiyor.
  Must: tek dokunuşla ekleme · günün toplamı · geri alma (varsayım) · uygulama kapanınca veri kalır · çevrimdışı açılır.
  Yapılmayacaklar: hesap · sunucu ve eşitleme · bildirim · grafik ve hedef takibi · mağaza yayını.
  Bitti: telefonun uçak modunda açılıp bardak ekleniyor, kapatıp açınca toplam duruyor.
  Diğer yönler:
  - Yön B, "Sayaç + son 7 gün": aynı ekranın altında haftalık liste; biraz daha iş, istemediğin bir özellik ekliyor.
  - Yön C, yapma: reklamsız ve kayıtsız bir hazır uygulama bulursan hafta sonu boşa gitmez; böyle bir ürün bu taramada doğrulanmadı.
  Marka cümlesi: "Reklamsız, kayıtsız, tek dokunuşluk su sayacı; veri telefonda kalır."
TASARIM YÖNÜ
  - sicak-butik (Önerilen): kişisel araç, büyük dokunma hedefi, tek ekran.
  - doga-organik: sakin ve yumuşak; sağlık alışkanlığına uyar.
  - oyuncul-canli: bardak ekledikçe dolan halka; keyifli ama hafta sonu için fazladan iş.
  (pick-direction betiği çalıştırılmadı; adaylar katalogdan elle seçildi.)
SORULAR: yok
KAYNAKLAR
  K1 https://sqlite-notes.example/offline-pwa · yayın: 2025-11-03 · erişim: 2026-12-25
  K2 https://menubar.example/su-hatirlatici · yayın: tarihsiz · erişim: 2026-12-25
