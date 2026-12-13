# Kurallar: Madde → Ne İster → Nasıl Bakılır

**Son doğrulama: 2026-12-13** — Apple yönergeler sayfası "Last Updated:
October 16, 2026". O günkü değişiklikler: 2.5.19 yeni (gizli, kapalı,
belgelenmemiş özellik; eskiden 2.3.1'in içindeydi), 2.3.14 yeni (yaratıcı
varlıklar), 1.2 genişledi (yapay zeka ile üretilen rızasız mahrem görüntü
dahil), 3.1.1(a) müzik akışı maddesi dış satın alma bağlantısı maddesine
katıldı. Sayfa tarihi bundan yeniyse önce değişen maddeleri oku.

Kaynak: https://developer.apple.com/app-store/review/guidelines/ ·
değişiklik duyuruları: https://developer.apple.com/news/

Sütunlar: **T** = tarayıcı (`scripts/tara.mjs`) bakar mı · **Seviye** =
tarayıcının verdiği.

## 1. Güvenlik

| Madde | Ne ister | T | Nasıl bakılır |
|---|---|---|---|
| 1.2 | Kullanıcı içeriği / sosyal / yapay zeka içeriği olan uygulamada: sakıncalı içerik süzgeci, şikayet + zamanında yanıt, kullanıcı engelleme, yayımlanmış iletişim bilgisi | – | Sohbet, yorum, profil, paylaşım, üretken yapay zeka ekranlarını bul; dört öğenin her biri arayüzde var mı |
| 1.3 / 5.1.4 | Çocuk kategorisi: üçüncü taraf reklam ve analitik yok, dış bağlantı ebeveyn kapısının arkasında | – | Yalnız çocuk kategorisinde |

## 2. Performans

| Madde | Ne ister | T | Nasıl bakılır |
|---|---|---|---|
| 2.1 | Bitmiş, çökmeyen derleme; çalışan adresler; demo hesap; canlı sunucu; IAP'ler incelemede görünür ve çalışır | UYARI / ELLE | Yer tutucu metin, yerel / test adresi; inceleme notunda demo hesap |
| 2.3.1 | Yeni özellikler inceleme notunda özellikle anlatılır; yanıltıcı pazarlama yasak; (b) ağır / tekrarlı ihlal programdan çıkarma | – | Notu oku |
| 2.3.3 | Ekran görüntüleri uygulamayı kullanılırken gösterir (yalnız başlık, giriş, açılış ekranı değil) | – | Görüntülere bak |
| 2.3.7 | Ad en çok 30 karakter; ad, alt başlık, anahtar kelimede fiyat, başka marka, alakasız terim yok | UYARI (şablon ad) | App Store Connect alanları (alt başlık 30, anahtar kelime 100 karakter alan sınırıdır) |
| 2.3.10 | Başka mobil platformun / pazarın adı, simgesi, görseli yok | UYARI | Arayüzde "Google Play", "Android"; meta veride de |
| 2.3.14 | Yaratıcı varlıklar (simge, görsel) kurallara uygun — yeni madde | – | Güncel metni oku |
| 2.4.1 | iPhone uygulaması mümkünse iPad'de de düzgün çalışır | ELLE | iPad simülatöründe bir kez aç |
| 2.5.1 | Yalnız açık API'ler, amacına uygun | – | Özel API kullanan eklenti var mı |
| 2.5.2 | Uygulama kendi içinde bütündür; özellik ekleyen ya da değiştiren kod indirip çalıştırmaz | UYARI | `eval`, `new Function`, canlı güncelleme (Capgo, Appflow, CodePush) |
| 2.5.4 | Arka plan modları yalnız amacı için (ses, konum, VoIP, görev bitirme) | UYARI | `UIBackgroundModes` ↔ kod |
| 2.5.6 | Web gezen uygulama WebKit kullanır | – | Capacitor zaten WKWebView |
| 2.5.19 | Gizli, kapalı, belgelenmemiş özellik yok; incelemeden sonra özellik değiştirmek ("yem ve değiştir") yasak; gizlemek çıkarma nedeni | ELLE / UYARI | Uzaktan yapılandırma, özellik bayrağı, kodda `= false` bayrak |

## 3. İş

| Madde | Ne ister | T | Nasıl bakılır |
|---|---|---|---|
| 3.1.1 | Özellik / içerik kilidi yalnız IAP; lisans anahtarı, QR, kripto ile kilit açma yok. Satın alma varsa Geri Yükle | ENGEL / UYARI | Geri Yükle düğmesi; Stripe / Paddle / iyzico gibi dış ödeme |
| 3.1.1(a) | Dış satın alma bağlantısı: **ABD mağazasında** yetki gerekmez; diğer ülkelerde StoreKit External Purchase Link yetkisi | – | Bağlantı hangi ülkede görünüyor |
| 3.1.2 | Otomatik yenilenen abonelik: en az 7 gün, sürekli değer, kullanıcının bütün cihazlarında çalışır | – | Ürün tanımı |
| 3.1.2(c) | Abone olmadan önce ne alındığı, fiyatı açıkça; Ücretli Uygulamalar Sözleşmesi Ek 2 (süre, yenileme, iptal, Kullanım Koşulları ve Gizlilik bağlantısı) | ENGEL / ELLE | Ödeme ekranında Kullanım Koşulları + Gizlilik; fiyat en belirgin; deneme sonrası ücret aynı boyda |
| 3.1.3 | Diğer ödeme yolları yalnız tanımlı durumlarda (okuyucu uygulaması, çok platformlu hizmet, fiziksel ürün…); uygulama içinde başka ödemeye çağrı yok (ABD hariç) | UYARI | Fiziksel ürün / hizmet satışı serbest |

