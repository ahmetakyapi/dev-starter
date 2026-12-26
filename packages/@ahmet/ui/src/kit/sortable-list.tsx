// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { GripVertical, Undo2 } from "lucide-react";
import { LazyMotion, animate, domMax, m, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { SPRING } from "../variants";
import { cn } from "../utils";

/**
 * Sıralanabilir liste: satırlar tutamaçtan sürüklenerek yeniden dizilir;
 * sürüklenen satır imleci izler, ötekiler yayla yer açar. Sıra kullanıcının
 * kendi kararıysa kullanılır.
 *
 * NE ZAMAN: kısa (3-15 öğe), tek sütunlu, sırası ANLAM taşıyan liste
 * (pano bölümleri, onay adımları, menü öğeleri, öncelik sırası).
 * NE ZAMAN DEĞİL: kolonlar arası taşıma (`kanban-board`), yüzlerce satır
 * (kaydırarak sürüklemek eziyet; "Başa Al" eylemi ya da sıra numarası
 * alanı), sırası veriden gelen tablo (`data-table` sütun sıralaması).
 *
 * NASIL ÇALIŞIR: yalnız TUTAMAÇ sürükler (satırın geri kalanı tıklanabilir
 * ve telefonda sayfa kaydırılabilir kalır). Sürüklenen satırın merkezi bir
 * komşunun orta çizgisini geçince ikisi yer değiştirir; komşular `layout`
 * ile kayar (düzen animasyonu `domMax` ister, bileşen kendi ağacında açar:
 * `segmented-control` ile aynı yol). Sıra sürükleme boyunca TASLAKTIR;
 * `onReorder` bırakınca ve yalnız sıra gerçekten değiştiyse BİR kez çağrılır.
 * `items` verilirse kontrollü (yeni diziyi `onReorder`da yaz),
 * `defaultItems` ile kontrolsüz. `undoable` son taşımayı "Geri Al" ile
 * geri sarar.
 *
 * KLAVYE: tutamaç odaktayken Boşluk (ya da Enter) satırı TUTAR, Yukarı/Aşağı
 * ok taşır, Home/End başa/sona götürür, Boşluk BIRAKIR, Esc eski sıraya
 * döndürür. Odak tutulu satırdan ayrılırsa satır olduğu yere bırakılır.
 *
 * ERİŞİLEBİLİRLİK: liste `<ol>` (sıra anlamlı), tutamaç gerçek `<button>`
 * ("Sırala: Rapor", tutuluyken `aria-pressed`), kullanım ipucu
 * `aria-describedby`. Her adım `aria-live` bölgesinde okunur ("Rapor
 * tutuldu, 1. sıra", "Rapor, 2. sıraya taşındı", "Sıralama iptal edildi").
 * Tutamaç 44 px. Hareketi azaltanda satırlar kaymaz, yerine geçer.
 *
 * Öğeler `{ id, label }` taşır: `id` kalıcı anahtar, `label` duyuru ve
 * tutamaç adı. Satırın görünümü `renderItem` ile değişir.
 *
 * Canlı Karo turu.
 *
 *   <SortableList
 *     label="Pano Bölümleri"
 *     defaultItems={[
 *       { id: "ozet", label: "Özet" },
 *       { id: "gelir", label: "Gelir" },
 *       { id: "talepler", label: "Talepler" },
 *     ]}
 *     undoable
 *   />
 */

export type SortableItem = { id: string; label: string };

export type SortableItemState = { index: number; dragging: boolean };

export type SortableMove = { id: string; from: number; to: number };

type SortableListProps<T extends SortableItem> = {
  /** Listenin adı: "Pano Bölümleri". */
  label: string;
  /** Kontrollü sıra. */
  items?: readonly T[];
  /** Kontrolsüz başlangıç sırası. */
  defaultItems?: readonly T[];
  /** Bırakınca, sıra değiştiyse; "Geri Al"da da (ters yönlü `move` ile). */
  onReorder?: (items: T[], move: SortableMove) => void;
  renderItem?: (item: T, state: SortableItemState) => ReactNode;
  /** Son taşımayı geri alan eylemi göster. */
  undoable?: boolean;
  undoLabel?: string;
  /** Tutamaç adının öneki: "Sırala: Rapor". */
  handleLabel?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
};

type Active = { id: string; mode: "pointer" | "key"; from: number };

function moveTo<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function SortableList<T extends SortableItem>({
  label,
  items: controlled,
  defaultItems = [],
  onReorder,
  renderItem,
  undoable = false,
  undoLabel = "Geri Al",
  handleLabel = "Sırala",
  hint = "Tutmak için Boşluk tuşuna bas; yukarı ve aşağı ok taşır. Bırakmak için Boşluk, vazgeçmek için Escape.",
  disabled = false,
  className,
}: SortableListProps<T>) {
  const uid = useId();
  const reduce = useReducedMotion();
  const [own, setOwn] = useState<readonly T[]>(defaultItems);
  const [draft, setDraft] = useState<readonly T[] | null>(null);
  const [active, setActive] = useState<Active | null>(null);
  const [live, setLive] = useState("");
  const [undo, setUndo] = useState<{ items: readonly T[]; text: string; move: SortableMove } | null>(null);
  // İmleci izleyen `y` değerini taşıyan satır: sürüklenirken ve bırakılıp yerine otururken.
  const [floating, setFloating] = useState<string | null>(null);

  const committed = controlled ?? own;
  const view = draft ?? committed;

  const list = useRef<HTMLOListElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const grips = useRef(new Map<string, HTMLButtonElement>());
  const y = useMotionValue(0);
  const drop = useRef<AnimationPlaybackControls | null>(null);
  const pointer = useRef({ clientY: 0, grab: 0 });
  const release = useRef<(() => void) | null>(null);
  // Geri Al butonu kaybolunca odağın gideceği tutamaç.
  const refocus = useRef<string | null>(null);
  // Pencere dinleyicileri (sürükleme) her zaman SON çizimin değerlerini okur.
  const latest = useRef({ view, committed, active });
  useLayoutEffect(() => {
    latest.current = { view, committed, active };
  });

  useEffect(
    () => () => {
      drop.current?.stop();
      release.current?.();
    },
    [],
  );

  /** Sürüklenen satırı imlecin altında tutar: doğal yeri değişse de (yer değiştirme) görünen yeri değişmez. */
  function follow(id: string) {
    const row = rows.current.get(id);
    const box = list.current;
    if (!row || !box) return 0;
    const top = box.getBoundingClientRect().top + box.clientTop;
    const wanted = pointer.current.clientY - pointer.current.grab - top;
    const clamped = Math.max(0, Math.min(box.clientHeight - row.offsetHeight, wanted));
    y.set(clamped - row.offsetTop);
    return clamped + row.offsetHeight / 2;
  }

  // Taslak sıra değişince satırın doğal yeri kayar: boyamadan önce dengele.
  // Klavyede odak, DOM'da taşınan tutamaçtan düşebilir: geri ver.
  useLayoutEffect(() => {
    if (!active) return;
    if (active.mode === "pointer") follow(active.id);
    else {
      const grip = grips.current.get(active.id);
      if (grip && document.activeElement !== grip) grip.focus();
    }
  });

  useLayoutEffect(() => {
    if (refocus.current === null) return;
    grips.current.get(refocus.current)?.focus();
    refocus.current = null;
  });

  function commit(next: readonly T[], moved: Active, announce: (item: T, to: number) => string) {
    const to = next.findIndex((item) => item.id === moved.id);
    const item = next[to];
    setDraft(null);
    setActive(null);
    if (!item) return;
    if (to === moved.from) {
      setLive(`${item.label} bırakıldı, ${to + 1}. sıra`);
      return;
    }
    const before = latest.current.committed;
    const text = announce(item, to);
    if (controlled === undefined) setOwn(next);
    const move = { id: moved.id, from: moved.from, to };
    setUndo({ items: before, text, move });
    setLive(text);
    onReorder?.(next.slice(), move);
  }

  /* ---------- İşaretçi ---------- */

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>, id: string) {
    if (disabled || event.button !== 0 || latest.current.active) return;
    const row = rows.current.get(id);
    if (!row) return;
    drop.current?.stop();
    y.set(0);
    pointer.current = { clientY: event.clientY, grab: event.clientY - row.getBoundingClientRect().top };
    const start: Active = { id, mode: "pointer", from: committed.findIndex((item) => item.id === id) };
    setDraft(committed);
    setActive(start);
    setFloating(id);
    setLive("");

    const move = (e: PointerEvent) => {
      pointer.current.clientY = e.clientY;
      const center = follow(id);
      const now = latest.current.view;
      const from = now.findIndex((item) => item.id === id);
      let to = 0;
      for (const other of now) {
        if (other.id === id) continue;
        const el = rows.current.get(other.id);
        if (el && el.offsetTop + el.offsetHeight / 2 < center) to += 1;
      }
      if (from !== -1 && to !== from) {
        const next = moveTo(now, from, to);
        setDraft(next);
        // Hızlı bırakışta `pointerup` çizimden önce gelir: son sırayı beklemeden yaz.
        latest.current = { ...latest.current, view: next };
      }
    };
    const end = (e: PointerEvent) => {
      release.current?.();
      const cancelled = e.type === "pointercancel";
      const next = cancelled ? latest.current.committed : latest.current.view;
      commit(next, start, (item, to) => `${item.label}, ${to + 1}. sıraya taşındı`);
      const landed = () => setFloating((current) => (current === id && !latest.current.active ? null : current));
      if (reduce) {
        y.set(0);
        landed();
      } else {
        drop.current = animate(y, 0, { ...SPRING.snappy, onComplete: landed });
      }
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

  /* ---------- Klavye ---------- */

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    if (disabled || active?.mode === "pointer") return;
    const index = view.findIndex((item) => item.id === id);
    const item = view[index];
    if (!item) return;
    const held = active?.id === id;

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (held && active) {
        commit(view, active, (moved, to) => `${moved.label} bırakıldı, ${to + 1}. sıraya taşındı`);
      } else {
        setDraft(committed);
        setActive({ id, mode: "key", from: index });
        setLive(`${item.label} tutuldu, ${index + 1}. sıra. Toplam ${view.length} öğe.`);
      }
      return;
    }
    if (!held) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setDraft(null);
      setActive(null);
      setLive(`Sıralama iptal edildi. ${item.label} ${(active?.from ?? index) + 1}. sıraya döndü.`);
      return;
    }
    const target =
      event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : event.key === "Home" ? 0 : event.key === "End" ? view.length - 1 : null;
    if (target === null) return;
    event.preventDefault();
    if (target < 0 || target >= view.length || target === index) return;
    setDraft(moveTo(view, index, target));
    setLive(`${item.label}, ${target + 1}. sıraya taşındı`);
  }

  function onBlur(id: string) {
    // DOM'da yer değiştiren tutamaç anlık odak kaybedebilir; odak geri verildikten sonra bak.
    window.setTimeout(() => {
      const now = latest.current;
      if (now.active?.mode !== "key" || now.active.id !== id) return;
      if (document.activeElement === grips.current.get(id)) return;
      commit(now.view, now.active, (moved, to) => `${moved.label} bırakıldı, ${to + 1}. sıraya taşındı`);
    }, 0);
  }

  function onUndo() {
    if (!undo) return;
    const { id } = undo.move;
    const from = committed.findIndex((item) => item.id === id);
    if (from === -1) return;
    // Eski kopya değil GÜNCEL liste: arada silinen öğe geri gelmesin. Öğe, taşımadan
    // önce üstünde duran ve hâlâ listede olan en yakın komşunun altına döner.
    const rest = committed.filter((item) => item.id !== id);
    const above = undo.items.slice(0, undo.move.from).reverse().find((item) => rest.some((other) => other.id === item.id));
    const to = above ? rest.findIndex((item) => item.id === above.id) + 1 : 0;
    refocus.current = id;
    setUndo(null);
    setLive("Son taşıma geri alındı");
    if (to === from) return;
    const next = moveTo(committed, from, to);
    if (controlled === undefined) setOwn(next);
    onReorder?.(next, { id, from, to });
  }

  // Taşınan öğe listeden silindiyse geri alınacak bir şey kalmadı.
  const undoText = undo && committed.some((item) => item.id === undo.move.id) ? undo.text : null;
  const hintId = `${uid}-hint`;
  const transition = reduce ? { duration: 0 } : SPRING.snappy;

  return (
    <LazyMotion features={domMax}>
      <div className={cn("w-full", className)}>
        <p id={hintId} className="sr-only">
          {hint}
        </p>
        <ol
          ref={list}
          aria-label={label}
          className={cn("relative grid gap-1.5 rounded-xl bg-surface p-1.5", active?.mode === "pointer" && "select-none")}
        >
          {view.map((item, index) => {
            const held = active?.id === item.id;
            const dragging = held && active?.mode === "pointer";
            return (
              <m.li
                key={item.id}
                ref={(node) => {
                  if (node) rows.current.set(item.id, node);
                  else rows.current.delete(item.id);
                }}
                layout={dragging ? false : "position"}
                transition={transition}
                style={floating === item.id ? { y } : undefined}
                data-held={held ? "" : undefined}
                className={cn(
                  "relative flex min-h-12 items-center gap-1 rounded-lg bg-overlay pr-3 transition-shadow duration-150",
                  held ? "z-10 shadow-floating ring-2 ring-primary/40" : "shadow-raised",
                )}
              >
                <button
                  type="button"
                  ref={(node) => {
                    if (node) grips.current.set(item.id, node);
                    else grips.current.delete(item.id);
                  }}
                  disabled={disabled}
                  aria-label={`${handleLabel}: ${item.label}`}
                  aria-pressed={held && active?.mode === "key" ? true : false}
                  aria-describedby={hintId}
                  onPointerDown={(event) => onPointerDown(event, item.id)}
                  onKeyDown={(event) => onKeyDown(event, item.id)}
                  onBlur={() => onBlur(item.id)}
                  className={cn(
                    "grid size-11 shrink-0 touch-none place-items-center rounded-md text-muted transition-colors duration-150 hover:text-strong disabled:opacity-50",
                    dragging ? "cursor-grabbing" : "cursor-grab",
                  )}
                >
                  <GripVertical aria-hidden className="size-4" />
                </button>
                <div className="min-w-0 flex-1 py-2">
                  {renderItem ? renderItem(item, { index, dragging: held }) : <span className="block truncate text-base text-strong">{item.label}</span>}
                </div>
              </m.li>
            );
          })}
        </ol>
        {undoable ? (
          <div className="flex min-h-11 items-center justify-between gap-3 px-1.5 pt-1">
            <p className="min-w-0 truncate text-small text-muted">{undoText}</p>
            {undoText !== null ? (
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2 text-small font-semibold text-primary-ink transition-colors duration-150 hover:text-strong"
              >
                <Undo2 aria-hidden className="size-4" />
                {undoLabel}
              </button>
            ) : null}
          </div>
        ) : null}
        <span aria-live="polite" role="status" className="sr-only">
          {live}
        </span>
      </div>
    </LazyMotion>
  );
}
