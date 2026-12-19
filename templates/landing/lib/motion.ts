import type { Transition, Variants } from "motion/react";

/**
 * Hareket sözleşmesi. Bu dosya "use client" DEĞİL: sabitler sunucu
 * bileşenlerinden de okunabilsin diye. `"use client"` bir modülden dışa
 * aktarılan değer sunucuya gerçek değer olarak gelmez, istemci referansına
 * dönüşür ve bunu ne derleyici ne çalışma zamanı söyler.
 *
 * CSS tarafının karşılığı `--ease-brand` (app/globals.css); iki eğri aynı.
 * Öteki üç eğri de orada yan yana: `--ease-brand-in`, `--ease-loop`, `--ease-move`.
 */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Çıkış eğrisi: yavaş başlar, hızlanarak gider (`--ease-brand-in`). */
export const EASE_IN = [0.64, 0, 0.78, 0] as const;
/** Döngü eğrisi: iki ucu eşit yumuşar, nefes ve salınım (`--ease-loop`). */
export const EASE_LOOP = [0.37, 0, 0.63, 1] as const;
/** Taşıma eğrisi: yer değiştiren öğe ortada hızlanır, 400–600 ms (`--ease-move`). */
export const EASE_MOVE = [0.76, 0, 0.24, 1] as const;

export const DUR = { fast: 0.16, base: 0.28, slow: 0.5, page: 0.6 } as const;

export const SPRING = {
  snappy: { type: "spring", stiffness: 500, damping: 40 },
  soft: { type: "spring", stiffness: 120, damping: 22, mass: 0.8 },
} as const satisfies Record<string, Transition>;

export const STAGGER = 0.06;

/**
 * Çıkış geçişi: süre girişin %55'i (milisaniyeye yuvarlı saniye), eğri
 * `EASE_IN`. Kapanan şey beklenmez, hızlanarak gider.
 * Kullanım: `exit={{ opacity: 0, transition: exitOf(DUR.fast) }}`.
 * Yalnız süre gerekirse `exitOf(d).duration`.
 */
export function exitOf(enter: number): Transition {
  return { duration: Math.round(enter * 0.55 * 1000) / 1000, ease: EASE_IN };
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DUR.base, ease: EASE } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: { opacity: 1, scale: 1, transition: { duration: DUR.base, ease: EASE } },
};

/** Kapsayıcı varyantı: çocuklar `STAGGER` aralıkla sırayla gelir. */
export function stagger(delay = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: STAGGER, delayChildren: delay } },
  };
}
