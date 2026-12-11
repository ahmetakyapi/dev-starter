/**
 * Tohumlu rastgelelik ve "oyun günü": aynı tohum her cihazda aynı bölümü,
 * aynı günlük bulmacayı, aynı tekrarı üretir. Simülasyonda `Math.random`
 * yerine bunlar kullanılır.
 *
 * Kaynak: Harfiyen `lib/generator/rng.ts` (mulberry32, karıştırma) ve
 * `lib/date.ts` (TRT 09:00'da dönen oyun günü).
 *
 * Kullanım: projeye `game/core/seeded.ts` olarak kopyala. Saf TS, DOM yok.
 *
 *   const rng = mulberry32(hashSeed(`${gameDay()}:gunluk`))
 *   const level = shuffle(rng, pool).slice(0, 5)
 */

export type Rng = () => number

/** 32 bitlik hızlı tohumlu üreteç; [0, 1) döner. Kriptografik değildir. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Metinden 32 bitlik tohum (FNV-1a). "2026-12-11:gunluk" gibi anahtarlar için. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** [min, max] aralığında tam sayı (iki uç dahil). */
export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

/** Rastgele öğe. Boş dizide hata. */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('pick: boş dizi')
  return items[Math.floor(rng() * items.length)] as T
}

/** Fisher-Yates; yeni dizi döner, girdiyi değiştirmez. */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = out[i] as T
    out[i] = out[j] as T
    out[j] = tmp
  }
  return out
}

/**
 * Oyun günü (YYYY-MM-DD). Gün `resetHour`'da döner, gece yarısında değil:
 * gece oynayan aynı bulmacada kalır. Saat dilimi sunucudan değil `tz`den.
 */
export function gameDay(now: Date = new Date(), resetHour = 9, tz = 'Europe/Istanbul'): string {
  const shifted = new Date(now.getTime() - resetHour * 3_600_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(shifted)
}
