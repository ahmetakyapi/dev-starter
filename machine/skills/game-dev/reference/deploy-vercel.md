# Yayın: Vercel, PWA, Önizleme

Kaynak: sek-sek (`vercel.json`, `next.config.ts`, `scripts/migrate.ts`,
`public/sw.js`, `components/PwaRegister.tsx`, `lib/useInstallPrompt.ts`),
Harfiyen (`.github/workflows/ci.yml`, cron), ElevenForge (`lib/push.ts`,
`public/sw.js`, `app/api/cron/daily/route.ts`). Genel yayın listesi:
`~/dev-starter/guides/08-quality-and-ship.md`, komut `/deploy`.

## Vercel Ayarı

- `package.json`:
  ```json
  "build": "next build",
  "vercel-build": "tsx scripts/migrate.ts --derleme && next build",
  "build:mobile": "CAPACITOR_BUILD=1 next build && cap sync"
  ```
  Vercel `vercel-build` varsa onu koşar: göç her dağıtımdan önce, derleme
  ortamında (Sensitive `DATABASE_URL` yalnız orada okunur). Derlemede yalnız
  tablo ya da sütun ekleyen göçler koşar (yanındaki dizin, tip, kısıt dahil);
  silen ya da değiştiren dosyada durur, o dosya onaydan sonra elle koşar.
- Yalnız `main` yayınlanır (30 Aralık 2026): `vercel.json` →
  `"git": { "deploymentEnabled": { "**": false, "main": true } }` (dal iki
  kurala uyarsa `true` olan kazanır). Önizleme gerekiyorsa o dala `true` ekle.
- Fluid compute açık (2025-04-23 sonrası projelerde varsayılan); WebSocket
  ve uzun istek için şart.
- Büyük varlıklar (`.glb`, ses, atlas) `public/` altında, uzun önbellek
  başlığı; dosya adında içerik karması ya da sürüm.
- `outputFileTracingExcludes`: sunucu fonksiyonuna oyun varlıkları girmesin
  (sek-sek `next.config.ts`).
- İçerik güvenlik politikası: `worker-src 'self' blob:` (ses işçisi),
  WebGL için `blob:` görsel; WASM motoru (Rapier) varsa
  `'wasm-unsafe-eval'`.
- Cron: `vercel.json` → `crons` + `CRON_SECRET` (günlük içerik, temizlik).

## Ayrı Oyun Sunucusu

Gerçek zamanlı oda Vercel dışında (Render/Railway/Fly):
`NEXT_PUBLIC_WS_URL`, sunucuda `ALLOWED_ORIGINS` (web + Capacitor kökenleri),
`/health` ucu. Dağıtım sırası: önce sunucu (geriye uyumlu mesaj), sonra web.

## PWA

- `app/manifest.ts`: `display: 'fullscreen'` (oyun), yön, maskable ikon,
  tema rengi token'dan.
- `public/sw.js`: oyun kabuğu ve varlıklar önbellekte (çevrimdışı oynanır),
  API ağdan; sürüm değişince eski önbellek silinir. Kayıt istemcide
  (`PwaRegister`), yükleme düğmesi `beforeinstallprompt` ile
  (`useInstallPrompt`); iOS'ta "Paylaş → Ana Ekrana Ekle" ipucu.
- Mobil derlemede service worker kaydedilmez (`isNative()`): Capacitor zaten
  yerelden sunar.
- Web Push gerekiyorsa VAPID + `lib/push.ts` (ElevenForge); iOS'ta yalnız
  ana ekrana eklenmiş PWA'da.

## Yayından Sonra

- Canlıda gerçek cihazla oyna (telefon + masaüstü), skor ucuna gerçek
  gönderim, göç uygulandı mı (`_migrations`).
- Vercel Analytics / Speed Insights: oyun rotasında Web Vitals yerine kare
  bütçesi önemli; kendi `perf` olayını (p95 kare) örnekleyerek yolla.
- Main'e alma ve canlı yayın izni `~/dev-starter/machine/brain/facts.md` →
  Kalıcı İzinler'e göre.
