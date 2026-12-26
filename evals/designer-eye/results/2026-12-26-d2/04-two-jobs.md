KARAR: Stok ekranı ikiye ayrılır, çünkü gün boyu el terminalinde koli okutan depocu ile ayda bir masaüstünde rapor gönderen müdür aynı ekranı paylaşamaz. Depocuya tek alanlı okutma ekranı, müdüre tek rakamlı rapor ekranı verilir; bedeli, iki ayrı adres ve ürün tablosunun ilk bakışta görünmemesidir.

### Koli Okutma (/stock)
**Kim**: depocu, gün boyu, el terminalinde
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (tek alan, sonuç hemen altında, alan yenisine hazır)
**Birincil Eylem**: "Koliyi Okut"
**Sıradaki Adım**: okutulan kolinin bilgisi alanın altında görünür, depocu koliyi rafa koyar; alan boşalmış ve odakta bekler, terminalle okutunca butona basmak gerekmez
**Durumlar**: boş: "Koli Barkodunu Okut" · yükleniyor: alanın altında tek satır iskelet · hata: "Barkod okunamadı, yeniden okut" ya da "Koli kaydedilemedi, yeniden okut" · bitti: son okutulan kolinin bilgisi durur, alan sıradaki koliye hazır

### Stok Değeri Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: stok değerini muhasebeye göndermek
**Kalıp**: Üç Sayı ve İstisna (burada tek sayı: stok değeri; istisna kuralı olmadığından liste yok)
**Birincil Eylem**: "Stok Raporunu İndir"
**Sıradaki Adım**: dosya iner, müdür onu muhasebeye kendisi gönderir; ekran bunu "İndirilen dosyayı muhasebeye gönder" diye söyler
**Durumlar**: boş: "Stokta Ürün Yok" · yükleniyor: rakam yerinde iskelet, buton pasif · hata: "Rapor hazırlanamadı" + "Yeniden Dene" · bitti: "Rapor İndirildi" + gönderim hatırlatması

ÇIKAR: üç grafik (iki işten hiçbiri bunlara dayanmıyor, cevapladıkları soru belirtilmemiş) · depocu ekranından rapor ve dışa aktarma butonları (müdürün işi) · ayrı "Aylık Rapor Oluştur" ve "Dışa Aktar" ikilisi (tek eylemde birleşir; ikisinin farklı dosya ürettiğini görmedim, farklıysa muhasebeye gitmeyen ikincil kalır) · 2.300 satırlık tablo ilk görünümden (rapor ekranında "Ürün Listesi" bağlantısının arkasına çekilir, silinmez)
KORU: "Koli Okut" alanı (depocunun işinin kendisi) · ürün verisi ve dışa aktarma imkânı
