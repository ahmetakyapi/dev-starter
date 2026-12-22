KARAR: Ekran ikiye bölünür, çünkü iki kişinin işi, cihazı ve sıklığı ayrı: `/stock` depocunun gün boyu art arda yaptığı okutmaya kalır (Tek Soruluk Başlangıç; sırayı ekran değil eldeki koli belirler), aylık gönderim `/stock/report` adresine taşınır (Üç Sayı ve İstisna; ayda bir gidecek tek rakam ve tek eylem). Tek ekranı sekmeyle ya da daha küçük butonlarla toparlamaktan vazgeçildi, çünkü depocu yine kullanmadığı rapor araçlarının arasında çalışırdı. Bedeli: müdür rapor için ayrı bir adrese gider, ürün tablosu da ilk bakışta görünmez.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, el terminalinde, bir elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (hazır öneri satırları olmadan; iş her seferinde aynı)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, alan boşalır ve dokunmadan yeni okutmaya hazır olur; depocu koliyi rafa koyup sıradakini okutur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okutulan kod alanın altında "Okunuyor" yazısıyla durur · hata: alanın altında "Bu koli okunamadı. Yeniden okut."; okunan kod silinmez, alan yeni okutmaya hazır kalır · bitti: "Koli okundu" ve kolinin kodu; sonraki okutmaya kadar ekranda kalır, kapatılacak pencere açılmaz

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (tek sayıyla: stok değeri; istisna kuralı bilinmediği için istisna listesi yok)
**Birincil Eylem**: "Aylık Raporu Dışa Aktar"
**Sıradaki Adım**: rapor dosyası iner, buton yerinde "Rapor hazır" onayına döner ve kalan işi söyler: "Dosyayı muhasebeye gönder"
**Durumlar**: boş: "Bu ay için stok kaydı yok", dışa aktarma pasif · yükleniyor: rakamın yerinde iskelet, "Rapor hazırlanıyor"; rakam gelmeden buton pasif · hata: butonun yanında "Rapor oluşturulamadı. Yeniden dene."; ekrandaki rakam durur · bitti: raporun ayı, stok değeri ve "Dosyayı muhasebeye gönder"

ÇIKAR:
- "Aylık Rapor Oluştur" (/stock'tan): depocunun işi değil. Ayrı buton olmaktan da çıkar; rapor, müdür ekranı açınca kendiliğinden hazırlanır.
- "Dışa Aktar" (/stock'tan): ayda bir kullanılıyor, gün boyu açık ekranda yer tutuyor. Rapor ekranında tek birincil eyleme dönüşür.
- 2.300 satırlık ürün tablosu (/stock'tan): koli okutmak için taranmaz, el terminalinde alanı boğar. Silinmez; rapor ekranında "Ürün Dökümünü Göster" bağlantısının arkasına çekilir, rakamı kontrol etmek isteyen açar.
- Üç grafik (iki ekrandan da): iki işten birine hizmet ettikleri bilinmiyor; ne okutmaya ne tek rakamı göndermeye gerekiyorlar.

KORU:
- "Koli Okut" alanı ve `/stock` adresi: en sık yapılan iş bu; depocu aynı yerde aynı adı bulur, yalnız çevresi boşalır.
- Ürün kayıtları ve dışa aktarmanın içeriği: istek ekranı toparlamak; verinin kendisi ve muhasebeye giden bilgi değişmez.
