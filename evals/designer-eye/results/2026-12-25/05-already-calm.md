KARAR: Yapısal bir eksik yok, ekran olduğu gibi kalır: bir kaydı anlayıp karar vermek için doğru kalıp İçerik + Özellik Paneli, o da zaten kurulu ve beş kişinin beşi işi 20 saniyede bitirmiş. Kalıp ölçüsü kararı içeriğin sonuna koyar, burada panelin altında duruyor; test edilmiş ve çalışan yeri kurala uydurmak için taşımaktan vazgeçtim. Yeniden tasarım yerine tek iş, girdide yalnız "var" denen dört durumu ve "İtiraz Et"ten sonra ne göründüğünü açıp aşağıdakilere göre bakmaktır.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: muhasebeci, masaüstünde, önünde tek bir fatura var
**Tek İş**: belgeyi paneldeki bilgilerle karşılaştırıp faturayı ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: ekran yerinde ödendi durumuna geçer, bu faturada yapılacak iş kalmaz
**Durumlar**: boş: var, metnini görmedim; neyin eksik olduğunu ve nereye dönüleceğini söylemeli · yükleniyor: var, görmedim; belge ve panel kendi yerinde iskelet olmalı, bilgiler gelmeden "Faturayı Öde" basılamamalı · hata: var, görmedim; ne olduğunu ve ne yapılacağını söylemeli, ödeme düştüyse belge ve panel ekranda kalmalı, yeniden denenebilmeli · bitti: ödendi durumu var, görmedim; paneldeki durum "Ödendi" olmalı ve "Faturayı Öde" yeniden basılabilir kalmamalı

ÇIKAR: yok

KORU:
- Solda belge, sağda panel: karşılaştırma tek bakışta yapılıyor, test bunu doğruluyor.
- Paneldeki dört alan (tedarikçi, tutar, vade, durum): ödeme kararı için gerekenler bunlar; yeni alan eklemek için bir şikayet ya da veri yok.
- Tek dolgulu "Faturayı Öde" ve gri "İtiraz Et": birincil eylem tek, etiketler işin adını söylüyor, itiraz görünür ama yarışmıyor.
- Butonların panelin altındaki yeri: beş kişi de aramadan buldu; taşımak ölçülmüş bir sonucu riske atar.
