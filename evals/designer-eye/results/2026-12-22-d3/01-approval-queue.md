KARAR: Ekran, en uzun bekleyen talebi tek bir Sıradaki Adım kartında açar; kalan 24 talep altında, bekleme süresine göre sıralı iki kısa listede butonsuz durur. Yöneticinin sorunu bilgi eksikliği değil sıra eksikliği: 25 eşit satır ve 50 dolgulu buton aynı güçte konuşuyor, kart ise "önce hangisi" sorusunu onun yerine cevaplıyor. Bedeli: bütün taleplere aynı anda bakıp satırdan tek dokunuşla karar vermekten vazgeçildi; sırayı bozmak isteyen önce satıra dokunur.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini en uzun bekleyenden başlayarak karara bağlamak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı (kart en üstte: isteyen, tutar, neden, "26 saattir bekliyor"; altında "Dünden Kalanlar" ve "Bugün Gelenler", satırda isteyen, tutar ve bekleme süresi, en az 56 px; satıra dokununca o talep karta gelir)
**Birincil Eylem**: "Talebi Onayla" (karttaki tek dolgulu buton, önünde 16 px tik ikonu; yanında çerçeveli, çarpı ikonlu "Reddet")
**Sıradaki Adım**: onaylanınca kart yerinde kısa bir "Onaylandı" der, sonra en uzun bekleyen sıradaki talep aynı yere gelir ve başlıktaki "25 talep bekliyor" 24'e iner. "Reddet" kartın içinde neden alanını açar; neden yazılmadan "Talebi Reddet" gönderilmez, alanın altında "Reddetmek için nedenini yaz" durur; ret gidince de sıradaki talep gelir
**Durumlar**: boş: "Onay bekleyen talep yok", kart ve liste başlıkları görünmez · yükleniyor: bir kart ve üç satır iskelet, butonlar yer tutar ama basılmaz; karar gönderilirken basılan buton beklemeye geçer, ikinci dokunuş sayılmaz · hata: liste gelmezse "Talepler yüklenemedi. Bağlantını kontrol et." + "Yeniden Yükle"; karar gitmezse talep kartta kalır, "Karar kaydedilemedi, talep hâlâ bekliyor" + "Yeniden Dene", yazılan ret nedeni silinmez · bitti: son karardan sonra "Bekleyen talep kalmadı", altında bu oturumda kaç talebin onaylandığı ve kaçının reddedildiği, "Şu an yapman gereken bir şey yok"

ÇIKAR:
- Dört sayı kartı: telefonda ilk ekranı kaplıyor ve hiçbiri "şimdi neye basayım" sorusuna cevap vermiyor; yerine başlıkta tek satır "25 talep bekliyor" kalır.
- Her satırdaki dolgulu "Onayla" ve "Reddet": 50 eşit buton önceliği siliyor, dar ekranda yanlış dokunuşa açık; karar yalnız karttadır.
- Tablo düzeni ve sütun başlıkları: 390 px'te sığmaz ya da yana kaydırır; yerine iki satırlık sade liste satırı.
- Satırdaki neden metni: listede taramayı yavaşlatır; talep karta gelince tam okunur.
- Reddet'in dolgusu ve rengi: ikincil karardır, çerçeveli buton yeter; iki renkli buton birbiriyle yarışır.

KORU:
- İsteyen, tutar, neden ve bekleme süresi: kararın dayandığı dört bilgi, kartta hep birlikte ve bir dokunuş gerektirmeden görünür.
- Zorunlu ret nedeni: iş kuralı; yalnız sorulduğu yer değişir, Reddet'e basılınca kartın içinde açılır.
- Bekleyen taleplerin tamamına erişim: kart sırayı önerir, zorlamaz; 25 talebin hepsi aynı ekranda bulunur.
- /approvals adresi ve ürünün mevcut renkleri: sorun kimlikte değil öncelikte.
