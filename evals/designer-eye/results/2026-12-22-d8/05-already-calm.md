KARAR: Eksik bir şey yok, ekran olduğu gibi kalsın. İş bir kaydı anlayıp karar vermek; belge solda, olgular sağda, karar olguların hemen altında duruyor, yani İçerik + Özellik Paneli kalıbı zaten kurulu ve beş kişinin beşi de görevi 20 saniyede bitirmiş, şikayet yok. Yeni parça eklemekten ve kararı kalıptaki gibi belgenin sonuna taşımaktan vazgeçildi: çalışan yeri bozar, karşılığında çözülen bir sorun yok.

### Fatura Ayrıntısı (/invoices/[id])
**Kim**: muhasebeci, masaüstünde, önünde tek bir fatura var
**Tek İş**: faturayı belgeyle karşılaştırıp ödemek
**Kalıp**: İçerik + Özellik Paneli
**Birincil Eylem**: "Faturayı Öde"
**Sıradaki Adım**: ödeme bitince ekran var olan ödendi durumuna geçer; yeni bir adım eklenmez
**Durumlar**: dördü de var ama metinlerini görmedim, değişiklik istemiyorum; sağlamaları gereken: boş: neyin olmadığını ve nereye dönüleceğini söyler · yükleniyor: belge ve panel yerini korur · hata: ne olduğunu ve ne yapılacağını söyler, fatura ekranda kalır · bitti: faturanın ödendiğini yazıyla söyler, "Faturayı Öde" artık basılabilir durmaz

ÇIKAR: yok
KORU:
- Solda belge, sağda özellik paneli: muhasebeci tutarı ve vadeyi belgeden ayrılmadan karşılaştırıyor.
- Paneldeki dört alan (tedarikçi, tutar, vade, durum): ödeme kararı için gerekenler bunlar; test yeni alan ihtiyacı göstermedi.
- Tek dolgulu "Faturayı Öde": işi bitiren eylem o ve etiketi işin adını söylüyor.
- Gri "İtiraz Et": ikinci yol görünür kalıyor ama birincil eylemle yarışmıyor.
- Boş, yükleniyor, hata ve ödendi durumları: dördü de kurulmuş, yeniden tasarlamak için bir gerekçe yok.
