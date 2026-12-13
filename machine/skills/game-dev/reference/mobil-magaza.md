# Mobil: App Store ve Google Play

Yol: oyun web'de yaşar (Vercel), aynı kod Capacitor ile yerel kabuğa girer.
Oyun dosyaları ikili dosyanın İÇİNDE gelir; uygulama uzak bir adresi
yüklemez (Apple 4.2 için şart; 4.7 yalnız dışarıdan yüklenen mini oyunları kapsar). Sunucu işi (skor, hesap, günlük
içerik) canlı Vercel adresindeki API'ye `fetch` ile gider.

Araştırma tarihi 2026-12-11. Kaynaklar en altta; mağaza kuralları değişir,
her yayından önce güncel metne bak.

## Capacitor 8 (Aralık 2025) Gereksinimleri

| Konu | Değer |
|---|---|
| Node | 22+ (ekosistem `.nvmrc` 24) |
| iOS | Xcode 26+, dağıtım hedefi iOS 15; yeni projede paket yöneticisi SPM (CocoaPods trunk 2 Aralık 2026'dan beri salt okunur) |
| Android | Android Studio Otter 2025.2.1+, minSdk 24, compile/target SDK 36, AGP 8.13, Gradle 8.14.3 |
| Kenardan kenara | `adjustMarginsForEdgeToEdge` kalktı; System Bars eklentisi + CSS `env(safe-area-inset-*)` |
| Manifest | `AndroidManifest.xml` → `configChanges`a `density` ekle (boyut değişiminde WebView yeniden yüklenmesin) |

Capacitor 9 duyuruldu (Cordova katmanı isteğe bağlı, iOS tamamen Swift).
Yeni oyunda `npm view @capacitor/core version` ile güncel ana sürümü al,
yükseltme notunu (`capacitorjs.com/docs/updating/<sürüm>`) oku.

## Next 16 + Capacitor: Statik Derleme

İskelet `assets/scaffold/` (kopyalama sırası `assets/scaffold/README.md`).

```ts
// next.config.ts (özet)
const mobile = process.env.CAPACITOR_BUILD === '1'
mobile
  ? { output: 'export', images: { unoptimized: true }, trailingSlash: true, pageExtensions: ['tsx', 'ts'] }
  : { pageExtensions: ['tsx', 'ts', 'web.tsx', 'web.ts'], /* başlıklar, güvenlik */ }
```

- **Yalnız web'de olan dosyalar `.web.ts(x)` uzantılı**: `app/api/**/route.web.ts`,
  `proxy.web.ts`, oturum isteyen sunucu sayfası `page.web.tsx`. Web derlemesi
  onları görür, mobil derleme hiç görmez. Doğrulandı (Next 16.5.1,
  2026-12-11): uzantısız bırakılırsa dışa aktarım uyarıyla API'yi ve proxy'yi
  düşürür ama modüllerini yine derler; veritabanı ve ortam doğrulaması
  mobil derlemede çalışıp kırılabilir. Uzantı bunu baştan keser.
- Oyun ekranı istemci bileşeni; `cookies()`, `headers()`, Server Action, ISR
  yok. Dinamik rota `generateStaticParams` ya da sorgu parametresi
  (`/oyna?bolum=3`).
- API adresi: `apiUrl('/api/scores')` → mobilde `NEXT_PUBLIC_API_BASE`
  (canlı Vercel adresi), web'de göreli. Vercel tarafında bu uçlar Capacitor
  kökenine CORS açar: iOS `capacitor://localhost`, Android `https://localhost`.
  Aynı köken (CSRF) denetimi bu iki kökeni izin listesine alır.
- Oturum: mobilde çerez yerine kısa ömürlü jeton (`Authorization: Bearer`),
  `@capacitor/preferences`ta saklanır; ya da misafir kimliği.
- Gezinme `router.push`; `window.location` ile tam yeniden yükleme yok.
- Derin bağlantı: `App.addListener('appUrlOpen', …)` + açılışta `App.getLaunchUrl()`.
- Yerel eklentiler yalnız `useEffect` içinde ya da dinamik `import()` ile
  (sunucu çiziminde `window` yok). Tek sarmalayıcı: `assets/scaffold/lib/platform.ts`.

```bash
npm run build:mobile        # CAPACITOR_BUILD=1 next build && cap sync
npx cap open ios            # Xcode: imza, sürüm, arşiv
npx cap open android        # Android Studio: imzalı AAB
```

## Yerel His (Apple 4.2 "en az işlev" reddi yememek için)

Apple yalnızca web sitesini saran uygulamayı reddeder. Oyun zaten etkileşimli
olduğu için şanslıyız, yine de:

- Tarayıcı izi yok: adres çubuğu, "siteye git" bağlantısı, çerez bandı,
  web'e özgü giriş akışı uygulamada görünmez (`isNative()` ile gizle).
- Açılış ekranı (`@capacitor/splash-screen`), durum çubuğu
  (`@capacitor/status-bar`), dokunma (`@capacitor/haptics`), yön kilidi,
  ekran açık kalsın (oyun sırasında).
- Çevrimdışı açılır: oyun ikili dosyada; ağ yoksa skor kuyruğa girer,
  "çevrimdışı" ekranı nazik.
- Paylaşım sayfası (`@capacitor/share`) ve isteğe bağlı bildirim.
- Geri tuşu (Android) ekran yığınında geri gider, oyunda duraklatır.

## Mağaza Kuralları Kontrol Listesi

Göndermeden önce madde madde denetim, tarayıcı ve inceleme notu şablonu:
`magaza-incelemesi` skill'i (`~/dev-starter/machine/skills/magaza-incelemesi/SKILL.md`).
Aşağıdaki tablo oyuna özgü özettir.

| Kural | Ne ister | Bizde |
|---|---|---|
| Apple 4.7 (mini oyun, HTML5) | 16 Ekim 2026 metni: ikili dosyada olmayan HTML5 mini oyun / mini uygulama sunulabilir, sorumluluk geliştiricide, yerel API açmak Apple izni ister. Oyunun kendisi yine paket içinde (4.2) | Oyun paket içinde; dışarıdan oyun yükleniyorsa 4.7 alt maddelerini oku |
| Apple 2.5.19 | Gizli, kapalı, belgelenmemiş özellik yok; incelemeden sonra özellik değiştirmek yasak | Uzaktan bayrakla sonradan açılan mod / ödeme ekranı yok |
| Apple 2.5.6 | Web içeriği WebKit ile | Capacitor zaten WKWebView |
| Apple 3.1.1 | Dijital içerik (kostüm, bölüm, reklam kaldırma) yalnız IAP | Stripe ile dijital satış YOK; web'de satılsa bile uygulamada gösterilmez |
| Apple 4.8 | Üçüncü taraf girişi (Google, GitHub) varsa Apple ile Giriş de | Ya yalnız misafir/e-posta, ya Apple ile Giriş ekle |
| Apple 5.1.1(v) | Hesap açılabiliyorsa uygulama içinden silinebilir | Ayarlar → Hesap → "Hesabı Sil" (sunucuda gerçekten siler) |
| Apple 5.1 / Gizlilik | Gizlilik politikası adresi, App Privacy formu, izleme yoksa ATT yok | `/gizlilik` sayfası web'de |
| Google Play | Veri Güvenliği formu, hedef API 36 (31 Ağustos 2026'dan beri yeni uygulama ve güncellemede; Capacitor 8 zaten 36), hesap silme bağlantısı, kişisel geliştirici hesabında 12 test kullanıcısıyla 14 gün kapalı test | Çıkış planına iki hafta ekle |
| İkisi | Yaş derecelendirmesi anketi, destek adresi, ekran görüntüleri (iPhone 6,9", iPad varsa 13") | Basın kiti klasörü |

Google Play'in kapalı test ve hedef API şartlarını yayın günü tekrar doğrula;
oran ve sayılar yıllık değişir.

## Satın Alma (IAP)

- Satılacaksa Capacitor IAP eklentisi: RevenueCat (`@revenuecat/purchases-capacitor`)
  ya da `cordova-plugin-purchase`. Seçerken güncel sürümü ve Capacitor 8
  uyumunu kontrol et.
- Hak (entitlement) sunucuda doğrulanır; istemcinin "aldım" demesi yetmez.
- Satın almalar web'e taşınmaz (Apple kuralı) ama hesaba bağlıysa web'de de
  açık görünebilir: karar `docs/GAME.md`de.
- Ücret, vergi ve sözleşme kararları Ahmet'in; ajan yalnız hazırlar.

## Performans ve Cihaz

- WKWebView'da WebGL2 var; WebGPU'ya güvenme.
- Düşük güç modunda rAF 30 Hz'e inebilir: sabit adım bunu zaten tolere eder.
- Ses: ilk dokunuşta `AudioContext` açılır; iOS'ta zil sesi düğmesi
  kapalıyken `ambient` oturum susar (beklenen davranış).
- Bellek: büyük doku atlasları 2048'i aşmasın; iPhone'da sekme öldürülürse
  kayıt anında yazılmış olmalı.

## Kaynaklar

- Capacitor 8 duyurusu: https://ionic.io/blog/announcing-capacitor-8
- Capacitor 8 yükseltme: https://capacitorjs.com/docs/updating/8-0
- Next.js + Capacitor notları: https://unpkg.com/@capgo/capgo-skills@1.2.1/skills/framework-to-capacitor/references/nextjs.md
- WebView sarmalayıcı ve Apple 4.2: https://www.mobiloud.com/blog/app-store-review-guidelines-webview-wrapper
- Apple HTML5 oyun tartışması: https://developer.apple.com/forums/thread/117933
- Apple yönergeleri (güncel metin): https://developer.apple.com/app-store/review/guidelines/
- Google Play hedef API: https://developer.android.com/google/play/requirements/target-sdk
- Google Play kapalı test şartı: https://support.google.com/googleplay/android-developer/answer/14151465
