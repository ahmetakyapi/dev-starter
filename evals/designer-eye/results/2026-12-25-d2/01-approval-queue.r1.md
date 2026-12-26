KARAR: Ekran bir kuyruk eritme ekranı: en uzun bekleyen talep üstte onay kartı olarak açık durur, kalanı altında butonsuz sade satırlardır. Dört sayı kartı ve her satırdaki buton çifti kalkar, çünkü 25 dolgulu "Onayla" neyin önce yapılacağını söylemiyor; bedeli, birkaç talebi tablo halinde yan yana kıyaslamanın zorlaşmasıdır.

### Onaylar (/approvals)
**Kim**: Yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: Bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Onay Kartı (Sıradaki Adım olarak) + Sade Liste Satırı. Kartta isteyen, tutar, neden ve kaç saattir beklediği; "Reddet" çerçeveli, "Talebi Onayla" dolgulu, ikisinde de 16 px ikon. Listede iki satırlık kayıt (56 px): isteyen ve tutar, altında neden ve bekleme süresi; en uzun bekleyen önce.
**Birincil Eylem**: "Talebi Onayla"
**Sıradaki Adım**: Karar verilen talep yerinde kısalıp sonucu söyler, en uzun bekleyen sıradaki talep karta gelir. Listeden bir satıra dokunmak o talebi karta alır. "Reddet" kartın içinde zorunlu ret nedeni alanını açar; neden yazılınca "Talebi Reddet" ile biter.
**Durumlar**: boş: "Bekleyen talep yok" · yükleniyor: bir kart ve üç satır iskelet · hata: liste gelmezse "Talepler yüklenemedi" ve "Yeniden Dene"; karar kaydedilmezse kart yerinde kalır, "Karar kaydedilmedi, yeniden dene" der, yazılan ret nedeni silinmez · bitti: "Bekleyen talep kalmadı"

ÇIKAR: Dört sayı kartı (karar vermeye yaramıyor, ilk ekranı dolduruyor; bekleyen sayısı gerekiyorsa başlıkta tek satır: "25 Talep Bekliyor") · satırlardaki dolgulu "Onayla" ve "Reddet" (eylem karta taşınır; tek birincil eylem kalır) · tablo düzeni (telefonda taranmıyor, yerine sade liste)
KORU: İsteyen, tutar, neden ve bekleme süresi (karar bunlarla veriliyor) · ret nedeninin zorunlu olması (ürün kuralı) · 25 talebin hepsine erişim (sıra dışı bir talebe geçilebilmeli)
