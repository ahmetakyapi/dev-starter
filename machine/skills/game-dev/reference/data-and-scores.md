# Veri, Kayıt, Skor Tablosu, Hile Önleme, Günlük İçerik

Kaynak: sek-sek (`lib/storage.ts`, `lib/cloud.ts`, `lib/sameOrigin.ts`,
`lib/rateLimit.ts`, `lib/antiCheat.ts`, `drizzle/*.sql`, `scripts/migrate.ts`,
`tests/scores.test.ts`); Parkizane (`app/api/scores/route.ts`,
`game/scoring.ts`, `lib/db.ts`); Harfiyen (`lib/date.ts`,
`lib/generator/rng.ts`, `lib/game/session.ts`, `lib/game/puzzle.ts`,
`lib/game/leaderboard.ts`, `lib/anon.ts`, `tests/helpers/testDb.ts`);
ElevenForge (`lib/db.ts`, `lib/money.ts`, `lib/jobs/claim.ts`,
`lib/cron/verify.ts`). Ekosistemin veri kuralları:
`~/dev-starter/guides/07-data-auth-security.md`.

## Kayıt (Save)

- Misafir önce: hesap açmadan oynanır. Yerel kayıt sürümlü anahtarda
  (`<oyun>:v1`); okurken varsayılanla BİRLEŞTİR (yeni alan eklenince eski
  kayıt bozulmaz).
- Yazma pahalıysa çizimden sonra (`afterPaint`: `requestAnimationFrame` +
  `setTimeout 0`), en çok saniyede bir.
- Bulut: girişli oyuncuda kayıt sunucuya da yazılır; çakışmada alan bazında
  "en iyisi kazanır" (en iyi süre en küçük, açılan bölüm birleşim).
- iOS Safari 7 günde siler → bulut yedeği ya da Capacitor `Preferences`
  (`assets/scaffold/lib/platform.ts` → `storage`).

## Skor Ucu (Her Oyunda Aynı Kalıp)

```ts
export async function POST(req: NextRequest) {
  if (crossSite(req)) return crossSiteError()          // aynı köken (CSRF)
  const body = ScoreSchema.safeParse(await req.json())  // zod: tip, aralık, uzunluk
  if (!body.success) return bad(400)
  if (!(await allow(req, LIMITS.score))) return bad(429) // hız sınırı, IP/oyuncu karması
  const verdict = verify(body.data)                      // sunucu yeniden hesaplar ya da alt sınır
  if (!verdict.ok) return bad(422)
  await db.insert(scores).values(...).onConflictDoUpdate(/* yalnız daha iyiyse */)
}
```

- **Yeniden hesaplama**: puan formülü istemci ve sunucuda ORTAK modül
  (Parkizane `game/scoring.ts`); sunucu ham girdiden (süre, çarpma, ceza)
  puanı kendisi üretir.
- **Fizik alt sınırı**: bölümün olabilecek en kısa süresi (çözücü bottan ya
  da en hızlı hareketten) altındaki süre reddedilir (sek-sek `lib/antiCheat.ts`).
- **Sunucu zamanlaması**: bulmaca oyunlarında oturum sunucuda açılır,
  başlangıç ve bitiş zamanı sunucunun; gönderim idempotent (aynı oturum iki
  kez sayılmaz), ipucu tavanı sunucuda, kısmi tekil indeksle tek kayıt
  (Harfiyen `lib/game/session.ts`).
- **Cevap istemciye gitmez**: bulmacanın çözümü istemci sütunları listesinden
  çıkarılır ve bunu bir test kanıtlar (Harfiyen `CLIENT_COLUMNS`).
- **Sonuç sunucudan**: gerçek zamanlı oyunda istemci yalnız koşu kimliğini
  yollar, sunucu sonucu kendi kaydından okur (Dungeon Mates `api/runs`).
- **Hız sınırı veritabanında** (sunucusuzda bellek yetmez): anahtar işlem +
  karma + pencere; tablo yoksa sessizce geçer, oyunu kilitlemez.
- **Misafir kimliği**: HMAC imzalı çerez (Harfiyen `lib/anon.ts`).

## Skor Tablosu

- Sıra hesaplaması SQL'de pencere fonksiyonuyla (`row_number() over (order by …)`),
  sayfa başına 50, oyuncunun kendi sırası ayrıca.
- Günlük/haftalık tablo oyun gününe göre (aşağıda).
- Ad filtresi (küfür, boşluk, uzunluk) sunucuda; görünen ad değiştirmeye
  hız sınırı.

## Günlük İçerik (Harfiyen yolu)

- Oyun günü `Europe/Istanbul` 09:00'da başlar: `gameDay(now)`
  (`~/dev-starter/snippets/game/seeded.ts`). İstanbul'da yaz saati yok, kaydırma güvenli.
- Bulmaca tohumlu üreteçle (`mulberry32`) üretilir, 30 gün ileriye cron ile
  tabloya yazılır; cron ucu `Authorization: Bearer ${CRON_SECRET}` ister,
  sır yoksa kapalı başarısız olur (ElevenForge `lib/cron/verify.ts`).
- Seri (streak) ve paylaşım metni (emoji ızgarası) istemcide, seri sunucuda doğrulanır.

## Veritabanı ve Göç

- Neon + Drizzle. Üretimde Neon HTTP, yerelde ve testte PGlite (aynı şema):
  tembel Proxy ile tek `db` dışa aktarımı (ElevenForge `lib/db.ts`).
- Uzak veritabanına yerelden yanlışlıkla yazmayı engelleyen koruma betiği
  (ElevenForge `scripts/guard-remote-db.ts`).
- Göç: `drizzle/NNNN_ad.sql`, idempotent (`IF NOT EXISTS`), sırayla uygulanır,
  uygulananlar `_migrations` tablosunda. Vercel'de `vercel-build` adımında
  yalnız ekleyen göçler koşar (silen ya da değiştiren elle ve onayla); derlemede
  hata dağıtımı durdurmaz, uyarır (kod tablo yokken yerel kayda düşer).
  İskelet: `assets/scaffold/scripts/migrate.ts` + `migrate-guard.ts`.
- Para/ekonomi: bakiye değişimi tek atomik `UPDATE … WHERE balance >= $x
  RETURNING`, yarış koşulu yok (ElevenForge `lib/money.ts`). İş kuyruğu
  `FOR UPDATE SKIP LOCKED` ile tam bir kez (`lib/jobs/claim.ts`).
- Test: PGlite'a göçleri uygulayıp gerçek SQL'i sına (Harfiyen
  `tests/helpers/testDb.ts`, sek-sek `tests/scores.test.ts`); sahte (mock)
  veritabanı yok.

## Ortam Değişkenleri (oyun projesi)

| Ad | Ne | Nerede |
|---|---|---|
| `DATABASE_URL` | Neon bağlantısı | Vercel (Sensitive), `.env.local` |
| `AUTH_SECRET` | next-auth | Vercel |
| `CRON_SECRET` | Günlük içerik ucu | Vercel |
| `NEXT_PUBLIC_API_BASE` | Mobil derlemede API'nin canlı adresi | `.env.production` (gizli değil) |
| `NEXT_PUBLIC_WS_URL` | Ayrı oyun sunucusu | Vercel |
