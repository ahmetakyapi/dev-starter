---
name: magaza-incelemesi
description: iOS uygulamasını (Capacitor, Swift, React Native, Expo) App Store'a göndermeden ÖNCE Apple'ın İnceleme Yönergelerine karşı salt okunur denetler, ret mesajı geldiğinde kurtarma yolunu ve Resolution Center cevabını hazırlar, 4.3 (spam / benzer uygulama) riskini ölçer. Ret getiren kalıpları bulur: eksik izin metni, Geri Yükle / Kullanım Koşulları olmayan ödeme ekranı, hesap silme yok, Apple ile Giriş yok, uzak adres yükleyen kabuk, gizli uzaktan bayrak, gizlilik bildirimi eksik. "App Store'a göndermeden kontrol et", "mağaza incelemesi", "reddedilir mi", "Apple reddetti", "rejected", "Guideline 4.3", "4.3 spam", "Resolution Center", "TestFlight'tan önce", "Submit for Review" dendiğinde kullan. Oyunu mobile çıkarma işinin kendisi game-dev'de; bu skill gönderim kapısıdır.
---

# Mağaza İncelemesi — Apple Reddetmeden Önce Yakala

Apple'ın reddi bir haftaya mal olur: ret, düzeltme, yeni derleme, yeniden
sıra. Retlerin çoğu koddan görülebilen birkaç kalıptır. Bu skill o
kalıpları göndermeden önce bulur, kanıtını (dosya:satır) gösterir, ne
yapılacağını söyler. **Karar Ahmet'in**: skill gönderimi engellemez, bulguyu
önüne koyar.

Üç mod var. İstekten hangisi olduğunu çıkar, emin değilsen sor:

| Mod | Ne zaman | Bölüm |
|---|---|---|
| 1. Denetim | "Göndermeden kontrol et", sürüm öncesi, TestFlight öncesi | § 2–3 |
| 2. Ret kurtarma | Apple'dan ret e-postası / Resolution Center mesajı geldi | § 4 + `reference/ret-kurtarma.md` |
| 3. 4.3 analizi | "4.3 spam" reddi, ya da kalabalık kategoride (oyun, burç, QR, sohbet botu) yeni uygulama | § 4 + `reference/spam-4-3.md` |

## 1. Değiştirilemez Kurallar

- **Salt okunur.** Denetim modunda tek bir dosya değiştirilmez. Düzeltme
  yalnız Ahmet "düzelt" deyince, bulgu bulgu yapılır. Sebep: bulguların bir
  kısmı yanlış alarmdır, sormadan düzeltmek çalışan kodu bozar.
- **Tek otorite Apple'ın güncel metni**:
  https://developer.apple.com/app-store/review/guidelines/ . `reference/`
  tarihli özettir; her koşuda § 2 adım 1'deki tarih kontrolü yapılır.
  Madde numarası rapora yazılmadan önce güncel metinde doğrulanır.
- **Bulgu ipucudur, hüküm değil.** Tarayıcı bilerek az bulur (yanlış
  suçlama, kaçırılan bir sezgiden pahalıdır). Her ENGEL dosyası açılıp
  okunur; yanlış alarm raporda ayrı başlıkta, gerekçesiyle durur.
- **Hile yok.** Kodu gizlemek, bayrakla incelemeden saklamak, uygulamayı
  başka hesaba taşımak, değişmemiş derlemeyi yeniden göndermek önerilmez:
  2.5.19, 2.3.1(b) ve 5.6 hesabın kapanmasına kadar gider.
- **App Store Connect'e yazmak yok.** İnceleme notu, cevap ve meta veri
  taslak olarak dosyaya yazılır; Ahmet kendisi yapıştırır.

## 2. Mod 1 — Denetim Akışı

1. **Güncellik.** Yönergeler sayfasındaki son güncelleme tarihini
   `reference/kurallar.md` başındaki "Son doğrulama" tarihiyle karşılaştır.
   Yeni değişiklik varsa ilgili maddeleri oku, rapora "Yönergeler X tarihinde
   değişti: …" satırını ekle, `reference/kurallar.md`yi güncellemeyi öner.
2. **Projeyi bul.** Kök (package.json / .xcodeproj), `ios/App/App/Info.plist`,
   `capacitor.config.ts`, varsa `PrivacyInfo.xcprivacy`, ödeme ekranı,
   giriş / hesap ekranları. Capacitor'da önce derleme güncel mi:
   `npm run build:mobile` (ya da `npx cap sync ios`) koşmadıysa
   `ios/App/App/public` eski olabilir; Ahmet'e sor, kendin derleme.
3. **Tarayıcıyı koş:**
   ```bash
   node ~/dev-starter/machine/skills/magaza-incelemesi/scripts/tara.mjs <proje> [--json]
   ```
   Bağımlılık yok, ağa çıkmaz, birkaç saniye. ENGEL varsa çıkış kodu 1.
4. **Her ENGEL ve UYARI'yı doğrula.** Gösterilen satırı aç; gerçekten
   kullanıcıya ulaşan kod mu (ölü kod, test, yalnız web dalı `.web.tsx`
   değil mi)? Çözüm metnini projeye uyarla: hangi dosyaya, hangi satır.
5. **Elle bakılacaklar** (§ 3) — tarayıcının göremediği her şey. Gerekirse
   çalışan siteyi / simülatörü aç, ekran görüntüsüne bak.
