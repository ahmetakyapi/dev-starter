# Oyun Döngüsü, Zaman ve Performans

Kaynak: sek-sek `components/Game.tsx` (döngü), `game/sim.ts`, `game/render.ts`;
Parkizane `game/world.ts`, `components/three/CanvasRoot.tsx`, `lib/device.ts`;
Dungeon Mates `Quality.ts`; Emberbane `lib/perf-tier.ts`. Çekirdek kod:
`~/dev-starter/snippets/game/fixed-step.ts`.

## Sabit Adım

```ts
const loop = createFixedStep({ step: 1 / 120, maxFrame: 0.05 })
function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const alpha = loop.advance(now, (dt, first) => {
    renderer.capture(world)                 // önceki pozu sakla (ara değer için)
    world.step(dt, first ? input : held)    // basış kenarı yalnız ilk adımda
  }, () => input.sample())                  // girdi yalnız adım koşacaksa okunur
  renderer.render(world, alpha)             // alpha = artık / step
  for (const e of world.events) fx.handle(e)
  world.events.length = 0
}
```

- `1/120`: 60, 120, 144 Hz ekranda aynı fizik; 240 Hz'de karede 0-1 adım.
- `maxFrame 0.05`: sekme dönüşünde ya da takılmada "ölüm sarmalı" yok.
- Birikim sıfırlama: menüye dönüş, duraklatma, `visibilitychange`, sahne değişimi.
- Ara değerleme: 24 px'ten (3B'de 3 m) büyük sıçramada (ışınlanma, yeniden
  doğma) ara değer yapılmaz, yeni poz doğrudan çizilir.
- Hız çarpanı (rahat mod %60-90, günlük kural %120) birikime uygulanır,
  adıma değil.
- İsabet duraklaması (hit-stop): `freeze > 0` iken adım koşmaz, çizim
  `dt*0.15` ile akar (sek-sek 0,06 sn).

## Yüksek Tazeleme Kilidi

≥ 90 Hz ekranda çizim her kareye yetişemiyorsa kare aralığı 8 ve 16 ms
arasında gidip gelir. sek-sek iki saniyede bir bakar: aralık ortancası < 11 ms
ve karelerin %8'inden fazlası ortancanın 1,5 katını aşıyorsa çizim yarı hıza
iner, fizik etkilenmez.

## Olaylar

Sim yan etkiyi kendisi yapmaz; `events.push({ type: 'jump' | 'land' | 'hit' … })`.
Çizim (parçacık, sarsıntı), ses, titreşim, HUD, başarım aynı listeyi okur.
Böylece sim testte DOM'suz koşar, tekrar ve hayalet kaydı mümkün olur.

## Performans Kademesi

| Adım | Nasıl | Kaynak |
|---|---|---|
| İlk tahmin | `WEBGL_debug_renderer_info` ile GPU adı; dokunmatik mi; çekirdek sayısı | sek-sek `probeTier`, Parkizane `gpuTier` |
| Çalışırken düzeltme | 2 sn ortalama kare > 25 ms ise bir kademe in; geri çıkma gecikmeli | sek-sek `judgeTier`, R3F `PerformanceMonitor` |
| DPR tavanı | 2B: piksel bütçesi `2_600_000` / (css genişlik × yükseklik). 3B masaüstü 2/1,25/1, dokunmatik 1,5/1/0,85 | sek-sek `backingDpr`, Parkizane `CanvasRoot` |
| Kare sınırı | Dokunmatikte `frameloop="demand"` + 60 fps sınırı (pil, ısı) | Parkizane `FrameCap` |
| Parçacık tavanı | Havuz, sabit tavan (768) | Dungeon Mates `ParticleSystem` |
| Kademe başına | Gölge, son işlem (bloom), parçacık yoğunluğu, uzak çizim mesafesi | Parkizane |

Kare hızından bağımsız rastgelelik: 60 fps'de olasılığı `p60` olan olay için
`chance(p60, dt)` (`feel.ts`); yoksa 144 Hz'de parçacık 2,4 kat artar.

## 2B Çizim Notları (sek-sek)

- Arazi önceden parça parça (chunk) çizilip LRU önbellekte tutulur; kare
  başına ısıtma bütçesi 1,5 ms (`TerrainHD`).
- Metin ve HUD canvas'ta değil DOM'da; canvas yalnız dünya.
- `imageSmoothingEnabled = false` yalnız piksel sanatta.

## 3B Çizim Notları (Parkizane)

- `compileAsync` + doku `initTexture` oyun başlamadan (`Warmup.tsx`);
  sahne hazır olana dek yükleme ekranı.
- Malzemeye göre birleştirme (`mergeByMaterial`), tekrarlı nesnede instancing,
  hareketsiz ağaçta `matrixAutoUpdate = false` (`Frozen.tsx`).
- Tonlama ACES, bloom eşiği 1,6; oyun ortasında ışık eklenmez.
- HUD durumu zustand'da ~12 Hz güncellenir, her kare React render'ı yok.

## Kare Bütçesi Kapısı

Playwright ile oyun açılır, CPU 4x yavaşlatılır, 20 sn oynatılır (bot ya da
kayıtlı girdi), `performance.now()` kare aralıkları toplanır: p95 ≤ 20 ms.
sek-sek `scripts/verify-perf.cjs`, Parkizane `scripts/perf.cjs`
(`window.__pz` kancası). Ayrıntı `testing-and-agent-qa.md`.
