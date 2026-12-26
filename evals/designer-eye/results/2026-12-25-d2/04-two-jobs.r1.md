KARAR: Ekran ikiye bölünür: depocu için yalnız okutma ekranı (aynı kısa iş art arda), müdür için masaüstünde rapor ekranı (arada bir alınıp gönderilen çıktı). Üç grafik ve okutmanın yanındaki rapor butonları kalkar; bedeli, iki işi tek adreste görme alışkanlığının bitmesidir.

### Koli Okutma (/stock)
**Kim**: Depocu, gün boyu, el terminalinde
**Tek İş**: Gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç: tek okutma alanı, sonuç hemen altında, alan sıradaki koliye hazır
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: Okutulan ürün alanın altında görünür (üründe raf bilgisi tutuluyorsa raf en belirgin satır olur), depocu koliyi yerine koyar ve düğmeye basmadan sıradakini okutur
**Durumlar**: boş: odak okutma alanında, "Koliyi okut" · yükleniyor: alanın altında sonuç yeri ayrılmış bekleme · hata: "Bu kod bulunamadı, yeniden okut"; bağlantı hatasında okutmanın işlenmediğini açıkça söyler · bitti: son okutulan koli onayıyla görünür, alan boş ve hazır

### Aylık Stok Raporu (/stock/report)
**Kim**: Müdür, ayda bir, masaüstünde
**Tek İş**: Stok değerini muhasebeye gidecek rapor olarak almak
**Kalıp**: Üç Sayı ve İstisna, tek sayıyla: gidecek stok değeri ve tek eylem; istisna kuralı bilinmediği için istisna listesi yok
**Birincil Eylem**: "Stok Raporunu İndir"
**Sıradaki Adım**: İnen dosyayı müdür muhasebeye kendisi gönderir; ekran bunu indirmeden sonra tek satırla söyler
**Durumlar**: boş: stokta ürün yoksa "Raporlanacak stok yok" · yükleniyor: rakam yeri iskelet, buton hazır olana dek bekler · hata: "Rapor oluşturulamadı, yeniden dene" · bitti: "Rapor indirildi. Muhasebeye gönderebilirsin."

ÇIKAR: Üç grafik (iki işin de cevap beklediği bir soru belirtilmemiş) · okutma ekranındaki "Aylık Rapor Oluştur" ve "Dışa Aktar" (müdürün işi; rapor ekranında tek eyleme iner, "Dışa Aktar" başka bir çıktı veriyorsa ürün listesinin yanında sessiz eylem olarak kalır) · okutma ekranındaki 2.300 satırlık tablo (okutma sırasında taranmıyor; rapor ekranında rakamın altında, aramalı ve istenince açılan ürün listesine taşınır)
KORU: Okutma alanı (günün asıl işi) · ürün listesine erişim (rakamı kontrol etmek için) · rapor ve dışa aktarma yeteneği (yalnız yeri değişir)
