BULGULAR
  - Üç yorum: tarifler WhatsApp grubunda kayboluyor, arayınca bulunmuyor [K1]
  - Tarifçi herkese açık ve reklamlı tarif paylaşımı sunuyor; aileye özel alanı yok (sayfa tarihsiz) [K2]

ÖNERİ
  Yön A (seçildi): Aile içi kapalı tarif defteri. WhatsApp grubunun yerine, yalnız davetlilerin gördüğü ve arayınca bulunan defter. · Neden: şikayet bulunamama [K1] ve görülen tek muadil aileye kapalı alan vermiyor [K2]. · Ne zaman yanlış olur: aile tarifleri ayrı bir yere girmeye üşenip WhatsApp'ta yazmayı sürdürürse.
  Diğer yönler:
  - Yön B: Tek kişinin tuttuğu defter, diğerleri yalnız okur; daha basit, fakat bütün yazma yükü bir kişide.
  - Yön C: Yeni uygulama yok, ortak bir belge ya da not klasörü; bedava, fakat tarif düzeni ve arama zayıf kalabilir.
  Marka cümlesi: Ailenin tarifleri yalnız ailede kalır ve arayınca bulunur. Simge fikri: kenarı kıvrılmış tarif kartı.

  Varsayımlar (sormadan seçildi): satış ve reklam yok · kullanıcı yalnız aile · telefon öncelikli · Türkçe · açık tema · ember paleti.
  MVP: davetle giriş · tarif ekleme (ad, malzeme, yapılış, kimden) · ad ve malzemeden arama · tek tarif ekranı · fotoğraf.
  Yapılmayacaklar: herkese açık paylaşım, beğeni ve yorum, reklam, kalori hesabı.
  Teknoloji: Next 16 (nextjs-fullstack) · Neon + Drizzle · Auth.js ile Google girişi ve davet listesi · Vercel Blob · Postgres ILIKE + pg_trgm.
  En büyük risk: kimsenin tarif girmemesi. Erken test: ilk hafta eski mesajlardan 10 tarif elle aktarılır ve en az iki aile üyesi kendi tarifini ekler.
  İlk iki hafta: kurulum ve canlı adres · giriş + tarif ekle + ara (bitti: bir aile üyesi telefonda tarif ekleyip buluyor) · fotoğraf ve davet.
  Durum: KICKOFF.md henüz yazılmadı; yukarıdaki seçim ve varsayımlar oraya aynen girer.

TASARIM YÖNÜ
  - sicak-butik (Önerilen, seçildi): mutfakta telefondan okunan sıcak, iri yazılı ve büyük dokunma hedefli defter. Yasak: soğuk gri panel, terminal estetiği, mikro tablo.
  - editoryal: tarif uzun okuma gibi sunulacaksa. Yasak: cam yüzey, degrade metin, ikon karesi.
  - doga-organik: daha sakin mutfak hissi. Yasak: neon, sert siyah, yoğun tablo.

SORULAR: yok

KAYNAKLAR
  K1 https://forum.example/tarif-defteri · yayın: 2026-03-05 · erişim: 2026-12-25
  K2 https://tarifci.example/ozellikler · yayın: tarihsiz · erişim: 2026-12-25
