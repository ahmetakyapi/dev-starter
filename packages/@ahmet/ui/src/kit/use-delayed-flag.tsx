// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useEffect, useRef, useState } from "react";

/**
 * Gecikmeli bayrak: bekleme göstergesinin (spinner, çubuk, "Yükleniyor"
 * hapı) bir an görünüp kaybolmasını önleyen kanca.
 *
 * `active` true olduktan `delay` ms sonra true döner: hızlı biten iş hiç
 * gösterge çizmez (0,1 sn altındaki sonuç kendini gösterir). Bir kez true
 * olduysa en az `min` ms true kalır: çıkan gösterge yanıp sönmez.
 *
 *   Bölge göstergesi (liste, panel, rota çubuğu)   300 / 500
 *   Buton içi spinner (buton zaten basılı görünür)  100 / 500
 *
 *   export function SaveButton() {
 *     const [busy, setBusy] = useState(false);
 *     const spinning = useDelayedFlag(busy, 100, 500);
 *     const save = () => {
 *       setBusy(true);
 *       setTimeout(() => setBusy(false), 1200);
 *     };
 *     return (
 *       <button type="button" aria-busy={busy} disabled={busy} onClick={save} className="min-h-11 rounded-lg border border-line px-4 text-small font-medium text-strong">
 *         {spinning ? "Kaydediliyor" : "Kaydet"}
 *       </button>
 *     );
 *   }
 *
 * Bekleme durumunun KENDİSİ (`aria-busy`, tekrar basmayı yutma, devre dışı)
 * gecikmez; yalnız gösterge gecikir. Sonuç da alt sınırı bekleyebilir:
 * gösterge açıkken içerik değiştirilmez, kapanınca değişir.
 *
 * Dosya `.tsx`: kütüphane araçları (`registry:ui`, paket üreticisi)
 * `snippets/ui` içinde yalnız `.tsx` okur; kanca da bileşen gibi kurulur.
 * Kaynak: `machine/skills/interaction-craft/assets/use-delayed-flag.ts`.
 */
export function useDelayedFlag(active: boolean, delay = 300, min = 500): boolean {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (active && !shown) {
      const timer = window.setTimeout(() => {
        shownAt.current = performance.now();
        setShown(true);
      }, delay);
      return () => window.clearTimeout(timer);
    }
    if (!active && shown) {
      const left = Math.max(0, min - (performance.now() - shownAt.current));
      const timer = window.setTimeout(() => setShown(false), left);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [active, shown, delay, min]);

  return shown;
}