6. **İnceleme notu taslağı**: `assets/inceleme-notu.md` şablonunu doldur.
   Koddan doğrulanamayan cümleyi sil (ör. "tekrar dene düğmesi var" yazmadan
   önce düğmeyi bul).
7. **Raporu yaz**: `docs/magaza/inceleme-<YYYY-MM-DD>.md` (biçim § 5),
   sohbete yol + üç satır özet.

## 3. Elle Bakılacaklar (Tarayıcı Göremez)

Her birinin kuralı ve ayrıntısı `reference/kurallar.md`de.

- **Ödeme ekranı (3.1.2):** faturalanacak tutar en belirgin fiyat; deneme
  süresi ve sonrasındaki ücret aynı boyda; süre, otomatik yenileme, iptal
  yolu yazıyor; Geri Yükle, Kullanım Koşulları, Gizlilik ve kapatma düğmesi
  satın almadan önce görünüyor; ürünler yüklenemezse hata + Tekrar Dene var.
  IAP ürünleri App Store Connect'te "Ready to Submit", Ücretli Uygulamalar
  sözleşmesi imzalı.
- **Kullanıcı içeriği (1.2):** sohbet, yorum, paylaşım varsa şikayet et,
  engelle, içerik süzgeci ve yayımlanmış iletişim adresi.
- **En az işlev (4.2):** uygulama web sitesini saran bir kabuk gibi mi
  duruyor? Tarayıcı izi (adres çubuğu, çerez bandı, "siteye git") var mı?
  Çevrimdışı açılıyor mu? (Oyunlarda `game-dev/reference/mobil-magaza.md`
  → Yerel His.)
- **Ekran görüntüleri ve meta veri (2.3):** gerçek uygulama ekranı mı;
  ad ≤ 30 karakter (2.3.7); alt başlık 30 ve anahtar kelime 100 karakter App Store Connect alan sınırı; "ücretsiz",
  "#1", fiyat, başka marka, Android / Google Play yok; ad cihazdaki adla
  uyumlu.
- **Gizlilik etiketleri (5.1.2):** App Privacy formu, kullanılan her SDK'nın
  topladığı veriyle uyuşuyor.
- **iPad:** uygulama iPad'de de açılıyorsa (varsayılan) bir kez iPad
  simülatöründe açılıp bakılır (2.1 / 2.4.1).
- **İnceleme hesabı:** giriş isteyen her şey için çalışan demo hesap.
- **4.3:** Mod 3 çalışma kağıdının ilk üç sorusu her denetimde yanıtlanır.

## 4. Mod 2 ve Mod 3

**Ret kurtarma** (`reference/ret-kurtarma.md`): Apple'ın mesajı kelimesi
kelimesine alınır (madde, cümle, cihaz, derleme). Dört yoldan biri seçilir:
**Düzelt** (Apple haklı) · **Açıkla** (özellik var, incelemeci bulamamış) ·
**İtiraz** (uyduk, açıklama işe yaramadı) · **Yorum sor** (madde belirsiz).
Kısa, kibar, İngilizce bir Resolution Center cevabı ve inceleme notunun
başına "For Guideline X we changed…" satırı taslaklanır. Vaka projenin
`docs/magaza/ret-gunlugu.md` dosyasına işlenir; yeni bir kural çıktıysa
`reference/kurallar.md`ye ve bu dosyanın "Kaçınılacak Hatalar" bölümüne öneri
olarak getirilir.

**4.3 analizi** (`reference/spam-4-3.md`): 4.3(a) aynı hesapta kopya /
şablon uygulamalar; 4.3(b) kalabalık kategoride yeterince farklı olmayan
uygulama. Çalışma kağıdı: hedef kitle ve iş, rakiplerde olmayan 3–5 akış,
ilk açılış ve ilk üç ekran görüntüsü bu farkı gösteriyor mu, simge özgün
mü, Ahmet'in diğer uygulamalarıyla ortak kod / görsel oranı.

## 5. Rapor Biçimi

```markdown
# Mağaza İncelemesi — <Uygulama> <sürüm> (<YYYY-MM-DD>)

Yönergeler: <son güncelleme tarihi> · Tarayıcı: ENGEL n · UYARI n · ELLE n
Sonuç: GÖNDERİLEBİLİR | ÖNCE n ENGEL KAPANMALI

## Engeller
| # | Madde | Bulgu | Yer | Ne yapılacak |

## Uyarılar
(aynı tablo)

## Elle Bakılacaklar
- [ ] madde — ne kontrol edilecek, nerede

## Yanlış Alarmlar
- tarayıcı bulgusu — neden geçerli değil

## İnceleme Notu Taslağı
(assets/inceleme-notu.md doldurulmuş hâli)
```

## 6. Bitti Demeden

- [ ] Tarayıcı koştu, çıktısı rapora girdi
- [ ] Her ENGEL dosyası açılıp okundu; yanlış alarmlar ayrıldı
- [ ] Madde numaraları güncel yönergelerde doğrulandı (tarih raporda)
- [ ] § 3 listesinin her satırı ya bakıldı ya "bakılamadı, neden" yazıldı
- [ ] İnceleme notundaki her iddia koddan doğrulandı
- [ ] Hiçbir dosya değişmedi (`git status` temiz) — Ahmet "düzelt" demediyse

## Kaçınılacak Hatalar

- 2026-12-13: tarayıcı kendi desen listesini bulgu sandı; kendi klasörü
  taramanın dışında. Yeni desen eklerken `scripts/tara.test.mjs`e örnek ekle.
