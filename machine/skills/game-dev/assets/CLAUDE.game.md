# {{OYUN_ADI}}

{{Tek paragraf: oyun ne, kime, hangi platform (web + iOS/Android), tek
oturum kaç dakika, oyuncuyu ne geri getirir.}}

Tasarım kararları ve gerekçeleri: `docs/GAME.md`. Araştırma notları:
`docs/research/`. Uzun dosya haritası: `.claude/project-map.md`.

## Altın Kurallar

1. **Simülasyon DOM'suz ve belirlenimci.** `game/` altındaki sim React,
   `window`, `Math.random`, `Date.now` görmez. Rastgelelik tohumlu RNG'den,
   zaman sabit adımdan (`dt`) gelir. Aynı girdi → aynı sonuç.
2. **Sabit adım, ara değerli çizim.** Fizik {{1/120}} s adımla döner; çizim
   `alpha` ile iki durum arasını gösterir. Kare hızı oyunu değiştirmez.
3. **Sim olay üretir, sunum tüketir.** Ses, parçacık, titreşim, sarsıntı sim
   olaylarından (`events`) beslenir; sim kimseyi çağırmaz.
4. **Tek anlamlı commit.** Bir iş = bir commit, `<tip>(<kapsam>): <açıklama>`.
5. **Push'tan önce doğrula:** `build → typecheck → test → {{verify:levels}}`.
   Biri kırmızıysa push yok. İş bitince tek push, PR başına tek CI koşusu;
   düzeltme commit'leri tek tek push'lanmaz, az ve büyük PR (Actions dakikası
   sınırlı). Yeni test mevcut tek `ci.yml` işine girer, yeni iş akışı açılmaz.
6. **Gizli anahtar koda girmez.** `.env.local` (git dışı) ve Vercel ortamı.
   Örnekler `.env.example`'da, değersiz.
7. **Sunucu istemciye güvenmez.** Skor sunucuda yeniden hesaplanır ya da
   fizik alt sınırıyla elenir; aynı köken, hız sınırı, şema doğrulaması.
8. **Ölü kod yok.** Kaldırılan mekaniğin sabiti, sesi, metni de gider.

## Proje Haritası

```
app/                Next.js App Router (menüler, sayfalar)
app/api/**/route.web.ts   Sunucu uçları (mobil derlemeye girmez)
components/game/    Canvas kökü, HUD, dokunmatik kontroller
components/ui/      Menü ve ekran bileşenleri
game/               DOM'suz simülasyon: sim, fizik, bölümler, olaylar
game/render/        Çizim (Canvas 2D / Pixi / R3F)
lib/                platform, depolama, ses, i18n, veritabanı
drizzle/            SQL göçleri (sıralı, geri alınmaz)
scripts/            migrate, doğrulayıcılar, önizleme
tests/              node --test + tsx (sim, skor, depolama)
ios/ android/       Capacitor yerel projeleri (`npx cap sync` üretir)
docs/               GAME.md, research/, karar notları
```

## Komutlar

| İş | Komut |
|---|---|
| Geliştirme | `npm run dev` |
| Tür ve test | `npm run typecheck && npm test` |
| Bölüm doğrulama | `{{npm run verify:levels}}` |
| Göz turu (masaüstü + telefon) | `{{npm run preview}}` |
| Web derleme | `npm run build` |
| Mobil derleme | `npm run build:mobile` → `npx cap open ios` / `android` |

## Ajanla Çalışma

| İş | Nereden |
|---|---|
| Yeni bölüm | `/yeni-bolum` skill'i |
| Yeni mekanik | `/yeni-mekanik` skill'i |
| Ses ekle | `/ses-ekle` skill'i |
| Denge değişikliği | `/denge` skill'i |
| Yayın (web + mağaza) | `/yayinla` skill'i |
| Hareket hissi, kamera | `~/.claude/skills/game-dev/reference/feel-and-polish.md` |
| Kendi oyunlarımızdan parça | `~/.claude/skills/game-dev/reference/reuse-map.md` |

Görev skill'leri `.claude/skills/<ad>/SKILL.md`'de. Aynı iş ikinci kez
yapılınca skill'e çevrilir.

## Konu Kuralları

`.claude/rules/` altındaki dosyalar ilgili yol açılınca yüklenir:

| Dosya | Ne zaman |
|---|---|
| `sim.md` | `game/**` |
| `render.md` | `game/render/**`, `components/game/**` |
| `api.md` | `app/api/**`, `lib/db*` |
| `mobile.md` | `ios/**`, `android/**`, `capacitor.config.ts`, `lib/platform.ts` |

## Premium Çıta

- Telefon ve masaüstünde 60 FPS (120 Hz ekranda kilitli 60 ya da tam 120).
  Kare bütçesi: {{8}} ms sim + çizim, orta sınıf Android'de ölçülür.
- İlk etkileşime kadar 2 sn altı; ses ilk dokunuşta açılır.
- Her eylemin üç geri bildirimi var: görüntü, ses, titreşim.
- HUD kalabalık değil: oyun sırasında en fazla {{3}} öğe.
- Bölümler tekrar etmez: her biri yeni bir fikir öğretir.
- Türkçe önce; metinler `lib/i18n` sözlüğünde.

## Veri

- Veritabanı: {{Neon Postgres}}, Drizzle. Bağlantı `DATABASE_URL`.
- Göç `vercel-build` adımında `scripts/migrate.ts --derleme` ile koşar; yalnız
  tablo ya da sütun ekleyenler. Silen ya da değiştiren göç elle ve onayla:
  `npm run db:migrate`.
- Kayıt önce yerelde (`lib/platform.ts` → `storage`), sonra bulut.

## Mobil

- Capacitor {{8}}, `webDir: out`. Mobil derleme `CAPACITOR_BUILD=1` ile
  statik dışa aktarımdır: `*.web.ts(x)` dosyaları ona girmez.
- Mobil istemci API'ye `NEXT_PUBLIC_API_BASE` üzerinden gider; CORS
  `capacitor://localhost` ve `https://localhost` kökenlerini kabul eder.
- Mağaza kuralları ve kontrol listesi: `docs/GAME.md` → Mağaza.

## Bitti Sayılmaz, Eğer

- Dokunmatikte denenmedi.
- Ses ya da titreşim olayı eksik.
- Yeni sabit `docs/GAME.md`'ye işlenmedi.
- Mobil derleme (`npm run build:mobile`) kırık.
