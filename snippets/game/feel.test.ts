import { describe, expect, it } from 'vitest'

import { approach, chance, lerpAngle, moveTo, shakeOffset, spring, wrapAngle } from './feel'

const run = (hz: number, f: (dt: number) => void) => {
  for (let i = 0; i < hz; i++) f(1 / hz)
}

describe('feel', () => {
  it('approach kare hızından bağımsız', () => {
    let a = 0
    let b = 0
    run(60, (dt) => (a = approach(a, 10, dt, 0.01)))
    run(144, (dt) => (b = approach(b, 10, dt, 0.01)))
    expect(a).toBeCloseTo(9.9, 5)
    expect(b).toBeCloseTo(a, 6)
  })

  it('spring hedefi aşmadan oturur', () => {
    let x = 0
    let v = 0
    let max = 0
    run(120, (dt) => {
      ;[x, v] = spring(x, v, 1, dt, 0.001)
      max = Math.max(max, x)
    })
    expect(max).toBeLessThanOrEqual(1 + 1e-9)
    expect(x).toBeCloseTo(1, 2)
  })

  it('shakeOffset belirlenimci ve sıfırda durgun', () => {
    expect(shakeOffset(1.23, 4)).toEqual(shakeOffset(1.23, 4))
    expect(shakeOffset(5, 0)).toEqual({ x: 0, y: 0 })
  })

  it('chance 60 Hz ile 120 Hz arasında aynı beklenen sıklığı verir', () => {
    const at60 = chance(0.1, 1 / 60)
    const at120 = chance(0.1, 1 / 120)
    expect(at60).toBeCloseTo(0.1, 10)
    expect(1 - (1 - at120) ** 2).toBeCloseTo(at60, 10)
  })

  it('moveTo, wrapAngle, lerpAngle', () => {
    expect(moveTo(0, 10, 3)).toBe(3)
    expect(moveTo(9, 10, 3)).toBe(10)
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI)
    expect(wrapAngle(-Math.PI / 2)).toBeCloseTo(-Math.PI / 2)
    expect(lerpAngle(Math.PI * 0.9, -Math.PI * 0.9, 0.5)).toBeCloseTo(Math.PI, 5)
  })
})
