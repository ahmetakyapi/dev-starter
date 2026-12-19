# İnceleme Talimatı

<!-- Kök REVIEW.md şablonu (kurulum-denetimi skill'i). Kısa kalır. Code Review ve
/code-review bunu VARSAYILAN daldan okur; PR kendi kuralını değiştiremez. -->

Bu depoda hata demek [en kötü sonuç: "bir üye başkasının portföyünü görür",
"oyuncunun kaydı kaybolur", "canlı veritabanına yanlış yazılır"]. Buna giden
her bulgu Önemli'dir.

- Davranış hakkındaki her iddia dosya ve satırla kanıtlanır.
- Hata bir desenin parçasıysa söyle; bütün örnekleri düzeltilsin.
- [Şu kısım] değişince [geçen sefer orada kırılanı] kontrol et.
- Kilit dosyaları, üretilmiş kod ve CI'ın zaten denetlediği şeyi atla.
- Üslup ve adlandırma Ufak Not'tur; en çok beş tane yaz.
- Yeniden incelemede yalnız değişene bak; tur sayısını sınırla (en çok iki).
