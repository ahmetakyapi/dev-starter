KARAR: Ekran, en uzun bekleyen talebi tek kartta açar; kalan talepler altında, bekleme süresine göre sıralı sade satırlar olur. İş sırası belli olmayan bir kuyruğu iki dakikada eritmek; elimizdeki veriler içinde sırayı söyleyebilen tek şey bekleme süresi, bu yüzden "neyi önce yapayım?" sorusunu ekran cevaplar. Bedeli: 25 talebi yan yana karşılaştırmak ve satırdan tek dokunuşla karar vermek gider; başka bir talebi öne almak isteyen önce satırına dokunur.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Sıradaki Adım + Onay Kartı (en uzun bekleyen talep) + Sade Liste Satırı (kalanlar)
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton, önünde 16 px ikon; yanında çerçeveli ve ikonlu "Reddet". Tutar ve isteyen butonda değil, nedenle ve bekleme süresiyle birlikte kartın metnindedir)
**Sıradaki Adım**: onaylanan kart yerinde kısa bir "Onaylandı" der, sonra en uzun bekleyen sıradaki talep aynı yere gelir ve listedeki satırı kalkar; kullanıcı listeye dönüp aramaz. "Reddet"e basınca kartın içinde "Ret nedeni" alanı açılır ve iki butonun yerini "Vazgeç" ile "Talebi Reddet" alır; neden yazılmadan ret gönderilmez, gönderilince yine sıradaki talep gelir. Listeden bir satıra dokununca o talep karta çıkar, karttaki talep listedeki yerine döner
**Durumlar**: boş: (açıldığında hiç talep yoksa) "Onay bekleyen talep yok. Yeni talep gelince burada görünür."; kart, liste ve buton çizilmez, yapılacak bir şey kalmadığı anlaşılır · yükleniyor: kart iskeleti ve altında üç satır iskelet; butonlar veri gelmeden görünmez, karar gönderilirken basılan buton bekler ve ikinci dokunuşu almaz · hata: liste gelmezse "Talepler yüklenemedi. Bağlantını kontrol et." ve "Yeniden Yükle"; karar gitmezse kart yerinde kalır, "Karar kaydedilemedi, talep hâlâ bekliyor." yazar, aynı butonla yeniden denenir, yazılan ret nedeni silinmez; neden boşsa alanın altında "Reddetmek için nedenini yaz." · bitti: son karardan sonra kartın yerinde "Bekleyen bütün talepleri karara bağladın. Yapman gereken başka bir şey yok."; kullanıcı uygulamayı kapatabilir. (Bugünkü ekranın bu dört durumu girdide yok, görmedim; en az bunları sağlamalı.)

ÇIKAR:
- Üstteki dört sayı kartı: telefonda ilk ekranı kaplıyor, hiçbiri sıradaki kararı söylemiyor. Yerine liste başlığında tek satır kalır: "24 talep daha bekliyor".
- Satırlardaki dolgulu "Onayla" ve "Reddet": 25 satırda 50 eşit güçte buton hiçbirini öne çıkarmıyor, telefonda yanlış satıra basmayı kolaylaştırıyor. Karar yalnız karttan verilir.
- Tablo düzeni ve sütun başlıkları: 390 px'te sığmaz. Yerine 56 px yüksekliğinde, tamamı dokunulur iki satırlık kayıt: üstte isteyen ve sağda tutar, altta soluk tonda neden (sığmazsa kesilir, tamamı kartta) ve sağda bekleme süresi.
- Kararın renkle anlatılması (yeşil onay, kırmızı ret): öncelik dolgu ve çerçeve farkıyla okunur; doygun renk hataya kalır.

KORU:
- İsteyen, tutar, neden ve bekleme süresi: karar için gereken dört bilgi bunlar; kartta kesilmeden, kararın hemen üstünde durur.
- Ret nedeninin zorunlu olması: ürünün kuralı; yalnız sorulduğu an değişir, "Reddet"e basılınca istenir.
- Bekleyen taleplerin tamamına aynı ekrandan ulaşmak: yönetici sıraya uymak zorunda kalmaz, bildiği acil talebi listeden açabilir.
- /approvals adresi ve ürünün var olan renkleri: sorun kimlikte değil, öncelikte.
