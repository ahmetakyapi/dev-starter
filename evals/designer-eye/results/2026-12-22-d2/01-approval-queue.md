KARAR: Ekran tablo olmaktan çıkar, eritilen bir kuyruk olur: en üstte en uzun bekleyen talep tek büyük kartta karara hazır durur, altında kalanlar bekleme süresine göre iki kısa listede sakince sıralanır. Yönetici neyi önce yapacağını bilmiyor, çünkü 25 satır ve 50 buton aynı güçte konuşuyor; sırayı artık ekran belirler. Bedeli: 25 talebi yan yana karşılaştırmaktan ve satırdan tek dokunuşla onaydan vazgeçildi; başka bir talebi öne almak isteyen satırına dokunur, talep karta gelir.

### Onaylar (/approvals)
**Kim**: harcama onaylayan yönetici, sabah, telefonda, iki dakikası var
**Tek İş**: bekleyen harcama taleplerini en eskisinden başlayarak karara bağlamak
**Kalıp**: Sıradaki Adım (en uzun bekleyen talep, içinde onay kartı düzeni: isteyen, tutar, neden, "26 saattir bekliyor") + altında Sade Liste Satırı ile iki kısa liste: "Bir Günü Geçenler" ve "Bugün Gelenler", her birinde ilk üç satır ve "Tümünü Gör"
**Birincil Eylem**: "Talebi Onayla" (ekrandaki tek dolgulu buton, önünde 16 px tik; yanında çerçeveli, 16 px çarpı ikonlu "Reddet")
**Sıradaki Adım**: karardan sonra kart yerinde kısa bir onay satırına döner ("Ayşe Demir, ₺4.200 onaylandı"), ardından sıradaki en uzun bekleyen talep aynı yere gelir ve "25 talebin 1'i tamam" güncellenir. "Reddet" kartın içinde neden alanını açar; neden yazılınca "Nedeniyle Reddet" o anki tek dolgulu buton olur, "Vazgeç" karara geri döndürür. "Sonra Bak" talebi listede bırakıp sıradakini getirir
**Durumlar**: boş: "Bekleyen talep yok. Yeni talep gelince burada görünür." · yükleniyor: kart biçiminde bir iskelet + altında üç satır iskelet, butonlar veri gelmeden görünmez · hata: liste gelmezse "Talepler yüklenemedi. Bağlantını kontrol et." + "Yeniden Dene"; karar kaydedilemezse kart yerinde kalır, nedeni yazar, girilen ret nedeni silinmez, "Yeniden Dene" çıkar; neden boşsa alanın altında "İsteyenin ne düzelteceğini bilmesi için nedenini yaz"; talep başkasınca karara bağlandıysa bunu söyler ve sıradakine geçer · bitti: "Bugünlük bu kadar" + kaç talep onaylandı, kaçı reddedildi, toplam onaylanan tutar; yapılacak başka iş olmadığını söyler

ÇIKAR:
- Dört sayı kartı: telefonda ilk ekranı kaplıyor ve hangi talebe bakılacağını söylemiyor. İşe yarayan tek sayı, kalan iş, kartın üstünde tek satır metne iner.
- Satırlardaki dolgulu "Onayla" ve "Reddet" butonları: 50 eşit buton önceliği siler, dar ekranda yanlış dokunuşa açıktır; zorunlu ret nedeni de satıra sığmaz. Karar yalnız kartta verilir.
- 25 satırlık tablo düzeni: telefonda sütunlar sığmaz. Yerine tamamı dokunulan, 56 px, iki satırlı kayıt gelir: solda isteyen ve neden, sağda tutar ve bekleme süresi.
- "Emin misiniz?" penceresi eklenmez: tutar ve neden zaten kartta, butonun hemen üstünde okunur; ikinci soru iki dakikadan yer.

KORU:
- İsteyen, tutar, neden ve bekleme süresi: karar bu dört bilgiyle veriliyor; kartta hepsi açık, neden kesilmeden durur.
- Ret nedeninin zorunluluğu: iş kuralıdır, isteyen ne düzelteceğini oradan öğrenir. Yalnız reddederken sorulur, onayı yavaşlatmaz.
- 25 talebin tamamına erişim: kısa listeler hiçbir talebi gizlemez; "Tümünü Gör" listeyi yerinde açar ve kalan sayıyı yazar.
- /approvals adresi ve ürünün mevcut marka rengi: sorun kimlikte değil öncelikte; renk birincil butonda kalır.
