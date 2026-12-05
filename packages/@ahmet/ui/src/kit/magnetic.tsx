// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { m, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Mıknatıs sarmalayıcı: içindeki öğe imlece doğru birkaç piksel çekilir,
 * imleç ayrılınca yayla yerine döner. Butonun "basılabilir" olduğunu imleç
 * daha üstüne gelmeden söyler.
 *
 * NE ZAMAN: sayfanın TEK asıl eylem butonunda (kahramandaki "Hemen Başla",
 * fiyat kartındaki "Planı Seç"). NE ZAMAN DEĞİL: sayfada birden çok öğede
 * (her şey çekilirse hiçbir şey öne çıkmaz, imleç yapışkan hissedilir);
 * liste satırı, menü öğesi, form alanı, ikon butonu dizisi. Kartın kendisini
 * eğmek için `tilt-card`.
 *
 * NASIL ÇALIŞIR: imlecin öğe merkezine uzaklığı yarı boyuta oranlanır ve
 * `strength` piksele sınırlanır (varsayılan 6; 12'nin üstü tıklama hedefini
 * imlecin altından kaçırır). Konum motion value'da durur, React durumunda
 * DEĞİL: fare kıpırdadıkça ağaç yeniden çizilmez. Yalnız `transform`
 * değişir; düzen kaymaz, komşu öğeler yerinden oynamaz.
 *
 * YALNIZ `(hover: hover) and (pointer: fine)` ve hareket azaltma KAPALIYKEN.
 * Dokunmatikte "üstüne gelme" yoktur; dokunuş öğeyi bir kez çekip bırakır ve
 * buton parmağın altından kayar. Bu iki durumda düz bir `span` çizilir:
 * sunucu çıktısıyla aynı, hidrasyon farkı yok.
 *
 * ERİŞİLEBİLİRLİK: sarmalayıcı anlam taşımaz (rol, ad, odak yok); odak
 * halkası ve 44 px hedef içteki butonun işidir. Klavye odağında öğe
 * kıpırdamaz. Kaydırma en çok `strength` piksel olduğu için tıklanan nokta
 * her an butonun içinde kalır.
 *
 * Kaynak: Canlı Karo turu (yalnız davranış ve yapı).
 *
 *   <Magnetic>
 *     <button type="button" className="min-h-11 rounded-md bg-cta px-5 text-on-brand shadow-cta">Hemen Başla</button>
 *   </Magnetic>
 */

const QUERY = "(hover: hover) and (pointer: fine)";
const PULL_SPRING = { stiffness: 220, damping: 18, mass: 0.6 } as const;
const MAX_STRENGTH = 16;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
// Sunucu işaretçiyi bilemez: efektsiz çizilir, hidrasyondan sonra açılır.
const getServerSnapshot = () => false;

type MagneticProps = {
  children: ReactNode;
  /** En çok kaç piksel çekilir. 4-10 arası; 16 ile sınırlanır. */
  strength?: number;
  /** Efekti kapat (ör. buton devre dışıyken). */
  disabled?: boolean;
  className?: string;
};

export function Magnetic({ children, strength = 6, disabled = false, className }: MagneticProps) {
  const fine = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), PULL_SPRING);
  const y = useSpring(useMotionValue(0), PULL_SPRING);
  const classes = cn("inline-flex", className);

  if (!fine || reduce || disabled) return <span className={classes}>{children}</span>;

  const limit = Math.min(Math.max(strength, 0), MAX_STRENGTH);

  function onMove(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    // Ölçüm çekilmiş kutudan gelir; kayma en çok `limit` px olduğu için oran -1..1 dışına taşsa da kırpılır.
    const nx = (event.clientX - (box.left - x.get()) - box.width / 2) / (box.width / 2);
    const ny = (event.clientY - (box.top - y.get()) - box.height / 2) / (box.height / 2);
    x.set(Math.max(-1, Math.min(1, nx)) * limit);
    y.set(Math.max(-1, Math.min(1, ny)) * limit);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <m.span data-magnetic="" style={{ x, y }} onPointerMove={onMove} onPointerLeave={onLeave} className={classes}>
      {children}
    </m.span>
  );
}
