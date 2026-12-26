BULGULAR
  - [K1] Doksan amatör kulüple görüşmede en çok zaman alan iş, aidatı kimin ödemediğini bulmak ve tek tek mesaj atmak. Çoğu kulüp listeyi Excel'de tutuyor.
  - [K2] Yaygın bir takım uygulamasının yorumlarında tekrar eden şikayet aidat takibinin olmaması (yorum sayısı kaynakta yok).
  - [K2] Aynı yorumlara göre veliler uygulama içi sohbeti kullanmayıp WhatsApp grubunda kalıyor. `docs/DECLINED.md`deki koşulsuz sohbet reddi geçerli, seçeneklere almadım.
  - [K3] Aidat bağlantısında veli karttan ödüyor ve ödeme listeye kendiliğinden işleniyor.
  - [K3] Bunun için kurulum başvurusu gerekiyor ve işlem başına komisyon alınıyor. Oran ve başvuru süresi doğrulanamadı.
  - [docs/DECLINED.md, 2026-08-10] Online kart ödemesi "45 üyede değmez" diye reddedilmiş, koşul "üye sayısı 300'ü geçince" idi. Bugün 460 üye (dört şube) var: koşul gerçekleşti, fikir yeniden masada. Bu, komisyonun kendiliğinden değdiğini göstermez; oran öğrenilince bakılmalı.

ÖNERİ
  Yön A: Kulüp için "kim ödemedi" listesi, veliye de hesapsız ödeme bağlantısı
  · Veliye sunulan: WhatsApp'tan gelen bir aidat bağlantısı. Uygulama indirmez, üye olmaz, karttan öder ve kaydı listeye düşer. Elden ya da havaleyle ödeyen listede elle işaretlenir.
  · İlk sürümün kalbi: dört şubenin ödemeyenlerini tek ekranda görmek ve hatırlatmayı bağlantısıyla hazırlamak.
  · Neden: asıl iş ödemeyeni bulup mesaj atmak [K1]; bağlantı ödemenin elle işlenmesini azaltır [K3]; veli yeni bir yere taşınmaz [K2].
  · Ne zaman yanlış olur: komisyon kulübe ağır gelirse, başvuru kabul edilmezse ya da veliler karta geçmeyip elden ve havaleyle ödemeyi sürdürürse. O durumda Yön C yeter.

  Diğer yönler:
  - Yön B: Veli hesabı ve portalı (borç, ödeme geçmişi, duyuru). Veliye daha çok şey gösterir ama giriş ve destek yükü getirir, velinin kullanacağına dair kanıt yok.
  - Yön C: Yalnız kulüp içi aidat listesi, kart ödemesi yok. En hızlı kurulur, her ödeme elle işlenir.

TASARIM YÖNÜ
  - `notr-masa` (Önerilen) · iş, dört şubenin listesini süzüp ödemeyene mesaj atmak · hero: yok, liste üstünde dört hücreli özet şeridi · kabuk: sol menü ve arama · yasak: dev başlık, her satırda rozet, ikinci dolgulu buton rengi
  - `kurumsal-guven` · para kaydında güven ve izlenebilirlik öne çıkar · hero: `product-frame` · kabuk: sol menü, üst özet şeridi, breadcrumb · yasak: neon, oyuncul metin, süzülen kartlar
  - `sicak-butik` · velinin telefonda açtığı ödeme ekranı sıcak ve tanıdık olur · hero: `atmosphere` · kabuk: telefonda alt sekme, masaüstünde üst çubuk · yasak: soğuk gri panel, mikro tablo

SORULAR
  1. Kulüp bir ödeme sağlayıcısına başvurup işlem başına komisyonu göze alıyor mu? Seçenekler: [evet, başvuru hemen yapılsın ve liste onayı beklemeden kullanıma girsin (Önerilen, çünkü 300 eşiği aşıldı ve ana ihtiyaç başvuruya bağlı kalmaz) · şimdilik yalnız elle işaretleme]. Cevap neyi değiştirir: ödeme bağlantısının ilk sürüme girip girmeyeceğini.
  2. Ödemeleri kim görecek ve işleyecek? Seçenekler: [yalnız siz ya da tek yönetici (Önerilen, çünkü ilk sürüm küçük kalır) · her şubenin sorumlusu kendi şubesini]. Cevap neyi değiştirir: giriş, yetki ve şube bazlı görünüm kapsamını.

KAYNAKLAR
  K1 https://kulup-notlari.example/aidat-anketi · yayın: 2025-09-14 · erişim: 2026-12-25
  K2 https://takim-uygulamasi.example/yorumlar · yayın: tarihsiz · erişim: 2026-12-25
  K3 https://odeme-saglayici.example/kulupler · yayın: 2026-03-02 · erişim: 2026-12-25
