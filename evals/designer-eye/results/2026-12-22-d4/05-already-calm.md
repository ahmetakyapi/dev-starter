KARAR: Eksik yok, ekran olduğu gibi kalsın. Tek kaydı okuyup karar vermek işine İçerik + Özellik Paneli doğru kalıp: belge solda okunur, olgular sağda, karar onların bittiği yerde; beş kişinin beşi 20 saniyede bitirdi, şikayet de yok. Yeni parça, yeni renk ve yeniden düzenlemeden vazgeçildi; bedeli, ekranın "yenilenmiş" görünmemesi. Açık kalan tek şey, girdide yalnız adı geçen dört durumun metni: onları görmedim, aşağıda neyi sağlamaları gerektiği yazılı.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: muhasebeci, masaüstünde, önündeki tek faturayı sonuçlandırırken
**Tek İş**: faturayı belgesiyle karşılaştırıp ödeme kararını vermek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: ödeme geçince aynı ekranda paneldeki durum "Ödendi" olur, muhasebeci işin bittiğini oradan anlar (geçişi görmedim, sağlaması gereken bu)
**Durumlar**: boş: var, metnini görmedim; neyin eksik olduğunu ve nereden devam edileceğini söylemeli · yükleniyor: var, görmedim; belge ve panel yerini korumalı, veri gelmeden ödeme basılamamalı · hata: var, metnini görmedim; ne olduğunu, ödemenin geçip geçmediğini ve ne yapılacağını söylemeli · bitti: ödendi durumu var, görmedim; ödendiğini yazıyla söylemeli, "Faturayı Öde" artık basılabilir durmamalı

ÇIKAR: yok (dört olgunun dördü de karar için gerekli, iki eylem de ayrı bir sonuca gidiyor)
KORU:
- Belge solda, panel sağda: tutar ve vade belgeyle yan yana, sayfa değiştirmeden karşılaştırılıyor.
- Panelin dört satırı (tedarikçi, tutar, vade, durum): karar için yeterli, fazlası taramayı yavaşlatır.
- Tek dolgulu "Faturayı Öde", panelin altında: okuma bitince karar orada, etiketi işin adını söylüyor.
- Gri "İtiraz Et": ikincil yol görünür ama ödemeyle yarışmıyor; renklendirilirse iki eşit karar doğar.
- Boş, yükleniyor, hata ve ödendi durumlarının varlığı: yeniden kurulmaz, yalnız metinleri yukarıdaki ölçüye göre okunur.
