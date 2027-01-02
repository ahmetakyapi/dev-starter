# Oyun İskeleti: Web + Mobil

`templates/nextjs-fullstack` üstüne uygulanır. Sonuç: aynı kodla Vercel'de
web oyunu ve Capacitor ile iOS/Android paketi.

## 1. Projeyi Aç

```bash
/new-project <ad>          # şablon: nextjs-fullstack
```

## 2. Dosyaları Kopyala

| Bu klasörden | Projede | Not |
|---|---|---|
| `next.config.ts` | `next.config.ts` | Şablonunkini değiştirir (web/mobil dalı) |
| `capacitor.config.ts` | `capacitor.config.ts` | `appId`, `appName` doldur |
| `vercel.json` | `vercel.json` | Cron yoksa `crons` satırını sil |
| `scripts/migrate.ts` | `scripts/migrate.ts` | |
| `scripts/migrate-guard.ts` | `scripts/migrate-guard.ts` | `migrate.ts` bunu içe aktarır; derlemede yalnız ekleyen göçe izin verir |
| `tests/migrate-guard.test.ts` | `tests/migrate-guard.test.ts` | |
| `lib/platform.ts` | `lib/platform.ts` | Titreşim, kayıt, geri tuşu, duraklatma |

Saf çekirdek parçalar (testleriyle): `~/dev-starter/snippets/game/` →
projede `game/core/`.

## 3. Sunucu Dosyalarını `.web` Yap

Mobil derleme statik dışa aktarımdır; sunucu kodu ona girmemeli:

```bash
git mv proxy.ts proxy.web.ts
for f in $(git ls-files 'app/api/**/route.ts'); do git mv "$f" "${f%.ts}.web.ts"; done
```

Yeni API ucu her zaman `route.web.ts` adıyla açılır.

## 4. Paketler

```bash
npm i @capacitor/core @capacitor/app @capacitor/haptics @capacitor/preferences \
  @capacitor/splash-screen @capacitor/status-bar @capacitor/share
npm i -D @capacitor/cli @capacitor/ios @capacitor/android tsx
npx cap add ios && npx cap add android
```

Gereken araçlar (Capacitor 8): Node 22+, Xcode 26+, Android Studio
Otter 2025.2.1+. Android hedef API 36 (Google Play kuralı).

## 5. Betikler (`package.json`)

```json
{
  "db:migrate": "tsx scripts/migrate.ts",
  "vercel-build": "tsx scripts/migrate.ts --derleme && next build",
  "build:mobile": "CAPACITOR_BUILD=1 next build && cap sync",
  "ios": "npm run build:mobile && cap open ios",
  "android": "npm run build:mobile && cap open android"
}
```

## 6. Ortam Değişkenleri

| Ad | Nerede | Ne |
|---|---|---|
| `DATABASE_URL` | Vercel (sensitive) | Neon bağlantısı |
| `AUTH_SECRET` | Vercel | Oturum imzası |
| `CRON_SECRET` | Vercel | Cron ucunu korur |
| `NEXT_PUBLIC_API_BASE` | Mobil derleme | `https://<alan-adı>` |
| `NEXT_PUBLIC_WS_URL` | İkisi | Çok oyunculu sunucu (varsa) |

## 7. CORS (Mobil İstemci)

Mobil kabuk `capacitor://localhost` (iOS) ve `https://localhost`
(Android) kökeninden istek atar. API uçları yalnız bu iki köken ve kendi
alan adı için `Access-Control-Allow-Origin` döner; `OPTIONS` ucu eklenir.
Aynı köken kontrolü (CSRF) bu iki kökeni de kabul edecek şekilde genişler.

## 8. Doğrula

```bash
npm run build                 # web: /api uçları ƒ olarak listelenir
CAPACITOR_BUILD=1 npx next build   # mobil: out/ oluşur, API yok, uyarı yok
```

Ayrıntı: `../../reference/mobile-stores.md`, `../../reference/deploy-vercel.md`.
