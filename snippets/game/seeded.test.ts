import { describe, expect, it } from 'vitest'

import { gameDay, hashSeed, mulberry32, pick, randInt, shuffle } from './seeded'

describe('seeded', () => {
  it('aynı tohum aynı diziyi üretir', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    const xs = Array.from({ length: 5 }, () => a())
    expect(Array.from({ length: 5 }, () => b())).toEqual(xs)
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true)
    expect(mulberry32(43)()).not.toBe(xs[0])
  })

  it('hashSeed kararlı ve ayırt edici', () => {
    expect(hashSeed('2026-12-11:gunluk')).toBe(hashSeed('2026-12-11:gunluk'))
    expect(hashSeed('a')).not.toBe(hashSeed('b'))
  })

  it('randInt iki ucu kapsar, shuffle girdiyi bozmaz', () => {
    const rng = mulberry32(7)
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) seen.add(randInt(rng, 1, 3))
    expect([...seen].sort()).toEqual([1, 2, 3])
    const src = [1, 2, 3, 4, 5]
    const out = shuffle(rng, src)
    expect(src).toEqual([1, 2, 3, 4, 5])
    expect([...out].sort()).toEqual(src)
    expect(() => pick(rng, [])).toThrow()
  })

  it('oyun günü TRT 09:00da döner', () => {
    // 2026-12-11 08:59 TRT = 05:59 UTC → hâlâ 10 Aralık
    expect(gameDay(new Date('2026-12-11T05:59:00Z'))).toBe('2026-12-10')
    expect(gameDay(new Date('2026-12-11T06:00:00Z'))).toBe('2026-12-11')
    expect(gameDay(new Date('2026-12-11T06:00:00Z'), 0, 'UTC')).toBe('2026-12-11')
  })
})
