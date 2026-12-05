// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, ChevronsRight } from "lucide-react";
import { animate, m, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { SPRING } from "../variants";
import { cn } from "../utils";

/**
 * Kaydırarak onayla: tutamak izin sonuna kadar sürüklenince eylem onaylanır;
 * erken bırakılırsa tutamak yayla başa döner ve hiçbir şey olmaz. İz,
 * tutamağın arkasında dolarak ne kadar yol kaldığını gösterir. Onaydan
 * sonra bileşen KİLİTLENİR ("Onaylandı" + onay işareti).
 *
 * NE ZAMAN: bir kez yapılan, kazara dokunuşla tetiklenmemesi gereken ve
 * çoğunlukla telefonda verilen onay (ödemeyi gönder, teslimatı onayla,
 * vardiyayı kapat). NE ZAMAN DEĞİL: sık yapılan eylem (her seferinde
 * kaydırmak yorar; düz buton), geri alınamaz ve sonucu yazıyla okunması
 * gereken eylem (hesap silme; `dialog` içinde onay). `hold-button` ile
 * fark: hold-button satır içine sığan, masaüstünde de rahat, tekrar
 * kullanılabilen diyalogsuz onaydır; slide-confirm tam genişlik iz ister,
 * tek seferliktir ve başparmakla sürüklemeye göre biçimlenmiştir.
 *
 * KLAVYE (seçilen eşdeğer: `role="slider"`, Enter basılı tutma DEĞİL):
 * tutamak odaklanır; Sağ/Yukarı ok `step` kadar (varsayılan %10) ilerletir,
 * Sol/Aşağı ok geri alır, Home başa döner, End doğrudan onaylar. Oklarla
 * %100'e varmak da onaydır. Odak onaylamadan ayrılırsa tutamak başa döner:
 * yarım kalmış bir onay ekranda asılı durmaz. Kısayol ekran okuyucuya
 * `aria-describedby` ile söylenir.
 *
 * NASIL ÇALIŞIR: ilerleme tek bir `--p` (0..1) değişkenidir. Tutamak
 * `translate: calc(var(--p) * (100cqw - genişlik))` ile kayar (iz bir
 * boyut kabıdır, ölçüm ve yeniden boyutlanma dinleyicisi gerekmez); dolgu
 * `clip-path` ile açılır. Yalnız `transform` ve `clip-path` değişir, düzen
 * kaymaz. İşaretçi `threshold` (varsayılan 0,9) ötesinde bırakılırsa onay;
 * `onConfirm` bir kez çağrılır.
 *
 * SIFIRLAMA: bileşen onaydan sonra kendi kendine açılmaz. Yeniden
 * kullanmak için `key` değiştir (`<SlideConfirm key={siparis.id} … />`);
 * yeni `key` yeni bir örnek kurar.
 *
 * ERİŞİLEBİLİRLİK: `aria-valuenow` + `aria-valuetext` ("Yüzde 40",
 * "Onaylandı"); ad `label`den gelir, görünen yazı aynı metindir. Devre
 * dışıyken iz yazısı soldurulmaz (okunur kalır), tutamak nötr olur. Sonuç
 * `role="status"` bölgesinde okunur. Tutamak 48 px. Hareketi azaltanda geri
 * dönüş ve onaya oturma anında olur; dolgu görünür kalır (süs değil,
 * ilerlemenin kendisi).
 *
 * Kaynak: Canlı Karo turu (yalnız davranış ve yapı).
 *
 *   <SlideConfirm key={order.id} label="Ödemek İçin Kaydır" confirmedLabel="Ödeme Gönderildi" onConfirm={() => pay(order)} />
 */

const CSS = `
.ui-slide-confirm { container-type: inline-size; }
.ui-slide-handle { translate: calc(var(--p, 0) * (100cqw - 3rem)) 0; }
.ui-slide-fill { clip-path: inset(0 calc((1 - var(--p, 0)) * (100% - 3.5rem)) 0 0 round 9999px); }`;

type SlideConfirmProps = {
  /** Eylemin adı ve izdeki yazı. */
  label?: string;
  /** Onaydan sonra izde ve ekran okuyucuda okunan metin. */
  confirmedLabel?: string;
  /** Klavye ipucu (yalnız ekran okuyucu). */
  hint?: string;
  onConfirm: () => void;
  /** İşaretçi bu oranın ötesinde bırakılırsa onay (0,5-1). */
  threshold?: number;
  /** Ok tuşunun adımı, yüzde. */
  step?: number;
  disabled?: boolean;
  className?: string;
};

export function SlideConfirm({
  label = "Onaylamak İçin Kaydır",
  confirmedLabel = "Onaylandı",
  hint = "Sağ ok ilerletir, End tuşu onaylar.",
  onConfirm,
  threshold = 0.9,
  step = 10,
  disabled = false,
  className,
}: SlideConfirmProps) {
  const hintId = useId();
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [value, setValue] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const release = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      anim.current?.stop();
      release.current?.();
    },
    [],
  );

  const locked = disabled || confirmed;

  function settle(to: number) {
    anim.current?.stop();
    if (reduce) progress.set(to);
    else anim.current = animate(progress, to, SPRING.snappy);
  }

  function goTo(percent: number) {
    const next = Math.max(0, Math.min(100, Math.round(percent)));
    if (next >= 100) {
      setValue(100);
      setConfirmed(true);
      settle(1);
      onConfirm();
      return;
    }
    setValue(next);
    settle(next / 100);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (locked || event.button !== 0 || !track.current) return;
    const handle = event.currentTarget;
    const travel = track.current.clientWidth - handle.offsetWidth - handle.offsetLeft * 2;
    if (travel <= 0) return;
    anim.current?.stop();
    const startX = event.clientX;
    const startP = progress.get();
    let latest = startP;
    setDragging(true);

    const move = (e: PointerEvent) => {
      latest = Math.max(0, Math.min(1, startP + (e.clientX - startX) / travel));
      progress.set(latest);
      setValue(Math.round(latest * 100));
    };
    const end = (e: PointerEvent) => {
      release.current?.();
      setDragging(false);
      if (e.type === "pointerup" && latest >= Math.max(0.5, Math.min(1, threshold))) goTo(100);
      else goTo(0);
    };
    release.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      release.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (locked) return;
    const delta: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 2, PageDown: -step * 2 };
    if (event.key in delta) goTo(value + delta[event.key]);
    else if (event.key === "Home") goTo(0);
    else if (event.key === "End") goTo(100);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <style href="ui-slide-confirm" precedence="default">
        {CSS}
      </style>
      <m.div
        ref={track}
        data-confirmed={confirmed ? "" : undefined}
        style={{ "--p": progress } as unknown as CSSProperties}
        className={cn(
          "ui-slide-confirm relative flex h-14 w-full min-w-48 items-center rounded-full bg-surface-sunken p-1 select-none",
          className,
        )}
      >
        <span aria-hidden className="ui-slide-fill absolute inset-0 rounded-full bg-primary-wash" />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center gap-2 px-14 text-center text-base font-semibold",
            confirmed ? "text-primary-ink" : "text-body",
          )}
        >
          <span className="truncate">{confirmed ? confirmedLabel : label}</span>
        </span>
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-describedby={hintId}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={confirmed ? confirmedLabel : `Yüzde ${value}`}
          aria-disabled={disabled || undefined}
          aria-readonly={confirmed || undefined}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!locked && !dragging && value > 0) goTo(0);
          }}
          className={cn(
            "ui-slide-handle relative grid size-12 shrink-0 touch-none place-items-center rounded-full",
            // Devre dışı: iz yazısı okunur kalır (soldurulmaz), tutamak eylem rengini bırakır.
            disabled ? "bg-overlay text-muted shadow-raised" : "bg-cta text-on-brand shadow-cta",
            disabled ? "cursor-not-allowed" : confirmed ? "cursor-default" : dragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {confirmed ? <Check aria-hidden className="size-5" strokeWidth={2.5} /> : <ChevronsRight aria-hidden className="size-5" />}
        </div>
        <span id={hintId} className="sr-only">
          {hint}
        </span>
        <span role="status" className="sr-only">
          {confirmed ? confirmedLabel : ""}
        </span>
      </m.div>
    </>
  );
}
