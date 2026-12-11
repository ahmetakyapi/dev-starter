import { describe, expect, it } from 'vitest'

import { createFixedStep } from './fixed-step'

describe('createFixedStep', () => {
  it('ilk çağrı saati kurar, adım koşmaz', () => {
    const loop = createFixedStep({ step: 1 / 100 })
    let n = 0
    expect(loop.advance(1000, () => n++)).toBe(0)
    expect(n).toBe(0)
  })

  it('kare hızından bağımsız aynı sayıda adım koşar', () => {
    const count = (hz: number) => {
      const loop = createFixedStep({ step: 1 / 120 })
      let n = 0
      for (let i = 0; i <= hz; i++) loop.advance((i * 1000) / hz, () => n++)
      return n
    }
    expect(Math.abs(count(60) - 120)).toBeLessThanOrEqual(1)
    expect(Math.abs(count(144) - 120)).toBeLessThanOrEqual(1)
  })

  it('first yalnız karenin ilk adımında true', () => {
    const loop = createFixedStep({ step: 1 / 120 })
    const flags: boolean[] = []
    loop.advance(0, () => {})
    loop.advance(1000 / 30, (_dt, first) => flags.push(first))
    expect(flags[0]).toBe(true)
    expect(flags.slice(1).every((f) => !f)).toBe(true)
    expect(flags.length).toBe(4)
  })

  it('uzun kareyi maxFrame ile keser (sekme dönüşü)', () => {
    const loop = createFixedStep({ step: 1 / 100, maxFrame: 0.05 })
    let n = 0
    loop.advance(0, () => {})
    loop.advance(10_000, () => n++)
    expect(n).toBe(5)
  })

  it('alpha 0..1 arasında kalır ve reset saati yeniden kurar', () => {
    const loop = createFixedStep({ step: 1 / 60 })
    loop.advance(0, () => {})
    const a = loop.advance(25, () => {})
    expect(a).toBeGreaterThanOrEqual(0)
    expect(a).toBeLessThan(1)
    loop.reset()
    let n = 0
    expect(loop.advance(5000, () => n++)).toBe(0)
    expect(n).toBe(0)
  })

  it('setScale(0) oyunu durdurur, beforeSteps yalnız adım varsa çağrılır', () => {
    const loop = createFixedStep({ step: 1 / 60 })
    let sampled = 0
    loop.setScale(0)
    loop.advance(0, () => {})
    loop.advance(100, () => {}, () => sampled++)
    expect(loop.steps).toBe(0)
    expect(sampled).toBe(0)
  })
})