## 4. Tasarım

| Madde | Ne ister | T | Nasıl bakılır |
|---|---|---|---|
| 4.2 | En az işlev: paketlenmiş web sitesi, yalnız pazarlama, bağlantı derlemesi ya da şablon üretimi uygulama değil | ENGEL (`server.url`) / ELLE | Capacitor uzak adres yüklüyor mu; tarayıcı izi; çevrimdışı açılış; yerel özellik (titreşim, paylaşım, bildirim) |
| 4.3(a) | Aynı uygulamanın birden çok paket kimliğiyle gönderilmesi yok | UYARI (şablon kimlik) / ELLE | `spam-4-3.md` |
| 4.3(b) | Zaten çok olan bir şeyin farksız kopyası yok | ELLE | `spam-4-3.md` |
| 4.7 | Mini uygulama / mini oyun / sohbet botu / öykünücü: ikili dosyada olmayan HTML5-JS içerik sunabilir; sorumluluk geliştiricide; yerel API açmak Apple izni ister | – | Oyunun kendisi paket içinde kalır (4.2); dışarıdan mini oyun yükleniyorsa 4.7 alt maddelerini oku |
| 4.8 | Ana hesabı kuran üçüncü taraf girişi (Google, Facebook…) varsa eşdeğer bir seçenek: veriyi ad + e-postayla sınırlar, e-postayı gizlemeye izin verir, rızasız reklam için etkileşim toplamaz. İstisna: şirketin kendi girişi, eğitim / kurum / devlet kimliği, belirli bir hizmetin istemcisi | ENGEL | Apple ile Giriş en kısa yol |

## 5. Hukuk ve Gizlilik

| Madde | Ne ister | T | Nasıl bakılır |
|---|---|---|---|
| 5.1.1(i) | Gizlilik politikası hem App Store Connect'te hem uygulamada; toplanan veri, kullanım, paylaşım, saklama / silme, rızayı geri alma | UYARI | Ayarlar / hakkında ekranında bağlantı |
| 5.1.1(ii) | Veri toplamadan önce rıza; ücretli özellik veri erişimine bağlanamaz; rızayı geri almak kolay | – | Analitik ilk açılışta mı başlıyor |
| 5.1.1(iii) | Veri en aza indirilir; mümkünse sistem seçici (fotoğraf seçici, paylaşım sayfası) | – | Tüm arşiv izni yerine `PHPicker` / Capacitor `pickImages` |
| 5.1.1(iv) | İzin ayarlarına saygı; kullanıcı aldatılmaz, yönlendirilmez, gereksiz erişime zorlanmaz; reddederse alternatif | ENGEL (izin metni) / UYARI (ön ekran) | Her `NS…UsageDescription` somut mu; ön ekranda vazgeçiren düğme var mı |
| 5.1.1(v) | Önemli hesap özelliği yoksa girişsiz kullanım; hesap açılabiliyorsa **uygulama içinden silme** | ENGEL | Ayarlar → Hesap → Hesabı Sil, sunucuda gerçekten siler; Apple ile Giriş jetonu iptal edilir |
| 5.1.2 | Kişisel veri izinsiz kullanılmaz / paylaşılmaz; izleme için App Tracking Transparency | UYARI | Reklam / atıf SDK'sı ↔ ATT isteği; App Privacy formu |
| 5.6.1 | Puan istemek için yalnız sistem API'si; özel puan kutusu yok | ENGEL (ilk açılışta) / UYARI ("beğendin mi?") | `requestReview` nerede çağrılıyor |

## Teknik (Madde Numarası Olmayan Yükleme Engelleri)

| Konu | Ne ister | T |
|---|---|---|
| Gizlilik bildirimi (ITMS-91053) | `PrivacyInfo.xcprivacy`: gerekçe gerektiren API'ler (UserDefaults → CA92.1, dosya zamanı, açılış süresi, disk alanı), izleme, toplanan veri türleri. Üçüncü taraf SDK'lar kendi bildirimini taşır | ENGEL |
| İzin metni eksik | Metin yoksa uygulama izin anında çöker → 2.1 | ENGEL |
| Açılış ekranı | `UILaunchStoryboardName` ya da `UILaunchScreen` | ENGEL |
| ATS | `NSAllowsArbitraryLoads` gerekçe ister; yalnız alan adı istisnası | UYARI |
| İhracat uyumu | Yalnız HTTPS ise `ITSAppUsesNonExemptEncryption = false` | ELLE |
| Paket hijyeni | Web çıktısına `.env`, `.p8`, `.pem` girmez | ENGEL |
