KARAR: Kuyruk eritme işi: en üstte en uzun bekleyen talebin Sıradaki Adım kartı, altında kalanlar için iki kısa, butonsuz liste. Yönetici "hangisinden başlayayım" diye seçmez, ekran sırayı bekleme süresine göre kendisi verir ve karar verdikçe sıradakini getirir. Bedeli: 25 talebi tek bakışta karşılaştırmaktan ve satırdan tek dokunuşla onaydan vazgeçildi; ret, neden istediği için bir adım uzun.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini en uzun bekleyenden başlayarak karara bağlamak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı. Kartta isteyen, tutar (en büyük yazı), neden ve "26 saattir bekliyor"; altında çerçeveli "Reddet" ile dolgulu "Onayla" (ikisinde de 16 px ikon). Kartın altında "Bir Günden Uzun Bekleyenler" ve "Bugün Gelenler": her grupta ilk üç satır, kalanı "14 Talebi Daha Göster" ile açılır. Satır iki katlı, en az 56 px: üstte isteyen ve tutar, altta neden ve bekleme süresi; satıra dokununca o talep karta gelir
**Birincil Eylem**: "Onayla"
**Sıradaki Adım**: kart yerinde "Onaylandı · Geri Al" diye kısalır, ardından en uzun bekleyen sıradaki talep aynı yere gelir ve "24 talep kaldı" güncellenir. "Reddet" kartın içinde neden alanını açar; bu sırada "Onayla" yerini "Vazgeç"e bırakır, neden yazılınca "Nedeniyle Reddet" etkinleşir ve gönderilince yine sıradaki talep gelir. "Sonra Bak" talebi listede bırakıp sıradakine geçer
**Durumlar**: boş: "Bekleyen talep yok. Yeni talep gelince burada görünür." ve "Geçmiş Kararları Gör" bağlantısı · yükleniyor: bir kart ve üç satır iskelet, butonlar çizilmez · hata: liste gelmezse "Talepler yüklenemedi. Bağlantını kontrol et." + "Yeniden Dene"; karar gitmezse talep kartta kalır, "Onay kaydedilemedi, talep hâlâ bekliyor" + "Yeniden Dene", yazılan ret nedeni silinmez; talep başka yerde karara bağlandıysa bunu söyler ve "Sıradaki Talebe Geç" sunar · bitti: "Bugünlük bu kadar" + kaç talebin onaylandığı, kaçının reddedildiği ve onaylanan toplam tutar; yapılacak başka iş olmadığını söyler

ÇIKAR:
- Dört sayı kartı: telefonda ilk ekranı kaplıyor ama ne yapılacağını söylemiyor; işe yarayan tek sayı "25 talep bekliyor" olarak başlığın altında tek satıra iner.
- Satırlardaki dolgulu "Onayla" ve "Reddet": 50 eşit güçte buton önceliği siliyor, telefonda yanlış dokunuşa açık; karar yalnız kartta verilir.
- 25 satırlık tablo düzeni: 390 px'e sığmaz, yana kaydırır; yerini iki katlı satırlar ve kapalı kalan devamı alır.
- "Reddet"in dolgusu: iki dolgulu buton birincil eylemi belirsizleştirir; çerçeveli olur, kartta görünür kalır.
- "Emin misiniz?" penceresi eklenmez: kararın gönderimi "Geri Al" süresi kadar bekletilir, her talepte fazladan dokunuş istenmez.

KORU:
- İsteyen, tutar, neden ve bekleme süresi: karar bu dört bilgiyle veriliyor; kartta da satırda da eksiksiz kalır.
- Ret nedeninin zorunluluğu: iş kuralı, isteyen neyi düzelteceğini buradan öğrenir; yalnız "Reddet"e basılınca istenir.
- Bütün taleplere erişim: yönetici acil bildiği bir talebi listeden öne alabilmeli; önerilen sıra zorunlu değildir.
- /approvals adresi ve ürünün renk ile yazı kimliği: sorun kimlikte değil önceliktedir, var olan bağlantılar da bozulmaz.
