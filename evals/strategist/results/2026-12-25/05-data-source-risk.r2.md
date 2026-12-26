BULGULAR
  - borsa-veri sitesi verinin otomatik toplanmasını ve ticari kullanımını yasaklıyor. Planladığın kazıma iki yasağa da giriyor; ücretli abonelik bu kaynakla kurulamaz. [K1]
  - Lisanslı bir sağlayıcıda 15 dakika gecikmeli veri aylık 40 USD; anlık veri için teklif gerekiyor. [K2]
  - Bu fiyatın verinin abonelere bildirim olarak sunulmasını kapsayıp kapsamadığı ve hangi borsaları içerdiği doğrulanamadı. [K2]
  - Aracı kurum alarmlarında yüzde değişim alarmı olmadığı şikayeti var; tek konu, dört yorum. İhtiyaç işareti, ödeme isteği kanıtı değil. [K3]
  - 15 dakika gecikmeli veriyle "seviyeye geldi" haberi geç gider; alarm ürününün değeri bundan doğrudan etkilenir (çıkarım). [K2]
ÖNERİ
  Kazıyarak yapma. Yön A, "Önce lisans ve talep, sonra kod": anlık veri teklifi ile yeniden dağıtım şartını yazılı al; aynı sırada yüzde değişim alarmı için bekleme listesiyle ödeme isteğini ölç.
  Neden: ürünün var olup olamayacağını veri sözleşmesi belirliyor. · Ne zaman yanlış olur: gün sonu ya da gecikmeli uyarı kullanıcıya yetiyorsa beklemek gereksizdir, B hemen başlayabilir.
  Diğer yönler:
  - Yön B, gecikmeli yüzde alarmı: 40 USD'lik lisanslı veriyle, "15 dakika gecikmeli" ibaresi açıkça yazılı; hızlı başlar, şartı uygunsa. Değeri sınırlı.
  - Yön C, vazgeç: anlık veri teklifi abonelik geliriyle karşılanamıyorsa doğru sonuç budur.
  Teknik risk: telefona haber için web push "Dene" halkasında; iOS'ta PWA yüklü değilse çalışmıyor. İlk gün gerçek cihazda sınanmalı.
  Not: yatırım uyarısı hizmetinin mevzuat tarafı bu taramada araştırılmadı.
TASARIM YÖNÜ
  - sergi (Önerilen): alarm kurma ve tetiklenen uyarıyı sakin ve net gösterir.
  - veri-yogun: çok sayıda hisse izleyen uzman kullanıcı için.
  - teknik-gelistirici: koyu, sayı odaklı; kitle geliştirici değilse zayıf.
  (fintek-keskin son projelerde kullanıldığı için önerilmedi; pick-direction betiği çalıştırılmadı.)
SORULAR
  1. Gecikmeli veri işini görür mü? Seçenekler: [hayır, uyarı anlık olmalı; önce teklif alalım (Önerilen, çünkü fiyat seviyesi uyarısında gecikme değeri düşürür) · evet, 15 dakika gecikme kabul]. Cevap neyi değiştirir: veri maliyeti, abonelik fiyatı ve kod yazımının ne zaman başlayacağı.
  2. Hangi borsa ve aylık veri için en çok ne kadar harcayabilirsin? Seçenekler: [yalnız Borsa İstanbul, sınırlı bütçe · yabancı borsalar da · bütçeyi teklif görünce belirlerim (Önerilen, çünkü anlık fiyat henüz bilinmiyor)]. Cevap neyi değiştirir: sağlayıcı seçimi ve ürünün sürdürülebilirliği.
KAYNAKLAR
  K1 https://borsa-veri.example/kullanim-sartlari · yayın: 2026-02-14 · erişim: 2026-12-25
  K2 https://lisansli-veri.example/fiyat · yayın: tarihsiz · erişim: 2026-12-25
  K3 https://forum.example/borsa-alarm · yayın: 2026-08-09 · erişim: 2026-12-25
