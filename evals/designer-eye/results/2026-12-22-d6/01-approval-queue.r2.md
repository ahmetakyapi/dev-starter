KARAR: Ekran, en uzun bekleyen talebi tek başına en üste koyan Sıradaki Adım kartıyla açılır; kalanlar altında bekleme süresine göre dizilen, butonsuz kısa bir listedir. Çünkü bu, sırasını bekleme süresinin belirlediği bir kuyruk ve yöneticinin telefonda iki dakikası var: neyi önce yapacağını ekran söylemeli, karar için gereken dört bilgi de karta sığdığı için ayrı bir ayrıntı ekranı gerekmiyor. Bedeli: 25 talebi tek bakışta tabloda karşılaştırmaktan ve satırdan tek dokunuşla onaylamaktan vazgeçildi.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini en eskisinden başlayarak sonuçlandırmak
**Kalıp**: Sıradaki Adım + Sade Liste Satırı (kartta isteyen, tutar, neden ve "26 saattir bekliyor" gibi bekleme süresi; altında ilk beş talep, kalanı "Kalan Talepleri Göster" ile aynı yerde açılır; satır iki satırlık, en az 56 px, dokununca o talep karta gelir)
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton, önünde 16 px tik ikonu; yanında çerçeveli, çarpı ikonlu "Reddet". Tutar ve isim butonda değil, kartın metninde durur)
**Sıradaki Adım**: onaylanınca kart yerinde kısa bir "Onaylandı" yazar, sonra en uzun bekleyen sıradaki talep aynı yere gelir ve listeden düşer. "Reddet"e basınca kartın içinde "Ret nedeni" alanı açılır, buton çifti "Vazgeç" ve dolgulu "Talebi Reddet" olur; neden gönderilince kart "Reddedildi" yazar ve aynı biçimde sıradakine geçer
**Durumlar**: boş: "Onay bekleyen talep yok. Şu an yapman gereken bir şey yok."; kart ve liste görünmez · yükleniyor: kart iskeleti ve altında üç satır iskelet, talep gelmeden buton görünmez; karar gönderilirken basılan buton bekleme gösterir, ikinci basış alınmaz · hata: liste gelmezse "Talepler yüklenemedi." ve "Yeniden Yükle"; karar gitmezse talep kartta kalır, "Karar gönderilemedi. Yeniden dene." yazar, yazılan ret nedeni silinmez; neden boşsa alanın altında "Ret nedenini yaz." · bitti: son talep de sonuçlanınca kartın yerinde "Bekleyen bütün talepleri sonuçlandırdın. Şu an yapman gereken bir şey yok."

ÇIKAR:
- Üstteki dört sayı kartı: telefonda ilk ekranı kaplıyor ve hangi talebe basılacağını söylemiyor; yerini sıradaki talep alır.
- Her satırdaki dolgulu "Onayla" ve "Reddet": 25 satırda 50 eşit güçte buton "önce hangisi?" sorusunu cevapsız bırakıyor; karar yalnız karttaki talep için verilir.
- 25 satırlık tablo düzeni: telefonda sütunlar taranmaz; iki satırlık sade listeye iner, ilk beşten sonrası geri çekilir ama kaybolmaz.

KORU:
- Ret nedeninin zorunlu olması: ürünün kuralı; yalnız "Reddet"e basılınca istenir, onaylayanın önüne çıkmaz.
- İsteyen, tutar, neden ve bekleme süresi: kararın dayandığı dört bilgi; dördü de kartta kesilmeden okunur, uzun neden alt satıra iner.
- Bütün bekleyen taleplere erişim: sıra zorunlu değildir, yönetici listeden başka bir talebi öne alabilir.
