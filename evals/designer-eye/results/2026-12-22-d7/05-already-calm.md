KARAR: Eksik bir şey yok, ekran olduğu gibi kalsın: bir faturayı anlayıp karar vermek için doğru kalıp İçerik + Özellik Paneli ve ekran zaten onu kullanıyor; beş kişinin beşi de görevi 20 saniyede bitirmiş, şikayet yok. Kalıp ölçüsü kararı içeriğin sonuna koyar, burada panelin altında duruyor; test bu yerin çalıştığını gösterdiği için kurala uydurmak uğruna taşımaktan ve yeni parça eklemekten vazgeçildi. Bedeli: tasarım turu görünür bir yenilik üretmez; açık kalan tek nokta, metinlerini görmediğim dört durumun aşağıdaki ölçüyle okunmasıdır.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: muhasebeci, masaüstünde, önündeki faturayı karara bağlarken
**Tek İş**: faturayı belgesiyle karşılaştırıp ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: ödeme bitince ekran var olan ödendi durumuna geçer; yeni adım ya da ekran eklenmez
**Durumlar**: boş: var, metnini görmedim; neyin olmadığını ve nereye dönüleceğini söylemeli · yükleniyor: var, görmedim; belge ile panelin yeri korunmalı · hata: var, metnini görmedim; ne olduğunu ve ne yapılacağını söylemeli, çıkışsız kalmamalı · bitti: ödendi durumu var, metnini görmedim; faturanın ödendiğini ve yapılacak iş kalıp kalmadığını söylemeli

ÇIKAR: yok
KORU: Solda belge, sağda özellik paneli (muhasebeci tutarı ve vadeyi belgeden ayrılmadan karşılaştırır); panelde yalnız tedarikçi, tutar, vade ve durum (karar için gereken olgular, fazlası taramayı yavaşlatır); tek dolgulu "Faturayı Öde" ve yanında gri "İtiraz Et" (birincil eylem tek, ikinci yol görünür ama yarışmıyor); eylemlerin panelin altındaki yeri (olgular okununca karar orada, testte beş kişi de bitirdi); boş, yükleniyor, hata ve ödendi durumları (ekran yalnız güzel veriyle ayakta durmuyor).
