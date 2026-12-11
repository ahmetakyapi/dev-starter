/**
 * Sabit adımlı oyun döngüsü: fizik her zaman aynı `dt` ile döner, çizim iki
 * durum arasını `alpha` ile gösterir. 60, 120 ya da 144 Hz ekranda oyun aynı
 * oynanır; kare düşünce "ölüm sarmalı" `maxFrame` ve `maxSteps` ile kesilir.
 *
 * Kaynak: sek-sek `components/Game.tsx` (STEP = 1/120, kare tavanı 0.05 s) ve
 * Parkizane `game/world.ts` (`advance`). Yöntem: Glenn Fiedler, "Fix Your
 * Timestep!".
 *
 * Kullanım: projeye `game/core/fixed-step.ts` olarak kopyala. Saf TS, DOM yok.
 *
 *   const loop = createFixedStep({ step: 1 / 120 })
 *   function frame(now: number) {
 *     const alpha = loop.advance(
 *       now,
 *       (dt, first) => { prev = snapshot(world); world.step(dt, first ? pressed : held) },
 *       () => input.sample(),
 *     )
 *     draw(prev, world, alpha)
 *     requestAnimationFrame(frame)
 *   }
 *
 * `first`: bu karedeki ilk adım. Tek seferlik basışlar (zıplama, atılma) yalnız
 * ilk adımda okunur; yoksa 120 Hz adımda bir basış iki kez sayılır.
 */

export interface FixedStepOptions {
  /** Adım süresi (saniye). Varsayılan 1/120. */
  step?: number
  /** Bir karede işlenecek en uzun süre (saniye); sekme dönüşü sıçramasını keser. */
  maxFrame?: number
  /** Bir karede en fazla adım. Varsayılan ceil(maxFrame / step). */
  maxSteps?: number
}

export interface FixedStep {
  /**
   * Kare zamanını (ms, `requestAnimationFrame` ya da `performance.now()`)
   * ilerletir, gereken sayıda adım koşar ve çizim için 0..1 `alpha` döner.
   * İlk çağrı saati kurar, adım koşmaz ve 0 döner.
   */
  advance(nowMs: number, run: (dt: number, first: boolean) => void, beforeSteps?: () => void): number
  /** Duraklatma dönüşü: birikimi sıfırlar, bir sonraki `advance` saati yeniden kurar. */
  reset(): void
  /** Ağır çekim / hızlı ileri (1 = normal). Adım süresi değişmez, yalnız akış hızı. */
  setScale(scale: number): void
  /** Şimdiye kadar koşan toplam adım. */
  readonly steps: number
}

export function createFixedStep(options: FixedStepOptions = {}): FixedStep {
  const step = options.step ?? 1 / 120
  const maxFrame = options.maxFrame ?? 0.05
  const maxSteps = options.maxSteps ?? Math.ceil(maxFrame / step)
  let last: number | null = null
  let acc = 0
  let scale = 1
  let total = 0
  // Kayan nokta birikimi 0.05 - 4 × 0.01'i 0.00999… yapar; adım kaçmasın.
  const ready = () => acc >= step - 1e-9

  return {
    advance(nowMs, run, beforeSteps) {
      if (last === null) {
        last = nowMs
        return 0
      }
      const frame = Math.min(Math.max((nowMs - last) / 1000, 0), maxFrame)
      last = nowMs
      acc += frame * scale
      let n = 0
      if (ready() && beforeSteps) beforeSteps()
      while (ready() && n < maxSteps) {
        run(step, n === 0)
        acc -= step
        n++
      }
      // Tavana takıldıysa kalan birikim atılır: oyun yavaşlar ama yetişmeye çalışıp donmaz.
      if (n === maxSteps && ready()) acc = 0
      total += n
      return Math.max(0, acc) / step
    },
    reset() {
      last = null
      acc = 0
    },
    setScale(s) {
      scale = Math.max(0, s)
    },
    get steps() {
      return total
    },
  }
}
