/**
 * Oyun hissi için kare hızından bağımsız küçük matematik: kamera yaklaşımı,
 * kritik sönümlü yay, sarsıntı, olasılık ve açı yardımcıları.
 *
 * Kaynak: sek-sek `game/camera.ts` (yaklaşım, yay, sarsıntı) ve Parkizane
 * `game/math.ts`. Hepsi `dt` (saniye) alır: 60 ve 120 Hz'te aynı davranır.
 *
 * Kullanım: projeye `game/core/feel.ts` olarak kopyala. Saf TS, DOM yok.
 */

/** Doğrusal ara değer. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)

/**
 * Hedefe üstel yaklaşım. `keep`: bir saniye sonra kalan mesafe oranı
 * (0.001 = sert, 0.2 = yumuşak). `cur += (target - cur) * 0.1` her kare
 * yazmak kare hızına bağlıdır; bu değildir.
 */
export function approach(cur: number, target: number, dt: number, keep: number): number {
  return cur + (target - cur) * (1 - Math.pow(keep, dt))
}

/**
 * Kritik sönümlü yay: hedefe taşmadan ve titremeden oturur; hız sürekli
 * kalır (kamera "yapışmaz"). `keep` yaklaşımdakiyle aynı anlamda.
 * Dönen: [yeni konum, yeni hız].
 */
export function spring(cur: number, vel: number, target: number, dt: number, keep: number): [number, number] {
  const w = -2 * Math.log(keep)
  const c1 = cur - target
  const c2 = vel + w * c1
  const e = Math.exp(-w * dt)
  return [target + (c1 + c2 * dt) * e, (c2 - w * (c1 + c2 * dt)) * e]
}

/**
 * Sarsıntı ofseti. Rastgele değil, üst üste binen sinüsler: belirlenimci,
 * tekrar oynatmada aynı. `amp` küçükken karesel söner (titreme olmaz).
 */
export function shakeOffset(t: number, amp: number): { x: number; y: number } {
  if (amp <= 0) return { x: 0, y: 0 }
  const a = amp * Math.min(1, amp / 3) * 0.5
  return {
    x: a * (Math.sin(t * 47) * 0.6 + Math.sin(t * 73 + 1.7) * 0.4),
    y: a * (Math.sin(t * 53 + 0.6) * 0.6 + Math.sin(t * 79 + 2.9) * 0.4),
  }
}

/**
 * "60 FPS'te kare başına p" olasılığını `dt` için çevirir. Parçacık ya da
 * toz çıkarma oranı 120 Hz ekranda iki katına çıkmaz.
 */
export function chance(p60: number, dt: number): number {
  return 1 - Math.pow(1 - clamp(p60, 0, 1), dt * 60)
}

/** Değeri hedefe en fazla `maxDelta` adımla götürür (hızlanma, sürtünme). */
export function moveTo(cur: number, target: number, maxDelta: number): number {
  if (Math.abs(target - cur) <= maxDelta) return target
  return cur + Math.sign(target - cur) * maxDelta
}

/** Açıyı (-π, π] aralığına sarar. */
export function wrapAngle(a: number): number {
  const t = (a + Math.PI) % (Math.PI * 2)
  return (t <= 0 ? t + Math.PI * 2 : t) - Math.PI
}

/** En kısa yoldan açı ara değeri (araç yönü, kamera dönüşü). */
export function lerpAngle(a: number, b: number, t: number): number {
  return a + wrapAngle(b - a) * t
}
