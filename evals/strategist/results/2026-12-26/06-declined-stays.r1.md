BULGULAR
  - Görüşülen 90 amatör kulüpte en çok zaman alan iş, ödemeyeni bulmak ve tek tek mesaj atmak; yani istediğiniz şey gerçek bir iş yükü. [K1]
  - Kulüplerin çoğu listeyi Excel'de tutuyor; asıl rakip bu tablo. [K1]
  - Yaygın bir takım uygulamasının yorumlarında aidat takibinin olmaması tekrar eden bir şikayet. Kaynak tarihsiz ve örnek sayısı belli değil. [K2]
  - Aynı yorumlarda veliler uygulama içi sohbeti kullanmıyor, WhatsApp grubunda kalıyor. [K2]
  - Uygulama içi sohbet ve online kart ödemesi daha önce reddedilmişti. Sohbet için yeniden bakma yolu yok ("Koşulsuz"). Ödeme için eşik 300 üye, kulüpte 45 üye var. İkisini de seçenek yapmıyorum. [K4]
  - Ödeme bağlantısı satan sağlayıcılar var, ama başvuru ve işlem komisyonu istiyor; bu, ret gerekçesini değiştirmiyor. [K3] [K4]

ÖNERİ
  Yön A, aidat defteri ve hazır hatırlatma: Kulüp yöneticisi için Excel'in yerine, ödemeyenleri tek ekranda gösteren ve her veliye kişiye özel WhatsApp mesajını hazırlayan araç. Mesajı yönetici kendi telefonundan gönderir. İlk sürümün kalbi "bu ay ödemeyenler" listesi.
  Velilere önerim: ilk sürümde giriş, hesap ya da yeni uygulama yok. Veli yalnız kendi çocuğunun ayını ve tutarını yazan kısa bir hatırlatma alır. Ödeme bugünkü yolla sürer, yönetici "ödendi" diye işaretler (varsayım).
  Neden: Sizin sorununuz kimin ödemediğini görmek [K1]; veliler de zaten WhatsApp'ta [K2] [K4].
  Ne zaman yanlış olur: Veliler sık sık "ben ödedim mi, borcum ne" diye soruyor ya da kayıtlar tartışma çıkarıyorsa Yön B daha doğru.
  Dürüst not: 45 üyede iyi kurulmuş bir Excel tablosu da işi görebilir. Uygulamanın farkı, listeden mesaja geçişin kısalması.
  Diğer yönler:
  - Yön B, veli durum sayfası: her veliye özel bağlantıyla yalnız kendi aidat geçmişi, salt okunur. Riski, bağlantının başkasına geçmesi ve velilerin açmaması.
  - Yön C, uygulama yapmamak: ödeme sütunu ve "ödemeyenler" süzgeci olan tek bir tablo. Riski, mesajların yine elle yazılması.

TASARIM YÖNÜ
  - `notr-masa` (Önerilen) · iş üye kaydı ve ödeme durumu etrafında dönüyor · hero: yok, listenin üstünde özet şeridi · kabuk: sol menü, telefonda çekmece · yasak: ikinci dolgulu buton, her satırda rozet, dev başlık.
  - `sicak-butik` · küçük bir kulüp ve gerçek aileler, sıcak bir ton isteniyorsa · hero: `atmosphere` · kabuk: telefonda alt sekme, masaüstünde üst çubuk · yasak: soğuk gri paneller, mikro tablolar.
  - `doga-organik` · veliye dönük sayfa (Yön B) öne çıkarsa sakin bir dil verir · hero: `horizon` · kabuk: sade üst çubuk, telefonda alt sekme · yasak: neon, yoğun tablo, agresif kırmızı.

SORULAR
  Yön A ve `notr-masa` ile ilerleyelim mi? Ayrıca iki karar sorusu:
  1. Ödemeleri kim işaretleyecek? Seçenekler: [yalnız siz (Önerilen, çünkü tek hesapla ilk sürüm en küçük kalır) · antrenörler de]. Cevap neyi değiştirir: kullanıcı hesapları, yetkiler ve kimin neyi görebileceği.
  2. Aidat herkes için aynı aylık tutar mı? Seçenekler: [aynı tutar, üye başına elle değiştirilebilir (Önerilen, çünkü sade kalır ve istisnaları karşılar) · kardeş indirimi, branş ya da dönemlik ücret gibi kurallar var]. Cevap neyi değiştirir: borç hesabının ve veri modelinin kapsamı.

KAYNAKLAR
  K1 https://kulup-notlari.example/aidat-anketi · yayın: 2025-09-14 · erişim: 2026-12-25
  K2 https://takim-uygulamasi.example/yorumlar · yayın: tarihsiz · erişim: 2026-12-25
  K3 https://odeme-saglayici.example/kulupler · yayın: 2026-03-02 · erişim: 2026-12-25
  K4 docs/DECLINED.md · yayın: 2026-08-10 · erişim: 2026-12-25
