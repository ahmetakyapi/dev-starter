#!/usr/bin/env node
// Mağaza İncelemesi — App Store reddine yol açan kalıpları koddan bulan SALT OKUNUR tarayıcı.
// Hiçbir dosyayı değiştirmez, ağa çıkmaz, bağımlılığı yok (Node 22+).
//
//   node ~/dev-starter/machine/skills/magaza-incelemesi/scripts/tara.mjs [proje-dizini]
//   node .../tara.mjs <dizin> --json        # makine okunur çıktı
//
// Çıkış kodu: ENGEL varsa 1, yoksa 0. Bulgu türleri:
//   ENGEL — büyük olasılıkla ret ya da yükleme hatası; göndermeden önce kapanır
//   UYARI — sık ret nedeni; gerekçesi yazılı değilse kapanır
//   ELLE  — koddan karar verilemez; insan ya da cihazda bakılır (SKILL.md § 3)
// Bulgular kesin hüküm değil, kanıtlı ipucudur: her satırda dosya ve satır var,
// SKILL.md akışı her birini okuyarak doğrular.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'out', 'Pods', 'DerivedData',
  '.turbo', '.vercel', 'coverage', '.expo', 'xcuserdata', '.gradle', 'storybook-static',
])
const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.swift', '.m', '.mm', '.h', '.dart', '.kt', '.java', '.json', '.html', '.vue', '.svelte', '.plist', '.xcprivacy', '.entitlements', '.strings', '.xcstrings'])
const MAX_BYTES = 1_500_000
const SELF_DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

function walk(root) {
  const out = []
  const stack = [root]
  while (stack.length) {
    const dir = stack.pop()
    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { continue }
    for (const e of entries) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) {
        // Tarayıcının kendi klasörü desen listesi taşır; bulgu sayılmaz.
        if (!SKIP_DIRS.has(e.name) && !e.name.endsWith('.xcassets') && p !== SELF_DIR) stack.push(p)
      } else if (e.isFile() && CODE_EXT.has(path.extname(e.name))) {
        if (/(^|\/)(package-lock|pnpm-lock|yarn\.lock|tsconfig)/.test(e.name)) continue
        try { if (fs.statSync(p).size <= MAX_BYTES) out.push(p) } catch { /* okunamayan dosya atlanır */ }
      }
    }
  }
  return out
}

// Test dosyaları ve bu betiğin kendisi kanıt sayılmaz.
const isTest = (rel) => /(^|\/)(__tests__|tests?|e2e|fixtures?)\/|\.(test|spec)\.[a-z]+$/.test(rel)

