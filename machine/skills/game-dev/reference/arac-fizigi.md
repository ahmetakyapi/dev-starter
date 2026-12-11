# Araç Fiziği (Sürüş, Park, Drift, Yarış)

Kaynak: Parkizane `game/vehicle.ts` (`stepCar`), `game/cars.ts` (`CarSpec`),
`game/math.ts`, `game/world.ts`, `game/collide.ts`, `game/race.ts`,
`game/planner.ts`. SI birimleri (m, s, kg, N), dünya düzlemi x-z, θ=0 → +z.
Sabit adım 1/120 sn; fizik deterministik.

## Model: İki Akslı Bisiklet + Pacejka Benzeri Lastik

```ts
// lastik: B·C·D ≈ köşe sertliği, C ≈ 1.6 tepe sonrası hafif düşüş verir
const tireCurve = (slip: number, stiffness: number) => {
  const C = 1.6, B = stiffness / C
  return Math.sin(C * Math.atan(B * slip))
}

// adım başı (özet)
const Iz = m * (len * len + width * width) / 12
const wt = m * accLongPrev * cgHeight / L          // ağırlık aktarımı
const Fzf = max(0.15*m*g, m*g*b/L - wt), Fzr = max(0.15*m*g, m*g*a/L + wt)
const vxAbs = max(|vx|, 2.2)                         // düşük hızda payda tabanı: titreme yok
const alphaF = atan2(vy + r*a, vxAbs) - steer*sign(vx)
const alphaR = atan2(vy - r*b, vxAbs)
Fyf = -mu*Fzf*tireCurve(alphaF, cornerF)
Fyr = -mu*Fzr*tireCurve(alphaR, cornerR)            // arka: çekişle sürtünme çemberini paylaşır
drag = 0.42*vx*|vx| + 14*vx                          // aero + yuvarlanma
```

## Kritik Ayrıntılar

| Konu | Çözüm | Neden |
|---|---|---|
| Sürtünme çemberi | `hypot(Fx, Fy) > mu·Fz` ise ikisi de oranla küçülür, fazlası patinaj | Gaz drifti kendiliğinden doğar |
| El freni | Arka tekerlek kilitli: kuvvet temas noktası kayma hızına ters, `muSlide ≈ 0.30-0.38` | Gerçekçi kayma, sabit sayı değil |
| Düşük hız | `blend = clamp(1 - (v - 1.5) / 3.5)` ile kinematik modele geçiş (`yaw = v·tan(δ)/L`) | Park ederken titreme ve yan kayma yok |
| Pedalsız yavaşlama | `IDLE_DECEL 0.6`, `ENGINE_BRAKE 1.3` m/sn², 2-6 m/sn arası yumuşak geçiş | Telefonda "gazdan çekince yavaşlamıyor" şikâyeti |
| Hıza duyarlı direksiyon | Azami açı `1 / (1 + max(0, v - 8) · 0.045)` | Otoyolda tek dokunuşta takla yok |
| Sürüş yardımı (ESP) | `assist` 0..1, kayma > `SPIN_GUARD 0.87` rad ise yalpayı kinematik hedefe çek | Yeni oyuncu dönüp kalmaz |
| Drift denetimi | Gövde açısı hedefe `DRIFT_HOLD 2.2`/sn akar, en çok `DRIFT_MAX 0.9`; gazla arka tutuş `DRIFT_SUSTAIN 0.32` oranında düşer; el freninde `HB_KICK 2.6` | Her arabada aynı gazla aynı kayma |
| Vites | `GEAR_RATIOS [3.4, 2.1, 1.45, 1.1, 0.88, 0.72]`, `FINAL_DRIVE 3.9`; devir ses ve göstergeye | Motor sesi gerçek devirle |
| Yokuş | Yerçekiminin boyuna bileşeni; el freni yokuşta statik tutar | Park bölümlerinde zemin eğimi |
| Nitro | Lastik çemberinden bağımsız itiş, son hıza yaklaştıkça söner | Arcade his |

## Araç Tanımı (`CarSpec`)

Gerçek araca yakın kütle, aks aralığı, güç; tutuş katsayıları oynanış için
biraz cömert. Örnek (Kartal, arkadan itişli): kütle 980 kg, aks 2,45 m,
CG öne 1,15 m, CG yükseklik 0,52 m, güç 95 kW, `maxDrive` 8200 N, `maxBrake`
12000 N, son hız 46 m/sn, `maxSteer` 0,62 rad, `steerRate` 4,2 rad/sn,
`mu` 1,05, köşe sertliği ön 17 / arka 14, `muSlide` 0,3. Gösterge değerleri
(hız, ivme, yol, drift 0-5) seçim ekranında.

## Çarpışma

- OBB/daire SAT, temas normali ve derinlik; itki tepkisi (geri sekme
  e = 0,12, sürtünme 0,4·j). Duvar sürtme sesi ve kıvılcım hızla orantılı.
- Park algılama: araç köşeleri hedef dikdörtgen içinde, pay 0,25 m, açı
  ≤ 15°, 1,2 sn tutunca geçer. Sensör: 4 m, 8 bölge (park sensörü sesi).

## Oyunlaştırma

- Drift puanı: kayma açısı × hız × süre, kesintisiz zincir çarpanı.
- Yarış: kaplumbağa grafiğiyle çizilen pist, köşe eğriliğinden hız profili
  (`speedProfile`), şeritli rakip yapay zekâsı (Parkizane `game/race.ts`).
- Bölüm çözülebilirliği: hibrit A* planlayıcı her park bölümünü doğrular
  (`game/planner.ts`, `scripts/verify-levels.ts`).

## Görsel ve Girdi

- Görsel süspansiyon: gövde eğimi boyuna/yanal ivmeden, yay ile (fizik
  etkilenmez) — `PlayerCar.tsx`.
- Klavye `e.code` ile (düzen bağımsız), direksiyon rampası; dokunmatikte
  sürükle direksiyon (90 px = tam kilit), gaz/fren düğmeleri
  (`components/ui/TouchHud.tsx`).
- Kovalama kamerası hızla uzaklaşır, FOV açılır.

## Sektör Kaynakları (yeni araç oyununda bak)

- Marco Monster "Car Physics for Games" (bisiklet modeli, klasik kaynak).
- Pacejka "Magic Formula" (B, C, D, E katsayıları; biz sade hâlini kullanıyoruz).
- 3B ve süspansiyon gerektiğinde Rapier `DynamicRayCastVehicleController`
  (`@dimforge/rapier3d`); arcade için kendi modelimiz daha kontrollü.
