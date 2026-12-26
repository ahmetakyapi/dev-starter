KARAR: Ekran, en uzun bekleyen talebin açık durduğu bir onay kartı ve altında kalan taleplerin sade listesi olur, çünkü yöneticinin telefonda iki dakikası var ve neyi önce yapacağını ekran söylemeli. Sayı kartlarından, tablodan ve satır başı butonlardan vazgeçildi; bedeli, birkaç talebin tek bakışta yan yana karşılaştırılamamasıdır.

### Onaylar (/approvals)
**Kim**: yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Onay Kartı + Sade Liste Satırı (en uzun bekleyen en üstte, açık)
**Birincil Eylem**: "Harcamayı Onayla"
**Sıradaki Adım**: karar verilen kart kısalıp sonucu söyler, sıradaki en uzun bekleyen talep kendiliğinden açılır. Kartta isteyen, tutar, neden ve bekleme süresi görünür; yanındaki çerçeveli "Reddet" kartın içinde zorunlu neden alanını açar, neden yazılmadan "Talebi Reddet" çalışmaz. Alttaki listede bir satıra dokunmak o talebi karta getirir.
**Durumlar**: boş: "Bekleyen Talep Yok" · yükleniyor: kart ve üç satır iskelet · hata: "Talepler yüklenemedi" + "Yeniden Dene"; karar kaydedilemezse kart açık kalır, yazılan ret nedeni silinmez ve "Karar kaydedilemedi, yeniden dene" yazar · bitti: "Bekleyen Talep Kalmadı"

ÇIKAR: üstteki dört sayı kartı (karar için gereken bilgi talebin kendisinde; kartlar ilk ekranı talepten alıyor) · her satırdaki dolgulu "Onayla" ve "Reddet" (25 satırda 50 buton aynı güçte konuşuyor, neden okunmadan basılabiliyor) · tablo düzeni (telefonda yerini iki satırlı liste satırına bırakır: isteyen ve tutar, altında neden ve bekleme süresi)
KORU: ret nedeninin zorunlu olması (ürün kuralı) · isteyen, tutar, neden ve bekleme süresi (karar bunlarla veriliyor)