export function scan(root) {
  root = path.resolve(root)
  const files = walk(root).map((abs) => ({ abs, rel: path.relative(root, abs), text: fs.readFileSync(abs, 'utf8') }))
  const src = files.filter((f) => !isTest(f.rel) && !f.rel.endsWith('.plist') && !f.rel.endsWith('.xcprivacy') && !f.rel.endsWith('.entitlements') && path.basename(f.rel) !== 'package.json')
  const findings = []
  const add = (level, rule, title, where, fix) => findings.push({ level, rule, title, where: where || '-', fix })

  // İlk eşleşmenin yeri: "dosya:satır"
  const find = (re, pool = src) => {
    for (const f of pool) {
      const m = re.exec(f.text)
      re.lastIndex = 0
      if (m) return `${f.rel}:${f.text.slice(0, m.index).split('\n').length}`
    }
    return null
  }
  const has = (re, pool = src) => Boolean(find(re, pool))

  // --- proje türü ---
  const pkgFile = files.find((f) => f.rel === 'package.json')
  let deps = {}
  if (pkgFile) { try { const j = JSON.parse(pkgFile.text); deps = { ...j.dependencies, ...j.devDependencies } } catch { /* bozuk package.json */ } }
  const dep = (re) => Object.keys(deps).find((d) => re.test(d))
  const plists = files.filter((f) => path.basename(f.rel) === 'Info.plist' && !/Tests?\//.test(f.rel))
  const capConfig = files.find((f) => /^capacitor\.config\.(ts|js|json)$/.test(path.basename(f.rel)))
  const isIos = plists.length > 0 || Boolean(capConfig) || files.some((f) => f.rel.endsWith('.swift')) || Boolean(dep(/^@capacitor\/ios$|^react-native$|^expo$/))
  const plistText = plists.map((f) => f.text).join('\n')
  const plistHas = (key) => new RegExp(`<key>${key}</key>`).test(plistText)
  const plistValue = (key) => {
    const m = new RegExp(`<key>${key}</key>\\s*<string>([^<]*)</string>`).exec(plistText)
    return m ? m[1] : null
  }
  const plistWhere = plists[0]?.rel || 'Info.plist (bulunamadı)'

  if (!isIos) {
    add('ELLE', '-', 'iOS hedefi bulunamadı', root, 'Info.plist, capacitor.config ya da Swift kaynağı yok. Doğru dizin mi? Capacitor projesinde önce `npx cap add ios`.')
  }
  if (isIos && !plists.length) {
    add('ELLE', '-', 'Info.plist yok (ios/ klasörü üretilmemiş olabilir)', root, 'İzin metni ve ATS denetimleri atlandı. `npx cap add ios` sonrası yeniden tara.')
  }

  // --- 5.1.1: izin metinleri ---
  const perms = [
    ['NSCameraUsageDescription', 'kamera', /AVCaptureDevice|UIImagePickerController\.SourceType\.camera|sourceType\s*=\s*\.camera|@capacitor\/camera|Camera\.getPhoto|getUserMedia\(\s*\{[^}]*video|BarcodeScanner|@capacitor-mlkit\/barcode/],
    ['NSPhotoLibraryUsageDescription', 'fotoğraf arşivi', /PHPhotoLibrary|PHAsset|Camera\.pickImages|CameraSource\.Photos|@capacitor\/camera/],
    ['NSPhotoLibraryAddUsageDescription', 'fotoğraf kaydetme', /UIImageWriteToSavedPhotosAlbum|PHAssetChangeRequest|Media\.savePhoto|@capacitor-community\/media/],
    ['NSMicrophoneUsageDescription', 'mikrofon', /AVAudioRecorder|AVAudioSession.*record|getUserMedia\(\s*\{[^}]*audio|@capacitor-community\/speech-recognition|VoiceRecorder/],
    ['NSLocationWhenInUseUsageDescription', 'konum', /CLLocationManager|@capacitor\/geolocation|Geolocation\.getCurrentPosition|navigator\.geolocation/],
    ['NSContactsUsageDescription', 'rehber', /CNContactStore|@capacitor-community\/contacts|Contacts\.getContacts/],
    ['NSCalendarsFullAccessUsageDescription', 'takvim', /EKEventStore|@ebarooni\/capacitor-calendar|CapacitorCalendar/],
    ['NSUserTrackingUsageDescription', 'izleme (ATT)', /ATTrackingManager|advertisingIdentifier|app-tracking-transparency|AppTrackingTransparency/],
    ['NSFaceIDUsageDescription', 'Face ID', /LAContext|evaluatePolicy|native-biometric|@aparajita\/capacitor-biometric-auth|BiometricAuth/],
    ['NSBluetoothAlwaysUsageDescription', 'Bluetooth', /CBCentralManager|CBPeripheralManager|@capacitor-community\/bluetooth-le/],
    ['NSMotionUsageDescription', 'hareket sensörü', /CMMotionActivityManager|CMPedometer|CMAltimeter/],
    ['NSSpeechRecognitionUsageDescription', 'konuşma tanıma', /SFSpeechRecognizer|@capacitor-community\/speech-recognition/],
    ['NSLocalNetworkUsageDescription', 'yerel ağ', /NWBrowser|NetServiceBrowser|Bonjour|NWListener/],
  ]
  if (plists.length) {
    for (const [key, label, re] of perms) {
      const where = find(re)
      if (!where) continue
      if (!plistHas(key)) add('ENGEL', '5.1.1', `${label} kullanılıyor ama ${key} yok`, where, `${plistWhere} içine ne için istendiğini somut anlatan bir metin ekle (ör. "Fotoğrafını profil resmi yapmak için kameraya erişir"). Metin yoksa uygulama izin anında çöker.`)
    }
    const vague = /^\s*$|^(todo|tbd|test|lorem|usage|permission|required|needed|access)\b|\$\(PRODUCT_NAME\) (would like|wants)|^(we|this app) need/i
    for (const m of plistText.matchAll(/<key>(NS\w+UsageDescription)<\/key>\s*<string>([^<]*)<\/string>/g)) {
      if (vague.test(m[2]) || m[2].trim().length < 18) add('UYARI', '5.1.1', `${m[1]} metni belirsiz: "${m[2].trim() || '(boş)'}"`, plistWhere, 'Apple "neden" ister: hangi özellik, hangi veri, kullanıcıya ne faydası var. Tek cümle, somut.')
    }
  }

  // --- 5.1.1(v): hesap silme ---
  const signup = find(/\b(signUp|sign_up|createUser(WithEmailAndPassword)?|registerUser|auth\.signUp|createAccount)\s*\(|>\s*(Sign up|Create account|Kayıt ol|Hesap oluştur)\s*</i)
  const del = has(/delete[_-]?account|deleteUser|deleteAccount|account[_-]?deletion|hesab[ıi]\s*sil|Hesabı Sil|auth\.admin\.deleteUser|user\.delete\(\)/i)
  if (signup && !del) add('ENGEL', '5.1.1(v)', 'Hesap açılabiliyor ama uygulama içinden silinemiyor', signup, 'Ayarlar → Hesap → "Hesabı Sil": sunucuda gerçekten siler (yalnız devre dışı bırakmak yetmez), onay ister, web sayfasına göndermek yetmez. Apple ile Giriş varsa jetonu da iptal et (REST revoke).')

  // --- 4.8: Apple ile Giriş ---
  const thirdParty = find(/GIDSignIn|GoogleSignIn|capacitor-google-auth|@capgo\/capacitor-social-login|GoogleProvider|provider:\s*['"]google['"]|signInWithOAuth\(\s*\{\s*provider:\s*['"](google|facebook|github|twitter|discord)|FacebookLogin|FBSDKLoginKit|signIn\(\s*['"](google|github|facebook|discord)['"]/)
  const apple = has(/ASAuthorizationAppleIDProvider|SignInWithAppleButton|apple-sign-in|AppleProvider|provider:\s*['"]apple['"]|signIn\(\s*['"]apple['"]|SignInWithApple/)
  if (thirdParty && !apple) add('ENGEL', '4.8', 'Üçüncü taraf girişi var, eşdeğer gizlilikli giriş yok', thirdParty, 'Apple ile Giriş ekle (en kısa yol) ya da yalnız e-posta / misafir girişine in. 4.8 adını, e-postasını gizleyebilen ve reklam için izlemeyen bir seçenek ister.')

  // --- 3.1.1 / 3.1.2: satın alma ve abonelik ---
  const iap = find(/import\s+StoreKit|SKPaymentQueue|Product\.products\(|purchases-capacitor|cordova-plugin-purchase|react-native-iap|expo-iap|RevenueCat|Purchases\.(configure|purchase)|CdvPurchase|InAppPurchase2?/)
  const sub = has(/subscription|abonelik|autoRenew|\.autoRenewable|monthly|yearly|weekly|haftalık|aylık|yıllık/i)
  if (iap) {
    const restore = has(/restorePurchases|restoreCompletedTransactions|AppStore\.sync\(|restoreTransactions|Purchases\.restore|\.restore\(\)|Restore Purchases|Satın Alımları Geri Yükle|Geri Yükle/i)
    if (!restore) add('ENGEL', '3.1.1', 'Satın alma var, "Satın Alımları Geri Yükle" yok', iap, 'Ödeme ekranına ya da Ayarlar\'a görünür bir geri yükleme düğmesi koy; abonelik ve kalıcı alımlar için şart.')
    if (sub) {
      const terms = has(/terms[-_ ]of[-_ ](use|service)|\/terms\b|\beula\b|apple\.com\/legal\/internet-services\/itunes\/dev\/stdeula|kullan[ıi]m ko[sş]ullar[ıi]|hizmet ko[sş]ullar[ıi]/i)
      const privacy = has(/privacy[-_ ]policy|\/privacy\b|gizlilik/i)
      if (!terms) add('ENGEL', '3.1.2', 'Abonelik var, ödeme ekranında Kullanım Koşulları (EULA) bağlantısı yok', iap, 'Ödeme ekranında çalışan bir Kullanım Koşulları bağlantısı (Apple\'ın standart EULA\'sı da olur) + App Store Connect açıklamasına aynı bağlantı.')
      if (!privacy) add('ENGEL', '3.1.2', 'Abonelik var, ödeme ekranında Gizlilik Politikası bağlantısı yok', iap, 'Ödeme ekranına gizlilik politikası bağlantısı; App Store Connect\'te Gizlilik Politikası URL\'si.')
      add('ELLE', '3.1.2', 'Ödeme ekranını göz ile denetle', iap, 'Faturalanacak tutar en belirgin fiyat mı (deneme süresi ve "sonra ₺X/ay" aynı boyutta)? Süre, yenileme, iptal yolu yazıyor mu? Kapatma düğmesi görünür mü? Ücretsiz deneme sonrası ücret açık mı?')
    }
  }
  const extPay = find(/@stripe\/stripe-js|stripe\.redirectToCheckout|checkout\.stripe\.com|buy\.stripe\.com|paddle\.com|lemonsqueezy|gumroad\.com|paypal\.com\/checkout|iyzipay|iyzico/i)
  if (extPay && isIos) add('UYARI', '3.1.1 / 3.1.3', 'Uygulama dışı ödeme yolu var', extPay, 'Dijital içerik (premium, kostüm, kredi, reklamsız) iOS\'ta yalnız IAP ile satılır. Fiziksel ürün / hizmet ise sorun yok. Dijitalse ödeme bağlantısını iOS derlemesinde gizle; ABD mağazasında 3.1.1(a) dış ödeme bağlantısına yetkisiz izin verir; diğer ülkelerde StoreKit External Purchase Link yetkisi gerekir.')

  // --- 2.5.19 / 2.5.2: uzaktan yapılandırma ve kod indirme ---
  const remote = find(/remoteConfig|RemoteConfig|getRemoteConfig|fetchAndActivate|@capacitor-firebase\/remote-config|launchdarkly|LDClient|growthbook|statsig|posthog\.isFeatureEnabled|getFeatureFlag|useFeatureFlag|unleash|optimizely|flagsmith|ConfigCat|@vercel\/flags|flags\/next/i)
  if (remote) add('ELLE', '2.5.19', 'Uzaktan yapılandırma / özellik bayrağı var', remote, 'Her bayrağı listele: inceleme sırasında kapalı olup sonradan açılacak bir özellik (gizli ödeme ekranı, kumar, farklı içerik, web\'e yönlendirme) var mı? Varsa ya incelemede açık ve inceleme notunda anlatılmış olmalı ya da hiç olmamalı. Gizli / kapalı özellik = 2.5.19 (16 Ekim 2026\'da 2.3.1\'den ayrıldı); hesabın kapanmasına kadar gider.')
  const livePatch = find(/@capgo\/capacitor-updater|CapacitorUpdater|@capacitor\/live-updates|cordova-plugin-ionic|react-native-code-push|codePush|expo-updates/)
  if (livePatch) add('UYARI', '2.5.2', 'Canlı güncelleme (OTA) altyapısı var', livePatch, '2.5.2: indirilen kod özellik ekleyemez ya da değiştiremez. Yalnız hata düzeltmesi için kullan; uygulamanın ana amacını, ödeme akışını ya da incelenmiş özellik kümesini değiştiren paket gönderme. İnceleme notunda belirt.')
  const evalRemote = find(/\bnew Function\(|\beval\(|dlopen\(|NSClassFromString\(\s*[a-z]/)
  if (evalRemote) add('UYARI', '2.5.2', 'Çalışma anında kod yürütme (eval / new Function / dlopen)', evalRemote, 'İndirilen kodu yürütmek 2.5.2 ihlalidir. Yerel bir paket içi kullanımsa gerekçesini yaz; yoksa kaldır.')

  // --- 4.2: Capacitor uzak adres ve web sarmalayıcı ---
  if (capConfig) {
    const t = capConfig.text
    const url = /server\s*:\s*\{[^}]*\burl\s*:\s*['"`]([^'"`]+)/.exec(t) || /"server"\s*:\s*\{[^}]*"url"\s*:\s*"([^"]+)"/.exec(t)
    if (url && !/process\.env|CAP_SERVER|LIVE_RELOAD/.test(t.slice(Math.max(0, url.index - 200), url.index + url[0].length + 50))) {
      add('ENGEL', '4.2', `capacitor.config uzak adres yüklüyor (${url[1]})`, capConfig.rel, 'Uygulama siteyi saran bir kabuk olur: 4.2 "en az işlev" reddi. Oyun / uygulama dosyaları ikili dosyanın içinde gelmeli (`webDir`), sunucu işi `fetch` ile API\'ye. `server.url` yalnız canlı yeniden yükleme için, ortam değişkenine bağlı.')
    }
    if (/cleartext\s*:\s*true|"cleartext"\s*:\s*true/.test(t)) add('UYARI', '2.5.6 / ATS', 'capacitor.config cleartext: true (şifresiz HTTP)', capConfig.rel, 'Yayın derlemesinde kapat; yalnız yerel geliştirme için.')
  }
  if (plists.length && /<key>NSAllowsArbitraryLoads<\/key>\s*<true\/>/.test(plistText)) {
    add('UYARI', 'ATS / 5.1.1', 'NSAllowsArbitraryLoads = true', plistWhere, 'Bütün şifresiz bağlantılara izin veriyor; App Store Connect gerekçe sorar. Gerekiyorsa yalnız ilgili alan adına NSExceptionDomains ile izin ver.')
  }

  // --- 5.1.2: izleme / reklam SDK'sı ---
  const tracker = find(/FBSDKCoreKit|FacebookCore|facebook-?sdk|appsflyer|AppsFlyerLib|adjust-sdk|AdjustSdk|GoogleMobileAds|@capacitor-community\/admob|AdMob|branch-sdk|Branch\.getInstance|advertisingIdentifier|@capacitor-firebase\/analytics|FirebaseAnalytics/i)
  if (tracker) {
    if (!has(/ATTrackingManager|requestTrackingAuthorization|app-tracking-transparency|AppTrackingTransparency/)) {
      add('UYARI', '5.1.2', 'Analitik / reklam SDK\'sı var, App Tracking Transparency isteği yok', tracker, 'Başka şirketlerin verisiyle birleştirme ya da reklam ölçümü varsa ATT izni şart (NSUserTrackingUsageDescription + requestTrackingAuthorization). Yoksa SDK\'nın IDFA toplamasını kapat ve App Privacy formunda "izleme yok" de.')
    }
    add('ELLE', '5.1.2', 'App Privacy (gizlilik etiketi) formu SDK\'larla uyuşuyor mu', tracker, 'Her SDK\'nın topladığı veri türünü App Store Connect → App Privacy formunda işaretle; eksik beyan inceleme dışı da yakalanır.')
  }

  // --- 5.1.1: gizlilik politikası ---
  if (isIos && !has(/privacy[-_ ]policy|\/privacy\b|gizlilik/i)) add('UYARI', '5.1.1(i)', 'Uygulamada gizlilik politikası bağlantısı bulunamadı', '-', 'Ayarlar ya da hakkında ekranına bağlantı + App Store Connect\'te Gizlilik Politikası URL\'si (zorunlu alan).')

  // --- Gizlilik bildirimi (PrivacyInfo.xcprivacy) ---
  const manifests = files.filter((f) => f.rel.endsWith('PrivacyInfo.xcprivacy'))
  const reasonApi = find(/UserDefaults|NSUserDefaults|@capacitor\/preferences|systemUptime|mach_absolute_time|volumeAvailableCapacity|creationDate|modificationDate|NSFileSystemFreeSize|activeInputModes/)
  if (isIos && plists.length && !manifests.length) {
    add(reasonApi || capConfig ? 'ENGEL' : 'UYARI', 'Gizlilik bildirimi (ITMS-91053)', 'PrivacyInfo.xcprivacy yok', reasonApi || plistWhere, 'Xcode → New File → App Privacy. "Gerekçe gerektiren API" kullanan her uygulama (UserDefaults dahil; Capacitor kendisi de kullanır) beyan eder; yoksa yükleme e-postayla reddedilir. NSPrivacyAccessedAPITypes + NSPrivacyTracking + NSPrivacyCollectedDataTypes.')
  }

  // --- 2.1: eksik / yer tutucu içerik ---
  const ui = src.filter((f) => /\.(tsx|jsx|html|vue|svelte|swift|strings|xcstrings|dart)$/.test(f.rel))
  const placeholder = find(/lorem ipsum|coming soon|çok yakında|yakında gelecek|under construction|\bTODO\b.*['"`>]|placeholder text/i, ui)
  if (placeholder) add('UYARI', '2.1', 'Yer tutucu ya da "çok yakında" içerik', placeholder, 'İncelemeci her ekranı açar; boş, yarım ya da "yakında" ekran 2.1 "eksik uygulama" reddidir. Kaldır ya da bitir.')
  const devUrl = find(/https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?|staging\.|\.ngrok(-free)?\.(io|app)/, src.filter((f) => !/config|\.env|vite|next\.config|playwright/.test(f.rel)))
  if (devUrl) add('UYARI', '2.1', 'Kodda yerel / test sunucusu adresi', devUrl, 'Yayın derlemesinde canlı adrese gitmeli; incelemeci ağ hatası görürse "çöküyor / çalışmıyor" reddi gelir.')
  add('ELLE', '2.1', 'İnceleme hesabı ve inceleme notu', '-', 'Giriş gerektiren her şey için App Store Connect → App Review Information\'a çalışan demo hesap; gizli/ücretli özelliğe nasıl ulaşılacağı, donanım gereksinimi, konum kısıtı not olarak.')

  // --- 2.3.10: başka platform adı ---
  const otherPlatform = find(/Google Play|Play Store|Play Market|\bAndroid (app|uygulama)/i, ui)
  if (otherPlatform) add('UYARI', '2.3.10', 'Arayüzde başka platform adı (Google Play / Android)', otherPlatform, 'iOS derlemesinde gizle (`isNative()` / platform kontrolü). Meta veride ve ekran görüntülerinde de olmasın.')

  // --- 2.5.4: arka plan modları ---
  if (plists.length) {
    const modes = [...(/<key>UIBackgroundModes<\/key>\s*<array>([\s\S]*?)<\/array>/.exec(plistText)?.[1] || '').matchAll(/<string>([^<]+)<\/string>/g)].map((m) => m[1])
    const need = { audio: /AVAudioSession|AVPlayer|@capacitor-community\/native-audio|background-?audio|MusicControls/, location: /startUpdatingLocation|allowsBackgroundLocationUpdates|background-geolocation/, fetch: /BGAppRefreshTask|setMinimumBackgroundFetchInterval|background-fetch|BackgroundRunner/, processing: /BGProcessingTask|BackgroundRunner/, voip: /PushKit|PKPushRegistry|CallKit/ }
    for (const m of modes) {
      if (need[m] && !has(need[m])) add('UYARI', '2.5.4', `UIBackgroundModes "${m}" bildirilmiş, kodda karşılığı yok`, plistWhere, 'Kullanılmayan arka plan modu reddedilir; kaldır ya da hangi özelliğin kullandığını inceleme notuna yaz.')
    }
    if (!plistHas('ITSAppUsesNonExemptEncryption')) add('ELLE', 'İhracat uyumu', 'ITSAppUsesNonExemptEncryption anahtarı yok', plistWhere, 'Yalnız HTTPS kullanıyorsan `<false/>` ekle; yoksa her yüklemede App Store Connect şifreleme sorusu çıkar.')
  }

  // --- 5.6.1: puan isteği ---
  const reviewPrompt = (re) => src.find((f) => re.test(f.text) && /onboard|welcome|intro|splash|karsila|tanitim/i.test(f.rel))
  const earlyAsk = reviewPrompt(/requestReview|SKStoreReviewController|@capacitor-community\/in-app-review|InAppReview\.requestReview|@capgo\/capacitor-rate/)
  if (earlyAsk) add('ENGEL', '5.6.1', 'Puan isteği tanıtım / ilk açılış ekranında', earlyAsk.rel, 'Puan isteğini kullanıcı bir şey başardıktan sonra (bölüm bitti, ilk kayıt) ve sistem iletişim kutusuyla göster; ilk açılışta sorma.')
  const gating = find(/(Enjoying|Do you (like|love)|Beğendin mi|Memnun musun|Sevdin mi)[^'"`<]{0,40}\?/i, ui)
  if (gating) add('UYARI', '5.6.1', 'Puan öncesi "beğendin mi?" süzgeci', gating, 'Yalnız memnun kullanıcıyı mağazaya yollamak (review gating) yasak. Doğrudan sistem puan kutusunu çağır.')

  // --- 5.1.1(iv): ön izin ekranı ---
  for (const f of ui) {
    if (!/requestPermissions|requestAuthorization|requestTrackingAuthorization|checkPermissions|getUserMedia|getCurrentPosition/.test(f.text)) continue
    const m = /<(button|Button|Pressable)[^>]*>\s*(Not now|Skip|Later|Maybe later|Şimdi değil|Daha sonra|Atla)\s*</i.exec(f.text)
    if (m) { add('UYARI', '5.1.1(iv)', `İzin isteği öncesi "${m[2]}" düğmeli ön ekran`, `${f.rel}:${f.text.slice(0, m.index).split('\n').length}`, 'Ön ekran olabilir ama kullanıcıyı sistem kutusuna giderken vazgeçirmeye ya da yönlendirmeye çalışmamalı; tek düğme "Devam" olsun, kararı sistem kutusu alsın.'); break }
  }

  // --- 2.5.19: kodda kapalı duran özellik ---
  const dormant = find(/\b(?:static\s+let|const|export\s+const)\s+([A-Z_a-z]*(?:FEATURE|ENABLE|BETA|PREMIUM|PAYWALL|HIDDEN|SECRET)[A-Z_a-z]*)\s*(?::\s*boolean)?\s*=\s*false\b/i)
  if (dormant) add('UYARI', '2.5.19', 'Kodda kapalı duran özellik bayrağı', dormant, 'İncelemeye kapalı gidip sonra açılacaksa gizli özellik sayılır. Ya bu sürümde aç ve inceleme notunda anlat ya da kodu dalda tut.')

  // --- 2.5: paket hijyeni (Capacitor web klasörü ikili dosyaya girer) ---
  const webDirs = ['ios/App/App/public', 'out', 'www', 'dist'].map((d) => path.join(root, d)).filter((d) => fs.existsSync(d))
  const leaked = []
  for (const d of webDirs) {
    const st = [d]
    while (st.length) {
      const cur = st.pop()
      let ents = []
      try { ents = fs.readdirSync(cur, { withFileTypes: true }) } catch { continue }
      for (const e of ents) {
        const p = path.join(cur, e.name)
        if (e.isDirectory() && e.name !== 'node_modules') st.push(p)
        else if (/^\.env(\..+)?$|\.(p8|p12|pem|key|mobileprovision)$/.test(e.name)) leaked.push(['ENGEL', path.relative(root, p)])
        else if (/^(CLAUDE|AGENTS|ROUTEMAP)\.md$/.test(e.name)) leaked.push(['UYARI', path.relative(root, p)])
      }
    }
  }
  for (const [lvl, p] of leaked.slice(0, 5)) add(lvl, '2.5 / güvenlik', lvl === 'ENGEL' ? 'Uygulamaya girecek klasörde sır dosyası' : 'Uygulamaya girecek klasörde geliştirme notu', p, lvl === 'ENGEL' ? 'Bu dosya ikili dosyanın içine girer ve herkes açabilir. Kaldır, anahtarı iptal et ve yenile.' : 'Paket içine giren geliştirme belgesi; derleme çıktısından çıkar.')

  // --- 4: açılış ekranı ---
  if (plists.length && !/<key>(UILaunchStoryboardName|UILaunchScreen)<\/key>/.test(plistText)) {
    add('ENGEL', '4 / 2.1', 'Açılış ekranı tanımı yok (UILaunchStoryboardName / UILaunchScreen)', plistWhere, 'Yoksa uygulama tam ekran açılmaz ve yükleme reddedilir. Capacitor şablonunda LaunchScreen.storyboard vardır; silinmişse geri koy.')
  }

  // --- 4.3: spam / şablon izleri ---
  const bundleId = plistValue('CFBundleIdentifier') || (capConfig && /appId\s*:\s*['"`]([^'"`]+)/.exec(capConfig.text)?.[1]) || null
  if (bundleId && /^(com\.example|io\.ionic\.starter|com\.capacitorjs|com\.company|com\.yourcompany|org\.reactjs\.native\.example|com\.myapp)\b/i.test(bundleId)) {
    add('UYARI', '4.3 / 2.3.7', `Şablon paket kimliği: ${bundleId}`, capConfig?.rel || plistWhere, 'Kendi ters alan adınla benzersiz bir kimlik seç; şablon kimliği şablondan çıkmış uygulama izi bırakır.')
  }
  const appName = plistValue('CFBundleDisplayName') || (capConfig && /appName\s*:\s*['"`]([^'"`]+)/.exec(capConfig.text)?.[1]) || null
  if (appName && /^(my ?app|app|capacitor|ionic app|starter|test|demo|untitled)$/i.test(appName.trim())) {
    add('UYARI', '4.3 / 2.3.7', `Şablon uygulama adı: "${appName}"`, capConfig?.rel || plistWhere, 'Ad ekranda ve mağazada görünür; şablon adı 2.3.7 ve 4.3 riski.')
  }
  add('ELLE', '4.3', 'Benzerlik (spam) değerlendirmesi', '-', 'SKILL.md § 4 Mod 3 sorularını yanıtla: aynı hesapta / pazarda çok benzer uygulama var mı, şablondan mı türedi, kendine ait ne yapıyor?')

  const order = { ENGEL: 0, UYARI: 1, ELLE: 2 }
  findings.sort((a, b) => order[a.level] - order[b.level])
  return { root, isIos, files: files.length, bundleId, appName, findings }
}

function main() {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const dir = args.find((a) => !a.startsWith('--')) || '.'
  if (!fs.existsSync(dir)) { console.error(`dizin yok: ${dir}`); process.exit(2) }
  const r = scan(dir)
  if (json) { console.log(JSON.stringify(r, null, 2)) } else {
    const n = (l) => r.findings.filter((f) => f.level === l).length
    console.log(`Mağaza İncelemesi taraması — ${r.root}`)
    console.log(`${r.files} dosya · paket kimliği: ${r.bundleId || '?'} · ad: ${r.appName || '?'}`)
    console.log(`ENGEL ${n('ENGEL')} · UYARI ${n('UYARI')} · ELLE ${n('ELLE')}\n`)
    for (const f of r.findings) {
      console.log(`[${f.level}] ${f.rule} — ${f.title}`)
      console.log(`  yer: ${f.where}`)
      console.log(`  ne yap: ${f.fix}\n`)
    }
  }
  process.exit(r.findings.some((f) => f.level === 'ENGEL') ? 1 : 0)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
