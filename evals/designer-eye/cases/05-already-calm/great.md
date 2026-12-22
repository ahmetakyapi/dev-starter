KARAR: Ekran doğru kalıpta: İçerik + Özellik Paneli, karar panelin altında, tek birincil eylem. Kullanıcı testi de bunu söylüyor; yeniden tasarlamıyorum.

### Fatura (/invoices/[id])
**Kim**: muhasebeci, masaüstünde
**Tek İş**: faturayı inceleyip ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: durum "ödendi" olur
**Durumlar**: boş: var, korunur · yükleniyor: var, korunur · hata: var, korunur; çıkış yolu yazmıyorsa tek eklenecek şey odur · bitti: ödendi durumu var, korunur

ÇIKAR: yok
KORU: belge ve panel düzeni, tek dolgulu buton, gri "İtiraz Et"; beş kişinin beşi 20 saniyede bitirdi
