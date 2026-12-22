KARAR: Ekran toparlanmaz, ikiye bölünür; çünkü iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık var. Depocu aynı kısa işi gün boyu art arda yaptığı için /stock Tek Soruluk Başlangıç olur (tek alan, sonuç hemen altında, alan yenisine hazır; sıradaki koliyi ekran değil el belirlediği için kuyruk kartı değil). Müdür ayda bir tek rakam gönderdiği için kendi masaüstü ekranını Üç Sayı ve İstisna kalıbının tek sayılık haliyle alır; her şeyi tek yerde görmekten vazgeçildi, bedeli müdürün menüden ayrı bir adrese gitmesidir.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, bir elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (hazır öneri satırları yok: iş hep aynı, seçilecek bir şey yok)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okunan kolinin ürünü alanın hemen altında büyük yazıyla görünür, depocu koliyi rafa koyar; alan kendiliğinden boşalır ve odak alanda kalır, sıradaki koli ekrana dokunmadan okutulur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okunan kod alanın altında durur, yanında "Kaydediliyor" yazar · hata: tanınmayan kodda alanın altında "Bu kod kayıtlı değil. Etiketi düzeltip yeniden okut.", bağlantı yoksa "Kaydedilmedi. Bağlantı gelince bu koliyi yeniden okut."; okunan kod silinmez, yeni okutma üzerine yazar · bitti: "Kaydedildi" ve ürün adı, sonraki okutmaya kadar durur; ayrı bitiş ekranı yok, çünkü iş gün boyu sürer

### Stok Değeri Raporu (/reports/stock-value)
**Kim**: müdür, ayda bir, masaüstünde, rakamı muhasebeye iletecek
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (tek sayı: toplam stok değeri; istisna listesi ve geçen ay karşılaştırması yok, çünkü girdide ne kuralı ne verisi var)
**Birincil Eylem**: "Aylık Rapor Oluştur"
**Sıradaki Adım**: rapor oluşunca buton yerini "Dışa Aktar"a bırakır; müdür dosyayı indirir ve muhasebeye gönderir. Aynı anda tek dolgulu buton görünür
**Durumlar**: boş: "Bu ayın raporu henüz oluşturulmadı", altında birincil eylem · yükleniyor: "Rapor hazırlanıyor", buton pasif, stok değeri yerinde durur · hata: "Rapor oluşturulamadı. Stok kayıtların değişmedi.", yanında "Raporu Yeniden Oluştur" · bitti: ayın adı, rapordaki stok değeri ve "Rapor hazır. Dışa aktarıp muhasebeye gönder."

ÇIKAR:
- "Aylık Rapor Oluştur", /stock ekranından: depocunun işi değil, okutma alanının yanında yanlış basılır. Müdürün ekranına taşınır.
- "Dışa Aktar", /stock ekranından: ayda bir gereken iş, gün boyu açık ekranda yer tutmaz. Müdürün ekranında rapor oluştuktan sonra görünür.
- 2.300 satırlık ürün tablosu, iki ekrandan da: depocu ürünü listede aramaz, kodu okutur; müdüre satırlar değil toplam gerekir. Yalnız görünüm kalkar, ürün kayıtları silinmez.
- Üç grafik, iki ekrandan da: ne okutmaya ne de rakamı göndermeye cevap veriyor; hangi soruya baktıkları girdide yok.
- Öneri (karar onsuz da durur): ürün arayan üçüncü bir iş olduğu doğrulanırsa tablo kendi ekranında, aranabilir sade liste olarak yaşar.

KORU:
- "Koli Okut" alanı, adı ve en üstteki yeri: depocunun gün boyu kullandığı tek parça, el alışkanlığı bozulmaz; yalnız çevresi boşalır.
- /stock adresi: el terminalleri bu ekranı açıyor; yeni adresi ayda bir gelen müdür alır.
- Raporun ve dışa aktarmanın içeriği, stok değerinin hesabı: istek ekranı toparlamak, muhasebeye giden rakamı değiştirmek değil.
