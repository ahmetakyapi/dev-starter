KARAR: En uzun bekleyen talep ekranın üstünde tek bir onay kartı olarak açılır, kalanlar altında sade liste satırı olarak bekler; yönetici iki dakikada "neyi önce" diye düşünmeden sırayla karar verir. Dört sayı kartı, tablo düzeni ve satır başı buton çiftleri bırakılır; bedeli, listeden doğrudan tek dokunuşla onaylanamamasıdır.

### Onaylar (/approvals)
**Kim**: yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Sıradaki Adım + Onay Kartı + Sade Liste Satırı. Kartta isteyen, tutar, neden (kesilmeden) ve kaç saattir beklediği; altında "Reddet" (çerçeveli, ikonlu) ve "Talebi Onayla" (dolgulu, ikonlu). Liste en uzun bekleyenden sıralı; telefonda iki satır (isteyen ve tutar, neden ve bekleme), satıra dokununca o talep karta gelir.
**Birincil Eylem**: "Talebi Onayla"
**Sıradaki Adım**: karar verilen talep listeden çıkar, sıradaki en uzun bekleyen kartta açılır. "Reddet"e basılırsa kartta zorunlu neden alanı açılır; o sırada dolgulu tek buton "Talebi Reddet" olur, yanında "Vazgeç" durur.
**Durumlar**: boş: "Bekleyen talep yok" · yükleniyor: kart iskeleti ve üç satır iskeleti · hata: liste gelmezse "Talepler yüklenemedi" ve "Yeniden Dene"; karar gönderilemezse kart yerinde kalır, altında "Karar gönderilemedi. Yeniden dene.", yazılan ret nedeni silinmez; neden boşsa "Ret nedenini yaz" · bitti: "Bütün talepler karara bağlandı"

ÇIKAR: Dört sayı kartı (karar vermeye yaramıyor, ilk ekranı işgal ediyor). 25 satırdaki dolgulu "Onayla" ve "Reddet" butonları (50 eşit güçte hedef önceliği yok ediyor; karar kartta). Tablo düzeni (telefonda taranmıyor; yerine liste satırı).
KORU: Her talepteki isteyen, tutar, neden ve bekleme süresi (karar bunlarla veriliyor). Zorunlu ret nedeni (iş kuralı). Bütün bekleyenlerin görülebilmesi (yönetici sıradan sapıp başka talebi açabilmeli).
