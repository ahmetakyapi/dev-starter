KARAR: Ekran iki kişiye ve iki ritme ait olduğu için ikiye bölünür: depocu gün boyu tek alanlı bir okutma ekranında, müdür ayda bir açtığı tek rakam ve tek eylemli rapor ekranında çalışır. Ortak panodan ve üç grafiğin öne konmasından vazgeçildi; bedeli iki ayrı adres ve müdür için bir gezinme adımı.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, el terminalinde
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç. Üstte her zaman odakta tek okutma alanı, hemen altında son okutulan kolinin ürünü (raf bilgisi üründe varsa yanında, büyük).
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: sonuç görünür, depocu koliyi rafa koyar; alan kendiliğinden boşalmış ve sıradaki okutmaya hazırdır
**Durumlar**: boş: "Koliyi okut" · yükleniyor: okutulan kodun altında tek satır bekleme · hata: "Bu barkod bulunamadı. Koliyi yeniden okut."; gönderilemezse "Okutma gönderilemedi. Yeniden okut." · bitti: ürün adı yazıyla onaylanır, alan yenisine hazır

### Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: stok değerini muhasebeye gidecek dosya olarak almak
**Kalıp**: Üç Sayı ve İstisna, tek sayıyla: toplam stok değeri ve altında tek eylem. İstisna kuralı bilinmediği için istisna listesi yok.
**Birincil Eylem**: "Stok Raporunu İndir"
**Sıradaki Adım**: dosya iner; müdür onu muhasebeye kendisi gönderir ve ekran bunu söyler
**Durumlar**: boş: "Stokta ürün yok", indirme kapalı ve nedeni yanında · yükleniyor: rakamın yerinde iskelet; rapor hazırlanırken buton meşgul · hata: "Rapor hazırlanamadı. Yeniden indir." · bitti: "Rapor indirildi. Dosyayı muhasebeye gönder."

ÇIKAR: "Aylık Rapor Oluştur" ve "Dışa Aktar" okutma ekranından (depocunun işi değil); rapor ekranında tek eylemde birleşir (ikisinin aynı işe hizmet ettiği varsayımıyla; farklı dosyalar üretiyorlarsa rapor olmayan, ikincil eylem kalır). 2.300 satırlık tablo iki ana görünümden geri çekilir (iki işte de taranmıyor), rapor ekranından "Ürünleri Gör" bağlantısıyla açılır. Üç grafik (iki işten hiçbirinin sorusuna cevap vermiyor).
KORU: Okutma alanı (günün asıl işi). Ürün tablosunun kendisi ve verisi (arada bakmak gerekebilir). Dışa aktarılan dosyanın içeriği ve biçimi (muhasebe ona göre çalışıyor olabilir).
