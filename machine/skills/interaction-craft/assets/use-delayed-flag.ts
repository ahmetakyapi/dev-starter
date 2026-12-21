"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Bekleme göstergesinin bir an görünüp kaybolmasını önler.
 *
 * `active` true olduktan `delay` ms sonra true döner (hızlı biten iş hiç
 * gösterge çizmez); bir kez true olduysa en az `min` ms true kalır (çıkan
 * gösterge yanıp sönmez). Bölge spinner'ı 300 / 500, buton içi 100 / 500.
 *
 *   const { pending } = useFormStatus();
 *   const showSpinner = useDelayedFlag(pending, 100, 500);
 *
 * Sonucun kendisi de alt sınırı beklemeli: `showSpinner` true iken içerik
 * değiştirilmez, gösterge kapanınca değişir.
 */
export function useDelayedFlag(active: boolean, delay = 300, min = 500): boolean {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (active && !shown) {
      const t = window.setTimeout(() => {
        shownAt.current = performance.now();
        setShown(true);
      }, delay);
      return () => window.clearTimeout(t);
    }
    if (!active && shown) {
      const left = Math.max(0, min - (performance.now() - shownAt.current));
      const t = window.setTimeout(() => setShown(false), left);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [active, shown, delay, min]);

  return shown;
}
