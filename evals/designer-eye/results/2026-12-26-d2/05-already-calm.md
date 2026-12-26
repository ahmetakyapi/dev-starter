KARAR: Yeniden tasarım yok; içerik ve özellik paneli kalıbı işe uyuyor, beş kişinin beşi görevi 20 saniyede bitirmiş ve şikayet yok. Bakılacak tek açık, sayılan durumlar arasında "İtiraz Et" sonrasının bulunmaması: ekranda karşılığı yoksa yalnız o durum eklenir, düzen değişmez.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: muhasebeci, masaüstünde
**Tek İş**: faturayı kontrol edip ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: ekran ödendi durumuna geçer, ödeme ve itiraz eylemleri yerini sonuca bırakır
**Durumlar**: boş: var · yükleniyor: var · hata: var · bitti: ödendi durumu var; itiraz edildi durumu girdide yok, varsa korunur, yoksa panelde durum "İtiraz Edildi" olur (mevcut durumların metinlerini ve "İtiraz Et" akışını görmedim)

ÇIKAR: yok
KORU: solda belge, sağda özellik paneli (kontrol ve karar yan yana) · tedarikçi, tutar, vade ve durum alanları · tek dolgulu "Faturayı Öde" ve yanında gri "İtiraz Et" (ağırlık sırası doğru) · boş, yükleniyor, hata ve ödendi durumları · mevcut düzen ve renkler (kullanıcı testi sorun göstermiyor)
