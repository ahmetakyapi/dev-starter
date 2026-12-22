KARAR: Ekran, en uzun bekleyen talebi üstte tek onay kartı olarak açar, kalan talepleri altında bekleme süresine göre sıralı sade satırlarla gösterir; çünkü bu bir kuyruk ve iki dakikası olan yönetici sırayı kendisi kurmamalı. Sayı kartlarından ve satır içi butonlardan vazgeçildi: 25 satırda 50 dolgulu buton aynı güçte konuşuyor, hiçbiri "önce bu" demiyor. Bedeli: listeden tek dokunuşla karar verilemez; başka bir talebi öne almak isteyen önce satırına dokunur, o talep karta gelir.

### Onaylar (/approvals)
**Kim**: harcama taleplerini onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Sıradaki Adım + Onay Kartı + Sade Liste Satırı
**Birincil Eylem**: "Talebi Onayla" (karttaki tek dolgulu buton; yanında çerçeveli "Reddet", ikisinin önünde 16 px ikon. Kartta isteyen, tutar, neden ve kaç saattir beklediği yazar)
**Sıradaki Adım**: karar kaydedilince kart yerinde kısa bir sonuç gösterir ("Onaylandı" ya da "Reddedildi"), ardından en uzun bekleyen sonraki talep aynı yere gelir ve listeden düşer; yönetici listeye dönüp aramaz. "Reddet"e basınca karar hemen verilmez: kartın içinde zorunlu "Ret Nedeni" alanı açılır, o sırada "Talebi Onayla" yerini "Talebi Reddet"e bırakır, "Vazgeç" karta döndürür
**Durumlar**: boş: "Onay bekleyen talep yok", kart ve liste görünmez · yükleniyor: bir kart ve üç satır iskelet, butonlar yok; karar gönderilirken basılan buton bekler, ikinci kez basılamaz · hata: liste gelmezse "Talepler yüklenemedi" ve "Yeniden Yükle"; karar kaydedilemezse talep kartta kalır, "Karar kaydedilemedi. Yeniden dene." yazar ve yazılan ret nedeni silinmez; neden boşsa alanın altında "Ret nedenini yaz" · bitti: son karardan sonra kartın yerinde "Bütün talepler karara bağlandı. Yapman gereken başka bir şey yok."

ÇIKAR:
- Üstteki dört sayı kartı: yönetici izlemeye değil karar vermeye geliyor; telefonda ilk ekranı kaplayıp ilk talebi aşağı itiyor. Yerine liste başlığında tek satır kalır: "Sırada 24 talep".
- Satırlardaki dolgulu "Onayla" ve "Reddet": her satır eşit güçte bağırdığı için öncelik kayboluyor, ret nedeni de satır içinde yazılamaz. Karar yalnız kartta verilir.
- 25 satırlık tablo düzeni: telefonda sütunlar sığmaz. Yerine en az 56 px yüksekliğinde, tamamı dokunulur satırlar gelir: solda isteyen ve altında tek satır neden, sağda tutar ve bekleme süresi.

KORU:
- Dört bilgi (isteyen, tutar, neden, bekleme süresi): karar bunlarla veriliyor; kartta tam, satırda kısaltılmış durur.
- Ret nedeni zorunluluğu: ürünün kuralı; yalnız "Reddet"e basılınca sorulur, onaylayanı yavaşlatmaz.
- Bekleyen taleplerin tamamına erişim: sıra bir öneridir, yönetici istediği talebi listeden öne alabilir.
