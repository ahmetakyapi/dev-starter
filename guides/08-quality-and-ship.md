# 08 — Kalite ve Yayına Çıkış

Bir kontrolün yeşil olması, doğru soruyu sorduğu anlamına gelmez. Bu ekosistemde
aynı ders yedi kez tekrarlandı (`knowledge/mistakes.md` #52, #55, #57, #73):
lint hiç kurulu değildi ama CI yeşildi, hook'lar hiç çalışmıyordu ama sağlık
kontrolü "mevcut" diyordu. Bu rehberdeki her adım **bir komut çalıştırır**;
"baktım, iyi görünüyor" bir doğrulama değildir.

---

## 1. Commit Öncesi: Dört Komut

```bash
npm run typecheck   # tsc --noEmit (önce build ya da `SKIP_ENV_VALIDATION=1 npx next typegen`, bkz. 06 § 3)
npm run lint        # eslint, --max-warnings 0
npm test            # node --import tsx --test tests/*.test.ts
npm run build
```

Dördü de temiz olmadan commit yok. Görsel bir değişiklikse ayrıca tarayıcıda
**ölçülmüş** olmalı: "sığıyor gibi duruyor" bir doğrulama değil.

**Dört komut Gate'in ön koşuludur, yerine geçmez.** Aktif story'si olan
projede commit iznini `/gate` açar: 6+1 adım çalışır, sonuç ROUTEMAP'in
Gate kolonuna işlenir ve `hooks/gate-guard.sh` PASSED olmayan aktif story
varken commit'i fiziksel olarak bloklar (şablonlar bu hook'la doğar —
`templates/*/.claude/settings.json`). Yalnız doküman değiştiren commit'ler
muaftır; akış `phases/development.md`.

Testler için ek çatı yok: Node'un kendi test koşucusu + `tsx`.

```ts
// tests/format.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { titleCaseTr } from "../lib/text";

test("Türkçe i büyür, I değil", () => {
  assert.equal(titleCaseTr("işlem günü"), "İşlem Günü");
});
```

Neyi test et: saf fonksiyonlar (biçimlendirme, hesap, tarih/saat), zod
şemaları, server action'ların karar dalları. Bileşen çizimi değil; onu
smoke script'i yakalar.

---

## 2. Smoke Script'i

Açılış Zili'nin `scripts/smoke.mjs`i her projeye uyarlanır. Çalışan bir
kopyaya headless Chrome ile gider, her rotayı üç genişlikte (390, 834, 1440)
açar ve dört şey sorar:

| Kontrol | Neden |
|---------|-------|
| **HTTP kodu** — sayfalar 200, olmayan adres 404 | Soft 404 (06 § 9) boş sayfayı dizine sokar |
| **Konsol hatası** | Hidrasyon uyuşmazlığı ekranda hiçbir şey göstermeden yalnızca burada görünür |
| **Yatay taşma** — `scrollWidth > clientWidth + 1` | Telefonda sayfa yana kayar; gözle her rotayı denemek kimsenin yapmadığı iş |
| **Rota × dil** (iki dilliyse) | Çeviri eksikliği genellikle yalnızca bir dilde taşma yaratır |

