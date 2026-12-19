# Hareket — Kod

Sayılar SKILL.md § 7'de, tek yerde. Burada yalnız uygulama: önce CSS (basış ve
üzerine gelme için yeter), tek seferlik eylemler için `motion/react`.

## 1. Kabuk

```tsx
// Dekoratif: yanında metin var, alt boş. Boyut taban, kaynak @1x/@2x.
<span className="nesne-ikon" data-eylem="bas">
  <img
    src="/ikonlar/zil@1x.png"
    srcSet="/ikonlar/zil@1x.png 1x, /ikonlar/zil@2x.png 2x"
    width={96}
    height={96}
    alt=""
    draggable={false}
    loading="lazy"
    decoding="async"
  />
</span>
```

Next projesinde `next/image`: `src="/ikonlar/zil@2x.png" width={96} height={96} alt=""`;
Next 1x/2x ve WebP/AVIF'i kendisi çıkarır. Ekranın ilk görünen ikonunda
`loading="lazy"` yerine `priority` (en çok bir iki tane).

Hareket her zaman ikonun kendisinde değil kabukta olur: `img` sabit kalır,
böylece `srcSet` değişince ya da görsel geç yüklenince animasyon sıfırlanmaz.

## 2. CSS: Basış, Üzerine Gelme, Zemin Gölgesi

```css
.nesne-ikon {
  position: relative;
  display: inline-grid;
  transform-origin: 50% 90%;           /* nesnenin bastığı yer: dönme ve ezilme tabandan */
  transition: transform 220ms var(--ease-brand);
}
.nesne-ikon img { display: block; width: 100%; height: auto; }

/* Zemin gölgesi: yalnız --golgesiz kesilmiş ikonlarda (sonradan-isleme.md § 4) */
.nesne-ikon[data-golge]::after {
  content: "";
  position: absolute;
  inset: auto 20% 6% 20%;
  height: 7%;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--color-strong) 22%, transparent), transparent);
  transition: transform 240ms var(--ease-brand), opacity 240ms var(--ease-brand);
  z-index: -1;
}

/* Basış: kart (button) basıldığında içindeki ikon */
button:active .nesne-ikon,
a:active .nesne-ikon { transform: translateY(3%) scale(0.97); transition-duration: 100ms; }

/* Üzerine gelme yalnız gerçek imleçte; dokunmatikte takılı kalmaz */
@media (hover: hover) and (pointer: fine) {
  button:hover .nesne-ikon:not([data-eylem="yok"]),
  a:hover .nesne-ikon:not([data-eylem="yok"]) { transform: translateY(-4%); transition-duration: 240ms; }
  button:hover .nesne-ikon[data-golge]::after,
  a:hover .nesne-ikon[data-golge]::after { transform: scale(0.85); opacity: 0.7; }
}

@media (prefers-reduced-motion: reduce) {
  .nesne-ikon, .nesne-ikon::after { transition: opacity 150ms linear; transform: none !important; }
}
```

Çıkış (imleç ayrılınca) giriş süresinin %55'i: kabuktaki temel `transition`
220 ms, üzerine gelmede 240 ms'ye çıkıp ayrılınca 130 ms'ye inmesi için projede
`exitOf` yardımcısı varsa o kullanılır; yoksa 220 ms bırakılır, fark küçük.

## 3. motion/react: Tek Seferlik Eylem ve Seçili Hal

```tsx
"use client";
import { m, useAnimate, useReducedMotion } from "motion/react";
import { useEffect, useImperativeHandle, type Ref } from "react";

const EASE_BRAND = [0.22, 1, 0.36, 1] as const;
const EASE_MOVE = [0.76, 0, 0.24, 1] as const; // --ease-move (guides/04 § 2)

export const EYLEM = {
  sallan: { rotate: [0, 6, -4, 2, 0], times: [0, 0.18, 0.45, 0.72, 1], duration: 0.6 },
  zipla: { y: ["0%", "-6%", "0%", "0.6%", "0%"], times: [0, 0.4, 0.75, 0.88, 1], duration: 0.52 },
  bas: { y: ["0%", "3%", "0%"], scale: [1, 0.97, 1], times: [0, 0.31, 1], duration: 0.32 },
} as const;

type Eylem = keyof typeof EYLEM;
export type NesneIkonRef = { oynat: () => Promise<void> };

export function NesneIkon({ src, eylem = "bas", secili = false, ref }: {
  src: { x1: string; x2: string }; eylem?: Eylem | "don" | "yok"; secili?: boolean; ref?: Ref<NesneIkonRef>;
}) {
  const [scope, animate] = useAnimate();
  const azalt = useReducedMotion();

  useImperativeHandle(ref, () => ({
    async oynat() {
      if (azalt || eylem === "yok" || eylem === "don") return;
      const e = EYLEM[eylem];
      const { duration, times, ...degerler } = e;
      await animate(scope.current, degerler, { duration, times, ease: EASE_MOVE });
    },
  }), [animate, azalt, eylem, scope]);

  return (
    <m.span
      ref={scope}
      className="nesne-ikon"
      style={{ transformPerspective: 600 }}
      initial={false}
      animate={eylem === "don" ? { rotateY: secili ? 0 : -18 } : undefined}
      transition={azalt ? { duration: 0 } : { duration: 0.42, ease: EASE_BRAND }}
    >
      <img src={src.x1} srcSet={`${src.x1} 1x, ${src.x2} 2x`} width={96} height={96} alt="" draggable={false} />
    </m.span>
  );
}
```

- `oynat()` dokunuşta çağrılır (sekme tıklaması, kart basışı) ve bitince çözülür;
  aynı ikon oynarken yeniden çağrılırsa motion o anki konumdan devam eder, kuyruk
  oluşmaz.
- `bas` burada klavye içindir: Enter/Space ile tetiklenen buton her tarayıcıda
  `:active` almaz, basış görünmez kalır. Fareyle CSS § 2 yeter; ikisi aynı
  sayıları kullanır (100 ms iniş, 220 ms dönüş).
- `don` seçili halin kendisidir: seçili kaldıkça son karede durur, bırakılınca
  geri döner. Hareket azaltmada anında son hal.
- `suzul` döngüsü CSS'tedir (§ 4), JS saatine bağlanmaz.

## 4. Süzülme (bekleme döngüsü)

```css
@keyframes nesne-suzul { 50% { transform: translateY(-2%); } }
.nesne-ikon[data-eylem="suzul"] { animation: nesne-suzul 3200ms var(--ease-move, cubic-bezier(0.76, 0, 0.24, 1)) infinite; }
@media (prefers-reduced-motion: reduce) { .nesne-ikon[data-eylem="suzul"] { animation: none; } }
```

Ekranda en çok bir ikon süzülür (`ikon-denetle.mjs` manifestte ikinciyi `✗`
sayar). Görünüm dışındaysa `animation-play-state: paused` (IntersectionObserver
ya da `content-visibility`). Boş durum ya da yeni açılan bölüm içindir; ızgarada
satır satır süzülen ikonlar sayfayı durgun olmayan bir vitrine çevirir.
