# Çalma Haritası: İhtiyaç → Bizde Nerede

Her satır bir ihtiyacı, onu canlıda çözmüş depomuzu ve dosyayı gösterir.
Depolar `github.com/ahmetakyapi/<depo>`. Parkizane ve Emberbane özel depo:
burada yalnız yöntem ve dosya adı var, kod parçası yok. Yerelde yoksa salt
okunur klonla:

```bash
gh repo clone ahmetakyapi/<depo> /tmp/ref-<depo> -- --depth 1
```

Kural: fikir, sabit ve sözleşme alınır; dosya olduğu gibi taşınmaz. Alınan
her şey yeni oyunun `docs/GAME.md` → "Kendi Oyunlarımızdan Alınanlar"
tablosuna yazılır. Satırlar 2026-12-11'de doğrulandı; yol değiştiyse
`rg -l "<fonksiyon adı>"` ile bul ve bu tabloyu düzelt.

## Çekirdek ve Zaman

| İhtiyaç | Depo | Dosya | Not |
|---|---|---|---|
| Sabit adım + ara değer döngüsü | sek-sek | `components/Game.tsx` (`STEP`, `frame`) | Çekirdek: `~/dev-starter/snippets/game/fixed-step.ts` |
| DOM'suz sim, `snapshot/restore`, olay listesi | sek-sek | `game/sim.ts` (`World.step`) | |
| 3B dünya adımı, poz ara değeri, ışınlanma eşiği | Parkizane | `game/world.ts` (`advance`, `interpolate`) | |
| Tohumlu rastgele, karıştırma | Harfiyen | `lib/generator/rng.ts` | `snippets/game/seeded.ts` |
| Performans kademesi | sek-sek / Parkizane / Emberbane | `game/render.ts` (`probeTier`, `judgeTier`) · `lib/device.ts` · `lib/perf-tier.ts` | |
| Piksel bütçeli DPR | sek-sek | `game/render.ts` (`backingDpr`) | |

## Fizik ve His

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Platformer fiziği (coyote, tampon, duvar, atılma) | sek-sek | `game/sim.ts` → `PHYS` |
| Araba fiziği, drift, ESP | Parkizane | `game/vehicle.ts` (`stepCar`, `tireCurve`) |
| Araç tanımları | Parkizane | `game/cars.ts` |
| OBB/daire çarpışma ve itki | Parkizane | `game/collide.ts` |
| Park algılama, sensör | Parkizane | `game/world.ts` (`spotFit`, `updateSensor`) |
| Pist, hız profili, rakip | Parkizane | `game/race.ts` |
| Kamera: yaklaşım, yay, sarsıntı, bakış | sek-sek | `game/camera.ts` · `snippets/game/feel.ts` |
| 3B kovalama kamerası | Parkizane | `components/three/GameScene.tsx` |
| Görsel süspansiyon | Parkizane | `components/three/PlayerCar.tsx` |
| Saldırı ön uyarısı (telegraph) | Dungeon Mates | `shared/combat.ts` (`ATTACK_PROFILES`) |
| Zindan üretimi | Dungeon Mates | `server/dungeon/DungeonGenerator.ts` |
| Parçacık havuzu | Dungeon Mates | `ParticleSystem.ts` |

## Girdi, Ses, Dokunma

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Klavye/gamepad, kilitli basış, tuş atama | sek-sek | `game/input.ts` |
| Yüzen joystick, zıplama bölgesi | sek-sek | `components/TouchControls.tsx` |
| Sürükle direksiyon, gaz/fren | Parkizane | `components/ui/TouchHud.tsx` |
| Üstten bakış dokunmatik | Dungeon Mates | `src/game/input/TouchControls.ts` |
| Sentez ses, sınırlayıcı, kısma | sek-sek | `game/audio.ts` |
| Prosedürel motor/lastik sesi | Parkizane | `lib/audio.ts` |
| Ses işaret tablosu | Dungeon Mates / Mimio | `src/game/audio/cues.ts` · `src/lib/game-cues.ts` |
| Titreşim (web + gamepad) | sek-sek / Harfiyen | `components/ui` (`haptic`) · `lib/haptics.ts` |

## 3B (R3F)

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Canvas kökü, kademe, DPR, kare sınırı | Parkizane | `components/three/CanvasRoot.tsx` |
| Gölgelendirici ısıtma | Parkizane | `components/three/Warmup.tsx` |
| Donmuş nesne, malzemeye göre birleştirme | Parkizane | `Frozen.tsx`, `LevelScene.tsx` (`mergeByMaterial`) |
| Varlık önyükleme | Parkizane | `Prefetch.tsx` |

## Ekran, HUD, İçerik

