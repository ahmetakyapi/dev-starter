KARAR: Ekran ikiye bölünür, çünkü iki ayrı kişinin iki ayrı ritmi var: depocu aynı kısa işi gün boyu el terminalinde tekrarlıyor, müdür ayda bir masaüstünde tek bir rakamı alıp gönderiyor. Depocuya Tek Soruluk Başlangıç (tek alan, sonuç hemen altında, alan yenisine hazır; sırayı ekran değil eline gelen koli belirliyor), müdüre Üç Sayı ve İstisna kalıbının yalın hâli (gidecek tek rakam ve tek eylem; bilinen bir uyarı kuralı olmadığı için istisna listesi yok) seçildi. Her şeyi tek ekranda sekme ya da kart düzeniyle toparlamaktan vazgeçildi; bedeli ikinci bir adres ve müdürün artık /stock yerine oraya gitmesi.

### Koli Okut (/stock)
**Kim**: depocu, gün boyu, ayakta, el terminalinde, elinde koli var
**Tek İş**: gelen koliyi okutup rafa koymak
**Kalıp**: Tek Soruluk Başlangıç
**Birincil Eylem**: "Koli Okut"
**Sıradaki Adım**: okutulan koli alanın hemen altında görünür, depocu koliyi rafa koyar; alan kendiliğinden boşalır ve odak onda kalır, sıradaki koli ekrana dokunmadan okutulur
**Durumlar**: boş: alan odakta, altında "İlk koliyi okut" · yükleniyor: okutulan kod alanın altında "Okunuyor" yazısıyla durur, alan yerinden oynamaz · hata: alanın altında "Koli okunamadı. Etiketi yeniden okut." yazar, alan yeni okutmaya hazır kalır · bitti: son kolinin bilgisi ve "Okundu" yazısı sonraki okutmaya kadar kalır; ayrı bitiş ekranı ve kapatılacak pencere yok

### Aylık Stok Raporu (/stock/report)
**Kim**: müdür, ayda bir, masaüstünde
**Tek İş**: ayın stok değerini muhasebeye göndermek üzere almak
**Kalıp**: Üç Sayı ve İstisna
**Birincil Eylem**: "Aylık Raporu Dışa Aktar"
**Sıradaki Adım**: rapor dışa aktarılır, ekran "Rapor hazır. Şimdi muhasebeye gönder." der; gönderimi müdür uygulamanın dışında kendisi yapar
**Durumlar**: boş: "Stokta ürün yok, bu ay için rapor oluşmadı", eylem pasif · yükleniyor: rapor ekran açılınca kendiliğinden hazırlanır, rakamın yerinde iskelet ve "Rapor hazırlanıyor" yazar, eylem rakam gelince açılır · hata: rakamın yerinde "Rapor oluşturulamadı" ve "Raporu Yeniden Oluştur"; dışa aktarma düşerse rakam kalır, eylemin yanında "Dışa aktarılamadı. Yeniden dene." yazar · bitti: ay, stok değeri ve "Rapor hazır. Şimdi muhasebeye gönder." birlikte durur, rapor yeniden dışa aktarılabilir

ÇIKAR:
- "Aylık Rapor Oluştur" ve "Dışa Aktar", /stock'tan: ayda bir yapılan iş, gün boyu kullanılan alanın yanında yer kaplıyor ve yanlış basılabiliyor. İkisi rapor ekranına taşınır.
- "Aylık Rapor Oluştur" ayrı buton olarak: oluşturmak hazırlıktır, ekran açılınca kendiliğinden yapılır; işi bitiren tek eylem dışa aktarmadır.
- 2.300 satırlık ürün tablosu, /stock'tan: depocu listeden ürün aramıyor, elindeki koliyi okutuyor. Tablo silinmez; rapor ekranında rakamın altına, toplamın dökümü olarak kapalı iner.
- Üç grafik, iki ekrandan da: ne koli okutmaya ne tek rakamı göndermeye yarıyor, hangi soruyu cevapladıkları da girdide yazmıyor.

KORU:
- "Koli Okut" alanı, adı ve /stock adresi: gün boyu kullanılan iş bu, depocunun alışkanlığı bozulmasın.
- Dışa aktarma özelliği: müdürün rakamı muhasebeye ulaştırmasının bilinen yolu bu; yalnız yeri ve etiketi değişir.
- Ürün tablosunun verisi: stok değerinin dayanağı, yalnız geri çekilir.
