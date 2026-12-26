KARAR: Ekran İçerik + Özellik Paneli kalıbına zaten oturuyor ve beş kişinin beşi işi 20 saniyede bitirmiş; eklenecek bir eksik görmüyorum, düzeni değiştirmiyorum. Yeni parça eklemek çalışan hiyerarşiye risk katar; yapılacak tek şey göremediğim durum ekranlarını gerçek içerikle kontrol etmektir.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: Muhasebeci, masaüstünde
**Tek İş**: Faturayı inceleyip ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: Ödeme sonrası aynı ekran ödendi durumuna geçer, ödeme butonu yerinde kalmaz
**Durumlar**: boş: fatura ya da belge yoksa bunu söylemeli ve faturalara dönüş vermeli · yükleniyor: belge ve panel yerleri ayrılmış iskelet · hata: ne olduğunu ve "Yeniden Dene"yi göstermeli; ödeme hatasında paranın çekilip çekilmediği ancak sistem biliyorsa söylenir · bitti: ödendi durumu görünür. Dört durum da var deniyor; metinlerini görmedim.

ÇIKAR: yok
KORU: Solda belge, sağda panel (karar için gereken bilgi ile kaynağı yan yana) · tek dolgulu "Faturayı Öde" (tek birincil eylem) · gri "İtiraz Et" (erişilebilir ama ödeme ile yarışmıyor) · tedarikçi, tutar, vade, durum alanları ve mevcut dört durum (test sorunsuz geçti, şikayet yok)