```js
// özet
for (const route of ROUTES) for (const width of [390, 834, 1440]) {
  await page.setViewport({ width, height: 900 });
  const res = await page.goto(BASE_URL + route, { waitUntil: "networkidle0" });
  if (res.status() !== 200) fail(route, width, `HTTP ${res.status()}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) fail(route, width, `taşma ${overflow}px`);
}
```

- Yazma akışı (kayıt, giriş, silme) varsayılan kapalı, ayrı bir bayrakla
  (`SMOKE_ALLOW_WRITES=1`); kazara üretim adresinde koşmasın.
- Geçici ölçüm script'leri `.tmp-*.mjs` adıyla, commit'lenmez. Kalıcı olanı
  `scripts/smoke.mjs`.

---

## 3. Core Web Vitals Hedefleri

| Ölçü | Hedef | Sık bozan |
|------|-------|-----------|
| LCP | < 2,5 s | Kahramanı Reveal'e sarmak, LCP görselinde `priority` olmaması |
| CLS | < 0,1 | Yapıya uymayan iskelet (0,25 ölçüldü), boyutsuz görsel, geç yüklenen font |
| INP | < 200 ms | Ağır `onClick`, her `mousemove`da React state |

- Laboratuvar: Lighthouse, **mobil profil**, gizli pencerede. 90 altı bir
  puan bir soru işaretidir; puanın kendisi hedef değil.
- Saha: Vercel Speed Insights (gerçek kullanıcı). İkisi çelişirse saha kazanır.
- 4x yavaş CPU ile bir kez dene. Açılış Zili'nin kökteki `:has()` maliyeti
  (126 stil hesabı, 2,1 s) yalnızca orada göründü.

### Fotoğraf Ağırlıklı Sitede LCP (Geo Tour)

Geo Tour'un ilk sürümü mobil Lighthouse'ta LCP 4,1 s ölçtü; şunlar indirdi:

```ts
// next.config.ts
const IMAGE_CACHE_SECONDS = 60 * 60 * 24 * 31
images: {
  formats: ["image/avif", "image/webp"],              // AVIF önce: aynı kalitede JPEG'in yarısı
  deviceSizes: [640, 828, 1080, 1280, 1600, 2000],    // kaynak 2000 px: daha genişi boşa kodlama
  qualities: [60, 75],
  minimumCacheTTL: IMAGE_CACHE_SECONDS,
},
experimental: { inlineCss: true },                    // küçük Tailwind çıktısı HTML'e: engelleyici istek yok
// headers(): /img/:path* → Cache-Control: public, max-age=2678400, stale-while-revalidate=86400
```

- Kaynak fotoğraf 2000 px'i aşmaz; bulanık yer tutucu derlemede üretilir
  (`placeholder="blur"` + `blurDataURL`, sharp ile 16 px).
- Sıradaki kahraman görseli önden yüklenir; kaydırmada aşağıdaki görseller
  ekrana girmeden iner ve çözülür (`decode()`).
- **Önden yükleme yalnız React'in bağladığı görsele** dokunur: hidrasyondan
  önce `loading` özniteliğini değiştirmek uyuşmazlık uyarısı üretir (#111).
- `inlineCss` CSS'i her HTML'e gömer: CSS büyükse (> ~50 KB) tekrar eden
  ziyarette önbellek avantajı kaybolur; ölç, sonra aç.

### Paylaşım Görseli WhatsApp'ta Görünmüyor

Fotoğraflı `next/og` çıktısı PNG olarak 1-2 MB'a çıkar; WhatsApp büyük
görselde önizlemeyi sessizce atlar. Satori PNG'sini sharp ile **JPEG**'e
çevir (kalite ~80, 50-120 KB), `contentType = "image/jpeg"` (#110). Her sayfa
kendi fotoğrafı üstünde marka + künye + başlık; ham 2000 px kapağı
paylaşmak yerine.

---

## 4. Erişilebilirlik Denetimi

Otomatik araç sorunların yaklaşık üçte birini bulur; gerisi elle:

- [ ] **Yalnızca klavye** ile tüm akış: Tab sırası mantıklı, odak her zaman
      görünür, hiçbir şey klavyede kapanıp kalmıyor, `Esc` diyalogları kapatıyor
- [ ] **Odak kırpılmıyor:** `overflow: hidden` kaplarda halka kesiliyorsa
      `outline-offset: -2px`
- [ ] **Yapışkan başlık odağı örtmüyor:** `scroll-padding-block` (WCAG 2.4.11)
- [ ] **VoiceOver** ile bir tur: başlık hiyerarşisi (h1 → h2), buton adları,
      `aria-live` bildirimleri
- [ ] **%200 yakınlaştırma** ve tarayıcıda büyük punto: metin kesilmiyor
- [ ] **Kontrast** her iki temada ölçüldü (02 § 6)
- [ ] `prefers-reduced-motion` açıkken sayfa tamamen kullanılabilir ve
      hiçbir içerik `opacity: 0`da kalmıyor

---

## 5. Veri Dürüstlüğü

Veri gösteren her üründe geçerli; dördü de Açılış Zili'nde birer hata
düzeltmesinden geldi:

1. **Uydurma kesinlik yok.** Kaynak dakika vermiyorsa saat `~` ile yazılır
   ve hangi pencere olduğu adıyla söylenir: "~23:00 · Kapanış Sonrası".
2. **Eski veri büyük puntoyla gösterilmez.** Günlerce geriden yayımlanan bir
   seri ekranda bir haftalık fiyatı manşet gibi gösteriyordu; küçük puntoda
   tarih yazmak bunu kurtarmadı, ölçü kaldırıldı.
3. **Aynı sayı iki yerde duruyorsa aynı kaynaktan gelir.** Başlık anlık
   kotasyonu, grafik son barın kapanışını yazınca iki farklı fiyat yan yana
   durdu ve hata gibi okundu.
4. **Bir yüzde hangi günü anlattığını kanıtlar.** Sağlayıcı düşüp önbelleğe
   inilince dünün yüzdeleri "seans içi" künyesiyle basıldı. Gün tek başına
   yetmez, yaş da sorulur. **Ekran bayat veriyi künyesiyle gösterebilir;
   kalıcı metin üreten yazma katmanı gösteremez.**

Her veri panelinin altında kaynak ve saat (`DataStamp`): okuyucu sayının
nereden ve ne zaman geldiğini bilmeli.

---

## 6. iCloud Kopyaları

Depo iCloud ile eşitlenen bir klasördeyse (Masaüstü/Belgeler) eşitleme, iki
yerde değişmiş gördüğü dosyanın ikinci kopyasını bırakır: `alpaca 2.ts`,
`routes.d 5.ts`. `.next/types` altına düşen kopya TypeScript'e de girer ve
derleme `TS6200: Definitions … conflict` ile kırılır; hata koddan değil
dosya sisteminden gelir.

```gitignore
# .gitignore
* [0-9].*
* [0-9]
```

```json
"typecheck": "node scripts/clean-sync-dupes.mjs && tsc --noEmit"
```

Kalıcı çözüm kaynağında: Sistem Ayarları → Apple Hesabı → iCloud → iCloud
Drive → "Masaüstü ve Belgeler Klasörleri" kapalı, ya da projeleri
eşitlenmeyen bir klasörde tut.

---

## 7. Vercel Ortam Değişkenleri

- Yeni değişken **deploy'dan önce** Vercel'e eklenir; eklendikten sonra
  yeniden deploy gerekir (çalışan dağıtım eski değerleri taşır).
- Production / Preview / Development ayrı ayrı işaretlenir. Önizlemeye
  üretim veritabanı verilmez; Neon dalı kullanılır.
- `NEXT_PUBLIC_*` build anında pakete gömülür: değeri değiştirmek yeniden
  build ister.
- `vercel env ls` ile `.env.example` karşılaştır; eksik olan deploy'u değil
  ilk isteği kırar.

---

### Dağıtım Deposu Dolmasın

Ücretsiz planda dağıtım deposu 10 GB; her dal gönderimi ayrı dağıtım olduğu için hızlı dolar
(5 Aralık 2026'da doldu, 379 dağıtım birikmişti). Yeni projede iki ayar:

- **Yalnız canlı gönderim derlensin.** Project Settings → Git → Ignored Build Step:
  `if [ "$VERCEL_ENV" = "production" ]; then exit 1; else exit 0; fi` (çıkış 1 = derle, 0 = atla).
  Canlı dal `main` olmasa da çalışır. Önizleme dağıtımı gerekiyorsa bu satır geçici kaldırılır.
- **Saklama süresi.** Settings → Security → Deployment Retention: önizleme 7 gün, iptal ve
  hatalı 1 gün. Bu ayar API'den değiştirilemiyor, panelden yapılır.

## 8. Deploy Kontrol Listesi

```text
/deploy
```

- [ ] Dört komut temiz (§ 1)
- [ ] Smoke script'i yerelde temiz
- [ ] Yeni migration varsa **üretime uygulandı** (`npm run db:migrate`, üretim `DATABASE_URL`)
- [ ] Yeni env Vercel'de, doğru ortamlarda
- [ ] `git status` yalnızca amaçlanan dosyaları gösteriyor
- [ ] Staged fark sır, `console.log`, geçici işaret (TODO/TMP/.tmp-) içermiyor
- [ ] Push sonrası: canlı adreste `/api/health` 200, olmayan adres 404,
      ana akış bir kez elle denendi
- [ ] Vercel → Logs ilk beş dakikada temiz
- [ ] İlk yayında: kör test (`00-brand-identity.md` § 6): ilk ekranın görüntüsünü işi bilmeyen
      yeni bir oturuma ver; cevap `KICKOFF.md` → "Marka Cümlesi"yle örtüşüyor, sekme ikonu 16 px'te seçiliyor
- [ ] Canlı adres **gizli pencerede** açılıyor: Vercel'e giriş yapmış
      tarayıcı korumalı adresi de açar, ziyaretçi `vercel.com/sso-api`ye
      düşer (`mistakes.md` #113)
- [ ] `<proje>.vercel.app` gerçekten senin projen: ad başkasındaysa Vercel
      `<proje>-<takım>.vercel.app` verir ve o adres varsayılan olarak korumalı

Geri alma: Vercel → Deployments → önceki dağıtım → "Promote to Production".
Migration geri alınmaz; ters SQL'i önceden hazırla.

VPS'te yayın (GitHub Actions → SSH → sürüm dizini), ortam değişkenlerinin
GitHub'dan senkronu ve deploy sonrası `robots.txt` kontrolü:
`11-vps-email-push.md`.

---

## 9. Commit Kuralı

**Bir oturumda iki-üç commit.** Her mikro düzeltme için ayrı commit, geçmişi
taranamaz hale getirir (Açılış Zili'nde bir oturumda altı commit oldu ve uyarı
dört kez tekrarlandı).

- İş sürerken yeni istek gelirse commit'i **ertele**; kuyruk boşalınca konu
  başına tek commit.
- Ölçü: yapılanlar tek başlıkta özetlenebiliyorsa tek commit; "görsel
  iyileştirme" ve "performans" gibi iki alan varsa iki.
- Gövdede her değişikliğin gerekçesi ayrı paragraf. Commit sayısı azalır,
  açıklama azalmaz.
- Biçim: `feat|fix|style|refactor|docs|chore|perf: kısa açıklama`
  (`rules/commit-conventions.md`).
- Commit istendiğinde push da aynı turda yapılır; `main`e push Vercel
  deploy'u tetikler.

---

## Kontrol Listesi

- [ ] typecheck · lint · test · build temiz
- [ ] Smoke: 200/404, konsol, yatay taşma
- [ ] Duyarlılık taraması yerelde ve yayından sonra canlı adreste temiz:
      `node ~/dev-starter/scripts/responsive-scan.mjs --url <adres> --themes light,dark` (`mistakes.md` #131)
- [ ] Telefon üst çubuğunda kimlik + menü; dil ve tema menünün içinde (#132)
- [ ] Asıl eylem her yerde aynı buton varyantı; çıkış ve silme kırmızı (#133)
- [ ] Tam ekran menü 320×640'ta sonuna kadar kayıyor, hiçbir öğe ezilmiyor (#134)
- [ ] Yönetim paneli varsa `rules/live-preview.md` → Gate listesi (alan hedefleme, eksik veri notu; #128-130)
- [ ] Mobil Lighthouse ve 4x yavaş CPU denendi
- [ ] Klavye + VoiceOver turu
- [ ] Veri panellerinde kaynak ve saat
- [ ] Migration ve env deploy'dan önce
- [ ] Oturumda iki-üç commit
