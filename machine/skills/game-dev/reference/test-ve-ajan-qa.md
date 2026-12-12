# Test ve Ajanla Doğrulama

Bir ajan oyunu göremez ve oynayamaz; bu yüzden oyunlarımızda "göz" ve "el"
betikleri var. Yeni oyunda bunlar ilk sahneyle birlikte kurulur, sonraya
bırakılmaz. Test sayısı az, ölçtüğü davranış gerçek (taste.md: fazla test yok).

## Katmanlar

| Katman | Ne kanıtlar | Kaynak |
|---|---|---|
| Sim birim testi | Fizik sabiti değişince his bozulmadı: zıplama yüksekliği, coyote, drift açısı, kare hızından bağımsızlık (60 vs 144 Hz aynı sonuç) | sek-sek `tests/*.test.ts`, `tests/camera.test.ts` |
| Çözücü bot | Her bölüm bitirilebilir, en kısa süre (hile alt sınırı buradan) | sek-sek `scripts/solver.ts` (BFS), Parkizane `game/planner.ts` (hibrit A*) |
| Bölüm doğrulayıcı | Ulaşılamayan eşya, sıkışma noktası, yeniden doğma güvenli | sek-sek `verify-levels`, `verify-respawn` |
| Zorluk denetimi | Bölümler arası zorluk eğrisi düzgün, iki bölüm birbirine benzemiyor | sek-sek `audit-difficulty` |
| Boss/bot | Başsız botla dövüş ve oda simülasyonu | sek-sek `bossbot`, Dungeon Mates `BotController`, `scripts/run-checks.ts` |
| Veritabanı | Gerçek SQL, PGlite'a göç uygulanmış | Harfiyen `tests/helpers/testDb.ts` |
| Tarayıcı gözü | Her ekranın 1440×900 ve 844×390 görüntüsü, taşma ölçümü | sek-sek `scripts/preview.cjs`, `audit-menus.cjs`; Parkizane `preview.cjs` |
| Kare bütçesi | CPU 4x yavaş, 20 sn, p95 ≤ 20 ms | sek-sek `verify-perf.cjs`, Parkizane `perf.cjs` |
| Ses | Ses grafiği çevrimdışı çizilip tepe ve sessizlik ölçülür | sek-sek `audio-render.cjs` |

## Oyuna Test Kancası

Yalnız geliştirmede ya da `?test=1` ile açık bir pencere nesnesi:

```ts
if (process.env.NODE_ENV !== 'production' || new URLSearchParams(location.search).has('test')) {
  (window as unknown as { __game: unknown }).__game = {
    world: () => worldRef.current,          // salt okunur anlık görüntü
    load: (level: string) => loadLevel(level),
    input: (i: Partial<Input>) => scripted.push(i), // kayıtlı girdi
    frames: () => frameTimes.slice(),       // kare aralıkları
  }
}
```

Parkizane'de `window.__pz`. Playwright betiği bununla bölümü yükler, kayıtlı
girdiyi oynatır, sonucu ve kare sürelerini okur; ekran görüntüsünü
`docs/shots/`a yazar. Üretimde kanca hile aracı olmasın: yalnız okuma ve
yerel oyun, skor ucu bunu zaten reddeder.

## Göz Turu (her görsel değişiklikten sonra)

1. `npm run dev`, Playwright ile ana menü, oyun, duraklat, sonuç, ayarlar.
2. 1440×900 ve 844×390 (yatay telefon) + 390×844 (dikey uyarı).
3. Açık ve koyu (menülerde tema varsa), hareket azaltma açık.
4. Görüntüleri GERÇEKTEN aç ve bak; taşan metin, kesilen düğme, HUD'un
   güvenli alana girmesi.

## Sabit Adım Testi Örneği

```ts
it('zıplama yüksekliği kare hızından bağımsız', () => {
  const h60 = peakHeight(simulate({ fps: 60 }))
  const h144 = peakHeight(simulate({ fps: 144 }))
  expect(Math.abs(h60 - h144)).toBeLessThan(0.5) // px
})
```

Çekirdek parçaların kendi testleri: `~/dev-starter/snippets/game/*.test.ts`.

## CI

Harfiyen `.github/workflows/ci.yml` kalıbı: `npm ci` → tip → lint → test
(PGlite) → derleme. Çözücü ve bölüm doğrulayıcı da CI'da; kare bütçesi ve
göz turu yerelde (tarayıcı ister).

Tek iş akışı, tek iş; taslak PR'da koşmaz, belge değişince koşmaz, eski koşu
iptal edilir, `timeout-minutes` var. Yeni test (çözücü, bölüm, fizik) aynı işe
adım olur; oyun başına ayrı iş akışı ya da matrix yok. Şekil ve ayarlar:
`~/dev-starter/machine/rules/ci.md`.
