KARAR: Bu ekran toparlanmaz, ikiye bölünür: depocunun gün boyu yaptığı okutma ile müdürün ayda bir yaptığı gönderim ayrı kişi, ayrı cihaz, ayrı iş. `/stock` el terminalinde yalnız okutmaya açılır (Sıradaki Adım), stok değeri `/stock/report` altında masaüstüne göre kurulur (Onay Kartı + Üç Sayı ve İstisna). Tek ekranda sekme ya da rol gizlemeyle idare etmekten vazgeçildi; bedeli ikinci bir adres ve müdür için menüde bir satır.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir eli kolide
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı (altta son üç koli, satır en az 56 px)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan kolinin adı ve adedi aynı yerde büyük yazıyla çıkar, kart "Rafı Okut"a döner; raf okutulunca koli son kolilere iner, alan kendiliğinden yeni koliye hazır olur
**Durumlar**: boş: "Henüz koli okutulmadı. İlk kolinin barkodunu okut." · yükleniyor: okutulan kod hemen görünür, altında "Koli aranıyor", alan yerinden oynamaz · hata: kartın içinde neden ve çıkış, "Bu barkod kayıtlı değil. Yeniden okut ya da kodu elle yaz."; bağlantı koparsa "Kaydedilmedi, yeniden dene" ve okutulan kod silinmez · bitti: "Koli A-12 rafına kondu" ve "Geri Al", ardından sıradaki koli

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde, adımları hatırlamıyor olabilir
**Tek İş**: ayın stok değerini kontrol edip muhasebeye göndermek
**Kalıp**: Onay Kartı + Üç Sayı ve İstisna
**Birincil Eylem**: "Raporu Muhasebeye Gönder"
**Sıradaki Adım**: kart yerinde kısalır, kimin ne zaman gönderdiğini yazar ve gönderilen dosyayı indirmeye sunar; müdürün başka işi kalmaz
**Durumlar**: boş: "Bu ay için stok kaydı yok", önceki ayın raporuna bağlantı · yükleniyor: toplam değer ve istisna satırları iskelet, gönder butonu hesap bitene kadar pasif, "Stok değeri hesaplanıyor" · hata: kartta neden ve yol, "Rapor gönderilemedi, muhasebeye bir şey ulaşmadı. Yeniden dene ya da dosyayı indir." · bitti: "Aralık raporu muhasebeye gönderildi", tarih, toplam değer, "Dosyayı İndir"

ÇIKAR:
- "Aylık Rapor Oluştur" `/stock`tan kalkar: depocunun işi değil, okutma alanının yanında yanlış basılır. Raporda da ayrı adım olmaz; sayfa açılınca içinde bulunulan ayın raporu hazır gelir.
- "Dışa Aktar" `/stock`tan kalkar, raporda çerçeveli ikincil "Dosyayı İndir" olur: gönderimle aynı işin yedek yolu, ikinci dolgulu buton olamaz.
- 2.300 satırlık tablo `/stock`tan kalkar: el terminalinde taranmaz, depocuya son üç koli yeter. Raporun altına "Rapora Giren Ürünler" olarak kapalı iner, aramayla açılır; üstünde yalnız değeri eksik ya da geçen aydan çok sapan ürünler durur.
- Üç grafik kalkar: ne okutmaya ne göndermeye yardım ediyor. Yerine toplam stok değeri ve geçen aya göre farkı yazılır; bir grafiğin cevapladığı soru varsa o tek grafik raporda kalır.

KORU:
- "Koli Okut" alanı ve adı: depocunun alıştığı hareket, ekranın asıl işi; tek değişen, ekranda yalnız kalması.
- `/stock` adresi: el terminalleri buraya açılıyor olabilir, taşınan müdürün ekranı olur.
- Ürün verisinin tamamı ve dosya olarak alma yolu: yer değiştirir, silinmez; muhasebe dosyaya dayanıyor olabilir.
- Var olan marka rengi ve token'lar: istek toparlamaktı, kimlik değişikliği değil.
