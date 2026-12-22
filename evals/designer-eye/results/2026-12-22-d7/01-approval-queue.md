KARAR: Ekran, en uzun bekleyen talebi en üstte tek kartta açar; kalan talepler altında bekleme süresine göre sıralı, butonsuz sade satırlar olur. Yönetici iki dakikada bir kuyruğu eritmeye geliyor; sırayı bekleme süresi verirse "neyi önce yapayım?" sorusunun cevabı ekranda hazır durur. Bedeli: 25 talebi tabloda yan yana karşılaştırmaktan ve satırdan tek dokunuşla karar vermekten vazgeçildi; başka bir talebi öne almak için önce satırına dokunulur.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini sırayla karara bağlamak
**Kalıp**: Sıradaki Adım (en uzun bekleyen talep, Onay Kartı düzeninde) + Sade Liste Satırı (kalan talepler). Kartta tutar en büyük yazı; altında isteyen, neden ve "26 saattir bekliyor" biçiminde süre. Satırda solda isteyen ve neden, sağda tutar ve süre; satırın tamamına dokununca o talep karta gelir, karttaki talep listeye döner.
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton, önünde 16 px tik ikonu; yanında çerçeveli, çarpı ikonlu "Talebi Reddet")
**Sıradaki Adım**: onaylanınca kart yerinde kısa bir "Onaylandı" gösterir, ardından en uzun bekleyen sıradaki talep aynı yere gelir ve listeden bir satır eksilir. "Talebi Reddet"e basınca kartın içinde "Ret nedeni" alanı açılır; neden yazılıp ret gönderilince aynı biçimde sıradaki talep gelir, "Vazgeç" karta döndürür.
**Durumlar**: boş: "Onay bekleyen talep yok." tek satır, kart ve liste çizilmez · yükleniyor: kart biçiminde bir iskelet ve altında üç satır iskelet, butonlar görünmez · hata: liste gelmezse "Talepler yüklenemedi." ve "Yeniden Yükle"; karar kaydedilemezse talep kartta kalır, "Karar kaydedilemedi. Yeniden dene." yazar, yazılan ret nedeni silinmez; neden boşsa alanın altında "Ret nedenini yaz." · bitti: son karardan sonra kartın yerinde "Bekleyen taleplerin hepsini karara bağladın. Yapman gereken başka bir şey yok."

ÇIKAR:
- Üstteki dört sayı kartı: telefonda ilk ekranı kaplıyor, hiçbiri sıradaki talebi söylemiyor. Yerine yalnız listenin başlığında kalan talep sayısı yazar.
- Satırlardaki dolgulu "Onayla" ve "Reddet": 25 satırda 50 eş güçte buton hiçbirini öne çıkarmıyor. Karar yalnız karttan verilir.
- 25 satırlık tablo düzeni: telefonda sütunlar sığmaz ve her talep aynı ağırlıkta görünür. Talepler kaybolmaz, bekleme süresine göre sıralı iki satırlık kayıtlara döner.

KORU:
- Her talepte isteyen, tutar, neden ve bekleme süresi: karar bu dördüyle veriliyor, kartta hepsi dokunmadan görünür.
- Ret nedeninin zorunlu olması: ürünün kuralı. Alan yalnız ret seçilince açılır, onay yolunu uzatmaz.
- Reddetmenin onayla aynı yerde durması: ret de işi bitiren bir karardır, menüye saklanmaz; yalnız görünüşü çerçeveliye iner.
