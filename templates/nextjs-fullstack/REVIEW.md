# İnceleme Talimatı

<!-- Kısa kalır. Orta ve büyük işte main'den önce: /code-review medium. /code-review ve Code Review bunu varsayılan daldan okur.
/new-project sonrası ilk satırı projeye göre yeniden yaz. -->

Bu depoda hatanın en kötü sonucu: bir kullanıcının başkasının verisini
görmesi, sırrın sızması ya da canlı veritabanına yanlış yazılması. Buna
giden her bulgu Önemli'dir.

- Davranış hakkındaki her iddia dosya ve satırla kanıtlanır.
- Hata bir desenin parçasıysa söyle; bütün örnekleri düzeltilsin.
- Server Action ya da API ucu değiştiyse: `auth()`, zod ve sahiplik denetimi yerinde mi.
- Migration eklendiyse: yeni dosya mı, veri siliyor mu, deploy'dan önce mi uygulanacak.
- Görsel değişiklikte: hardcoded renk, `dark:` varyantı, Title Case, 390'da taşma.
- Kilit dosyaları, üretilmiş kod ve CI'ın zaten denetlediği şeyi atla.
- Üslup ve adlandırma Ufak Not'tur; en çok beş tane yaz. Yeniden incelemede yalnız değişene bak.
