KARAR: Ekran, en uzun bekleyen talebi tek karar kartı olarak en üste koyar; kalanlar altında bekleme süresine göre sıralı, butonsuz kısa bir listedir (Sıradaki Adım + Sade Liste Satırı). İş, yöneticinin iki dakikada erittiği bir kuyruk; "neyi önce yapacağını bilmiyor" sorununu sayı ya da renk değil, sıranın kendisi çözer ve karar için gereken dört bilgi karta sığdığından ayrı ayrıntı ekranı gerekmez. Vazgeçilen: 25 talebi yan yana karşılaştırmak ve listeden tek dokunuşla karar vermek; bedeli, sırası gelmemiş bir talebe karar vermek için önce satırına dokunmaktır.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama talebini karara bağlamak, en uzun bekleyenden başlayarak
**Kalıp**: Sıradaki Adım (en uzun bekleyen talep, içinde Onay Kartı düzeni: isteyen, tutar, neden, "26 saattir bekliyor") + Sade Liste Satırı (altında sıradaki birkaç talep; kalanı "Kalan 20 Talebi Göster" ile açılır)
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton; yanında çerçeveli "Reddet", ikisinin önünde 16 px ikon)
**Sıradaki Adım**: karar kaydedilince kart yerinde kısa bir sonuç gösterir ("Onaylandı"), sonra en uzun bekleyen sıradaki talep aynı yere gelir ve listeden düşer. "Reddet"e basınca kartın içinde zorunlu "Ret Nedeni" alanı açılır, karttaki butonlar "Vazgeç" ve neden yazılana kadar pasif duran "Talebi Reddet" olur; gönderilince aynı biçimde sıradaki talebe geçilir. Listedeki satıra dokunmak o talebi karta getirir, karttaki talep listedeki yerine döner.
**Durumlar**: boş: "Onay bekleyen talep yok. Yeni talep gelince burada görünür.", buton yok · yükleniyor: kart boyunda bir iskelet ve altında üç satır iskelet, butonlar talep gelmeden görünmez; karar gönderilirken basılan buton bekler, ikinci basış alınmaz · hata: liste gelmezse "Talepler yüklenemedi. Bağlantını kontrol et." + "Yeniden Yükle"; karar kaydedilemezse talep kartta kalır, butonların üstünde "Karar kaydedilemedi, talep hâlâ bekliyor." + "Yeniden Dene", yazılan ret nedeni silinmez; neden boşsa alanın altında "Reddetmek için neden yaz." · bitti: son karardan sonra kartın yerinde "Bugünlük bu kadar. Bekleyen talep kalmadı, yapman gereken bir şey yok." ve bu oturumda verilen kararların özeti ("18 onay, 7 ret")

ÇIKAR:
- Üstteki dört sayı kartı: telefonda ilk ekranı kaplıyor ama hangi talebin önce geleceğini söylemiyor. Yerine başlığın yanında soluk tek satır: "25 talep bekliyor".
- Satırlardaki dolgulu "Onayla" ve "Reddet": 50 buton aynı güçte konuşuyor, hiçbiri sıradaki iş gibi görünmüyor ve telefonda yanlış satıra basmak kolay. Karar yalnız kartta verilir.
- Tablo düzeni: sütunlar 390 px'e sığmaz. Yerine iki satırlık, en az 56 px yüksek kayıt: üstte isteyen ve tutar, altta soluk neden (tek satır, sondan kesilir) ve bekleme süresi.
- 25 kaydın hepsinin baştan açık durması: iki dakikada taranmaz ve kartı gölgeler. İlk birkaçı görünür, kalanı sayısıyla birlikte tek dokunuş geridedir.

KORU:
- Dört bilgi (isteyen, tutar, neden, bekleme süresi): kararın tamamı bunlara dayanıyor. Kartta neden kesilmeden okunur; bekleme süresi ayrıca sıralamayı belirler ve neden bu talebin önde olduğunu açıklar.
- Ret nedeninin zorunlu olması: iş kuralı. Yalnız yeri değişir, ayrı pencere yerine kartın içinde sorulur ki talep okunurken yazılsın.
- Bekleyen taleplerin tamamına erişim: yönetici sıraya mahkûm değildir, bildiği acil bir talebi listeden öne alabilir.
- Uygulamanın var olan marka rengi ve menüsü: sorun kimlikte değil öncelikte; renk yalnız birincil eylemde kullanılır.