| İhtiyaç | Depo | Dosya |
|---|---|---|
| HUD mağazası (~12 Hz) | Parkizane | `lib/hud.ts` |
| Kayıt birleştirme, çizim sonrası yazma | Parkizane / sek-sek | `lib/store.ts` · `lib/storage.ts` |
| Türkçe önce i18n | sek-sek | `lib/i18n.tsx` |
| Renk körlüğü | sek-sek | `game/colorBlind.ts` |
| Kolaylık seçenekleri | sek-sek | `game/assists.ts` |
| Hayalet, madalya | sek-sek | `game/ghost.ts`, `game/medals.ts` |
| ASCII bölüm, şehir iskeleti betiği | sek-sek | `game/levels.ts`, `scripts/new-city.ts` |
| Ekonomi, görev | Parkizane | `game/economy.ts`, `game/tasks.ts` |
| Mini oyun kabuğu | Mimio | `src/components/game/GameArena.tsx` |
| Zorluk ve puan ölçeği | Mimio | `src/lib/game-constants.ts` |
| Oyun tanıtım sitesi dili | Emberbane | `components/ui/GameClip.tsx`, `docs/research/game-landing-patterns.md` |
| Dotted-İ büyük harf | Emberbane | `lib/i18n/lang.ts` |

## Sunucu ve Veri

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Aynı köken (CSRF) | sek-sek | `lib/sameOrigin.ts` |
| Veritabanında hız sınırı | sek-sek | `lib/rateLimit.ts` |
| Fizik alt sınırıyla hile önleme | sek-sek | `lib/antiCheat.ts` |
| Sunucuda yeniden hesaplanan skor | Parkizane | `app/api/scores/route.ts`, `game/scoring.ts` |
| Göç betiği (`vercel-build`) | sek-sek | `scripts/migrate.ts`, `drizzle/*.sql` |
| Neon/PGlite tek `db` | ElevenForge | `lib/db.ts` |
| Uzak veritabanı koruması | ElevenForge | `scripts/guard-remote-db.ts` |
| Atomik para, tam bir kez iş | ElevenForge | `lib/money.ts`, `lib/jobs/claim.ts` |
| Cron doğrulama, günlük hat | ElevenForge | `lib/cron/verify.ts`, `app/api/cron/daily/route.ts` |
| Oyun günü, günlük bulmaca | Harfiyen | `lib/date.ts`, `app/api/cron/generate/route.ts` |
| Sunucu zamanlı oturum, idempotent gönderim | Harfiyen | `lib/game/session.ts` |
| Cevabı istemciye yollamama | Harfiyen | `lib/game/puzzle.ts` (`CLIENT_COLUMNS`) |
| Sıra tablosu (pencere fonksiyonu) | Harfiyen | `lib/game/leaderboard.ts` |
| Misafir HMAC çerezi | Harfiyen | `lib/anon.ts` |
| Seri, paylaşım | Harfiyen | `lib/game/streak.ts`, `lib/share.ts` |
| PGlite test veritabanı | Harfiyen | `tests/helpers/testDb.ts` |
| Web Push | ElevenForge | `lib/push.ts`, `public/sw.js` |

## Çok Oyunculu

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Anahtar kare + delta akışı | Dungeon Mates | `shared/state-frame.ts`, `server/StateStream.ts` |
| Oda, tik, yeniden bağlanma | Dungeon Mates | `server/GameRoom.ts` |
| Ara değer ve yerel tahmin | Dungeon Mates | `src/game/renderer/Interp.ts`, `LocalPredict.ts` |
| İstemci soket kancası | Dungeon Mates | `src/hooks/useGameSocket.ts` |
| Soğuk başlangıç uyandırma | Dungeon Mates | `src/lib/server-wake.ts` |
| İmzalı kontrol noktası | Dungeon Mates | `server/RunCheckpoint.ts` |
| Çizim odası, Railway | Karalama | `apps/server/src/game/Room.ts`, `apps/server/Dockerfile`, `railway.json` |

## Ajan Araçları

| İhtiyaç | Depo | Dosya |
|---|---|---|
| Görev skill'leri (yeni boss, sınıf, ses, mod…) | Dungeon Mates | `.claude/skills/*` (15 adet) |
| Görev skill'leri (yeni şehir, mekanik, mod, yayın) | sek-sek | `.claude/skills/*`, `.claude/agents/*` |
| Çözücü, doğrulayıcı, göz, kare bütçesi | sek-sek | `scripts/solver.ts`, `verify-*`, `preview.cjs`, `verify-perf.cjs` |
| Kontrol koşucusu (kademeli) | Dungeon Mates | `scripts/run-checks.ts`, `scripts/lib/check.ts` |
| Hibrit A* bölüm doğrulama | Parkizane | `game/planner.ts`, `scripts/verify-levels.ts` |

## Bilinen Açıklar (alırken düzelt)

- Karalama: çizgi yükü sunucuda doğrulanmıyor, yeniden bağlanma süresi yok.
- ElevenForge: `.github/workflows/game-loop.yml` saatlik zamanlaması yorum
  satırında (bilinçli mi, sorulacak).
- Mimio `MimioApp.tsx`, sek-sek `Game.tsx`/`render.ts` tek dosyada büyüdü:
  yeni oyunda kayıt deseni ve ekran başına modül.
