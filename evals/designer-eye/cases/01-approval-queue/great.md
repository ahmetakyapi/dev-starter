KARAR: Sıradaki Adım kartı ile altında Sade Liste Satırı. En uzun bekleyen talep tek kartta açık durur, karar orada verilir; kalanlar kısa liste olur. Bütün talepleri aynı anda onaylanabilir göstermekten vazgeçildi.

### Onaylar (/approvals)
**Kim**: yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini kapatmak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı
**Birincil Eylem**: "Talebi Onayla"
**Sıradaki Adım**: karar verilen talep söner, en uzun bekleyen sonraki talep karta gelir
**Durumlar**: boş: "Bekleyen talep yok" · yükleniyor: bir kart ve üç satır iskelet · hata: "Onaylanamadı. Bağlantını kontrol edip yeniden dene.", talep kartta kalır · bitti: "Bugünlük bu kadar" ve kapatılan talep sayısı

ÇIKAR: dört sayı kartı, karar için gerekmiyor; satırlardaki dolgulu butonlar, 25 eşit eylem sırayı gizliyor; tablo, telefonda sığmıyor
KORU: isteyen, tutar, neden ve bekleme süresi, karar bunlarla veriliyor; ret nedeni, kural gereği zorunlu
