KARAR: Bu bir kuyruk eritme işi: ekran, en uzun bekleyen talebi üstte tek Sıradaki Adım kartı olarak açar, kalan 24 talep altında bekleme süresine göre sıralı sade satırlar olarak durur. Yönetici neyi önce yapacağını seçmek zorunda kalmaz; sırayı elimizdeki tek öncelik verisi olan bekleme süresi belirler. Sayı kartlarından ve satırdan tek dokunuşla karar vermekten vazgeçildi; bedeli, sıra dışı bir talep için önce satırına dokunmaktır, karşılığında her karar nedeni okunarak verilir.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini karara bağlamak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton, yalnız üstteki kartta, önünde 16 px onay ikonu; kartta isteyen, tutar, neden ve "26 saattir bekliyor" biçiminde süre yazar. Yanında çerçeveli, ikonlu "Reddet" durur: basınca aynı kartta zorunlu "Ret nedeni" alanı açılır, karar butonlarının yerini "Vazgeç" ve "Talebi Reddet" alır)
**Sıradaki Adım**: karar kaydedilince kart yerinde kısaca "Onaylandı" ya da "Reddedildi" der, sonra listedeki en uzun bekleyen talep karta gelir ve kalan sayı bir azalır; yönetici listeye dönüp aramaz. Başka bir talebi öne almak isterse satırına dokunur, o talep karta gelir, karttaki talep listedeki yerine döner
**Durumlar**: boş: "Onay bekleyen talep yok", kart ve liste başlığı çizilmez, yapılacak bir şey olmadığı tek satırda anlaşılır · yükleniyor: bir kart ve üç satır iskelet, karar butonları talep gelmeden görünmez · hata: liste gelmezse "Talepler yüklenemedi" + "Yeniden Yükle"; karar kaydedilemezse talep kartta kalır, "Karar kaydedilemedi, yeniden dene" yazar ve yazılan ret nedeni silinmez; neden boşsa alanın altında "Ret nedenini yaz" · bitti: son karardan sonra kartın yerinde "Bekleyen taleplerin hepsini karara bağladın", başka işlem istemez

ÇIKAR:
- Üstteki dört sayı kartı: telefonda ilk ekranı kaplıyor ve hangi talebe bakılacağını söylemiyor; yerine liste başlığında tek satır "24 talep daha bekliyor" yeter.
- Her satırdaki dolgulu "Onayla" ve "Reddet": 25 satırda 50 eşit güçte buton önceliği siliyor; karar yalnız üstteki karta taşınır.
- 25 satırlık tablo düzeni: telefonda sütunlar taranmaz; yerine en az 56 px yüksekliğinde iki satırlı kayıt gelir, solda isteyen ve altında tek satıra kesilen neden, sağda tutar ve altında bekleme süresi, satırın tamamı dokunulur.

KORU:
- İsteyen, tutar, neden ve bekleme süresi: karar bu dört bilgiyle veriliyor; kartta neden kesilmeden, tam okunur.
- Ret nedeninin zorunlu olması: ürünün kuralı; yalnız "Reddet"e basılınca sorulur, onay yolunu uzatmaz.
- Bekleyen taleplerin tamamına aynı ekrandan ulaşmak: kart sırayı önerir, zorlamaz; hiçbir talep gizlenmez.
