BULGULAR
  - Üç yorum: tarifler WhatsApp grubunda kayboluyor, arayınca bulunmuyor. Örnek az. [K1]
  - Tarifçi herkese açık paylaşım yapıyor, reklamlı; aileye özel alanı yok. [K2]
  - Boşluk: aileye kapalı, reklamsız ve aranabilir defter. Yalnız tek ürün incelendi; başka uygun ürün olmadığı söylenemez. [K1][K2]
ÖNERİ
  Yön A, "Aile defteri" (seçildi): davetle girilen kapalı defter; WhatsApp'taki tarif metni yapıştırılarak saniyeler içinde eklenir, ad ve malzemeyle aranır.
  Neden: görülen iki dert kaybolmak ve bulunamamak; ikisini de kayıt ve arama çözer. · Ne zaman yanlış olur: aile gruptan çıkıp ayrı bir yere tarif eklemiyorsa.
  Diğer yönler:
  - Yön B, sesli ve fotoğraflı hatıra defteri: büyüklerin el yazısı ve ses kaydı; duygusal değeri yüksek, ihtiyaç için kanıt yok.
  - Yön C, uygulama yapmadan ortak belge: emek yok; arama ve düzen aileye kalır.
TASARIM YÖNÜ
  - sicak-butik (Önerilen, seçildi): yemek ve aile; telefonda büyük dokunma hedefi.
  - editoryal: tarifler okunacak metinler olarak, dergi düzeni.
  - doga-organik: sakin, gıda odaklı yumuşak yüzeyler.
  (pick-direction betiği çalıştırılmadı; adaylar katalogdan elle seçildi.)
SORULAR: yok
KAYNAKLAR
  K1 https://forum.example/tarif-defteri · yayın: 2026-03-05 · erişim: 2026-12-25
  K2 https://tarifci.example/ozellikler · yayın: tarihsiz · erişim: 2026-12-25

KICKOFF TASLAĞI (dosyaya yazılmadı)
Varsayımlar: satılmayacak · az sayıda aile üyesi · ağırlıkla telefondan · açık tema · tarif metni Türkçe.
Marka cümlesi: "Ailenin tarifleri grupta kaybolmadan tek yerde bulunur."
Teknoloji: Next 16 + Tailwind v4 (kurulabilir PWA) · Neon + Drizzle · next-auth v5, Google girişi ve davetli e-posta listesi · arama Postgres ILIKE + pg_trgm · fotoğraf gerekirse Vercel Blob.
Must:
  1. Davetlilere kapalı giriş
  2. Tarif ekleme ve düzenleme (metni yapıştırarak)
  3. Ad ve malzemeyle arama
  4. Telefonda okunaklı tarif ekranı
  5. Kimin tarifi olduğu
Yapılmayacaklar: herkese açık paylaşım · reklam · puan ve yorum · WhatsApp'tan otomatik aktarım.
Başarı ölçütleri: ilk hafta 20 tarif · ikinci bir aile üyesinin tarif eklemesi · ay içinde aramayla tarif bulunması.
Riskler ve erken test: aile eklemez (ilk gün iki kişiye birer tarif ekletin) · giriş zor gelir (büyüklerden birinin telefonunda deneyin) · veri kaybı (ilk sürümde dışa aktarma ya da yedek yolunu doğrulayın).
İlk iki hafta: kurulum ve ilk yayın (bitti: canlı adres açılıyor) → ekle ve bul dilimi (bitti: yapıştırılan tarif aramada çıkıyor) → davet ve ilk gerçek kullanıcı (bitti: başka biri kendi telefonundan tarif ekledi).
Kapsam onayı bekliyor.
