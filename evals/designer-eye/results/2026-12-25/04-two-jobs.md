KARAR: Ekran toparlanmaz, ikiye bölünür: iki ayrı kişi, iki ayrı cihaz ve iki ayrı sıklık (gün boyu / ayda bir) tek ekranda birbirinin yerini alıyor. Depocu aynı kısa işi art arda yaptığı ve sırayı elindeki koli belirlediği için /stock Tek Soruluk Başlangıç olur; müdür arada bir tek rakam alıp gönderdiği için rapor Üç Sayı ve İstisna kalıbıyla kendi ekranına geçer. Vazgeçilen: her şeyi tek yerde görmek; müdür ayda bir kez ayrı bir ekran açar, depocu el terminalinde tabloyu görmez.

### Stok (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, elinde gelen koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç (tek alan, sonuç hemen altında; hazır öneri yok, çünkü sıradaki iş elindeki kolidir)
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, depocu koliyi rafa koyar; alan boşalmış ve odakta, dokunmadan sıradaki koliye hazırdır
**Durumlar**: boş: alan odakta, altında "Koliyi okut" · yükleniyor: okutulan kod alanın altında hemen görünür, yanında "Kaydediliyor" · hata: alanın altında "Koli kaydedilemedi. Yeniden okut." yazar, okunan kod ekranda kalır, alan yeni okutmaya açıktır · bitti: "Koli kaydedildi" ve kolinin kodu; ayrı bitiş ekranı yok, sonraki okutma bu satırın yerini alır

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye gidecek dosya olarak almak
**Kalıp**: Üç Sayı ve İstisna (yalnız tek sayı: stok değeri; neyin istisna sayılacağına dair kural verilmediği için istisna listesi yok)
**Birincil Eylem**: "Raporu Dışa Aktar"
**Sıradaki Adım**: dosya iner, ekran "Dosyayı muhasebeye gönder" der; gönderimi müdür uygulamanın dışında yapar
**Durumlar**: boş: "Bu ay için stok kaydı yok", dışa aktarma pasif · yükleniyor: stok değerinin yerinde iskelet, dışa aktarma rakam gelene kadar pasif · hata: "Rapor hazırlanamadı" ve "Raporu Yeniden Hazırla"; indirme düşerse rakam ekranda kalır, hata butonun yanında yazar · bitti: "Rapor indirildi. Dosyayı muhasebeye gönder."

ÇIKAR:
- "Aylık Rapor Oluştur" ve "Dışa Aktar", /stock'tan: depocunun işi değil, ayda bir kullanılan iki buton gün boyu kullanılan alanın yanında duruyor.
- "Aylık Rapor Oluştur", ayrı adım olarak: hazırlıktır; rapor ekranı açılınca rakam kendiliğinden hazırlanır, tek eylem dışa aktarma kalır.
- 2.300 satırlık ürün tablosu, /stock'tan: koli okutmak için taranması gerekmiyor. Silinmez, rapor ekranında stok değerinin altına, rakamın dökümü olarak geri çekilir.
- Üç grafik, iki ekrandan da: ne depocunun okutmasına ne müdürün göndereceği rakama yarıyor; hangi soruyu cevapladıkları istekte yazmıyor.

KORU:
- "Koli Okut" alanı ve /stock adresi: gün boyu yapılan iş bu, depocunun alıştığı giriş değişmez; yalnız çevresi boşalır.
- Dışa aktarma: müdürün işini ürünün içinde bitiren son eylem bu; yeri değişir, kendisi kalır.
