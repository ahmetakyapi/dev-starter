// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Eğilen kart: imleç kartın üstünde gezerken kart o yöne birkaç derece
 * yatar ve imlecin altında yumuşak bir parlama gezer; imleç ayrılınca kart
 * yayla düzleşir, parlama söner. Kartın "elle tutulur bir yüzey" olduğunu
 * söyler.
 *
 * NE ZAMAN: vitrin değeri taşıyan TEK ya da birkaç kart (plan kartı, üyelik
 * kartı, öne çıkan çalışma, ürün görseli). NE ZAMAN DEĞİL: uzun metinli ya
 * da form içeren kart (eğim okumayı ve hedef almayı zorlaştırır), tablo
 * satırı, onlarca kartlık ızgara (her biri kıpırdarsa sayfa sallanır).
 * Tek bir butonu imlece çekmek için `magnetic`.
 *
 * NASIL ÇALIŞIR: imlecin karttaki konumu -0,5..0,5 aralığına oranlanır;
 * `rotateX/rotateY` yaylı motion value'dur (React yeniden çizmez). Açı
 * `maxTilt` derecedir (varsayılan 6) ve 8 ile SINIRLANIR: daha fazlası kart
 * içi metnin satırlarını gözle görülür biçimde yamultur. Parlama ayrı bir
 * katmandır (`pointer-events-none`, `aria-hidden`), içeriğin ÜSTÜNDE ama
 * düşük alfalı durur: metin kontrastını ölçülebilir biçimde düşürmez.
 * `glare={false}` yalnız eğim bırakır. Yalnız `transform` ve `opacity`
 * değişir; düzen kaymaz.
 *
 * YALNIZ `(hover: hover) and (pointer: fine)` ve hareket azaltma KAPALIYKEN.
 * Dokunmatikte ve hareketi azaltanda düz `div` çizilir (parlama katmanı da
 * yok): sunucu çıktısıyla aynı.
 *
 * ERİŞİLEBİLİRLİK: sarmalayıcı rol ve odak eklemez; içerik (`children`)
 * kendi başlığını, bağlantısını ve odak halkasını taşır. Klavyeyle gezerken
 * kart eğilmez. Yüzeyi (`bg-overlay`, köşe, dolgu) `className` ile ver;
 * parlama köşeyi karttan devralır (`rounded-[inherit]`).
 *
 * Kaynak: Canlı Karo turu (yalnız davranış ve yapı).
 *
 *   <TiltCard className="rounded-xl bg-overlay p-6 shadow-raised">
 *     <h3 className="text-strong">Ekip Planı</h3>
 *     <p className="text-body">Aylık ₺490, on kullanıcıya kadar.</p>
 *   </TiltCard>
 */

const QUERY = "(hover: hover) and (pointer: fine)";
const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.7 } as const;
const TILT_LIMIT = 8;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
// Sunucu işaretçiyi bilemez: efektsiz çizilir, hidrasyondan sonra açılır.
const getServerSnapshot = () => false;

type TiltCardProps = {
  children: ReactNode;
  /** En büyük eğim (derece). 3-6 okunur kalır; 8 ile sınırlanır. */
  maxTilt?: number;
  /** İmleci izleyen parlama katmanı. */
  glare?: boolean;
  /** Efekti kapat. */
  disabled?: boolean;
  className?: string;
};

export function TiltCard({ children, maxTilt = 6, glare = true, disabled = false, className }: TiltCardProps) {
  const fine = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const reduce = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), TILT_SPRING);
  const rotateY = useSpring(useMotionValue(0), TILT_SPRING);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useSpring(useMotionValue(0), TILT_SPRING);
  const background = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, color-mix(in oklab, var(--color-on-brand) 16%, transparent), transparent 62%)`;

  if (!fine || reduce || disabled) return <div className={cn("relative", className)}>{children}</div>;

  const limit = Math.min(Math.max(maxTilt, 0), TILT_LIMIT);

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    const ny = Math.max(0, Math.min(1, (event.clientY - box.top) / box.height));
    rotateX.set((0.5 - ny) * 2 * limit);
    rotateY.set((nx - 0.5) * 2 * limit);
    glareX.set(nx * 100);
    glareY.set(ny * 100);
    glareOpacity.set(1);
  }

  function onLeave() {
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  }

  return (
    <m.div
      data-tilt=""
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("relative", className)}
    >
      {children}
      {glare ? (
        <m.span
          aria-hidden
          data-tilt-glare=""
          style={{ background, opacity: glareOpacity }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
    </m.div>
  );
}
