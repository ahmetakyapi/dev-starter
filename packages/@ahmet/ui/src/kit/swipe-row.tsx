// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Ellipsis } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "../utils";

/**
 * Kaydırmalı liste satırı: satır sola ya da sağa çekilince altından eylem
 * butonları çıkar (arşivle, sabitle, sil). Dokunmatik listelerde satır başına
 * iki üç hızlı eylem için: gelen kutusu, görev listesi, bildirimler, sepet.
 *
 * NE ZAMAN DEĞİL: masaüstü öncelikli tabloda satır eylemleri görünür durmalı
 * (`data-table` satır menüsü, `dropdown-menu`). Tek ve geri alınamaz eylem
 * için kaydırma tek başına yetmez: `fullSwipe` ile silinen kaydı `toast.undo`
 * ile geri aldır ya da onay iste. Sıralama için sürükleme bu değil
 * (`kanban-board`, `task-list`).
 *
 * NASIL ÇALIŞIR: satır içeriği opak bir karo; parmak yatayda 8 pikseli
 * geçince hareket satıra kilitlenir, dikeyde geçerse sayfa kaydırması
 * tarayıcıda kalır (`touch-action: pan-y`). Bırakınca karar konum + hızın
 * izdüşümüyle verilir (satırın sürtünmeyle daha ne kadar gideceği): izdüşüm
 * tepsinin yarısını geçerse açık kalır, geçmezse kapanır; kısa bir fiske
 * açar, ters yöne fiske kapatır. Bırakış süresi parmağın hızından gelir.
 * `fullSwipe` açıkken satır genişliğinin %55'i geçilirse BİRİNCİL eylem
 * (dizinin ilk öğesi, en dış kenarda durur) tetiklenir; eşik geçilince o
 * buton tepsiyi kaplayarak haber verir, %2 geri gelmeden sönmez (eşikte
 * titremesin). Tam kaydırma hızla değil yalnız konumla kurulur: fiske
 * yıkıcı eylemi tetiklemez. Tepsi ve satır sınırları aşılınca doyan bir
 * lastik direnci (.55) vardır, sert duvar yok. Açık satıra
 * dokunmak, dışarı tıklamak ya da Escape kapatır. `SwipeList` içinde aynı
 * anda yalnız bir satır açık kalır.
 *
 * KLAVYE VE FARE EŞDEĞERİ: her satırın sonunda "Diğer Eylemler" butonu var;
 * tepsiyi açar (sol ve sağ eylemlerin hepsi birlikte) ve odağı ilk eyleme
 * taşır. Dokunmatikte hep görünür (ekran okuyucu kaydırma hareketi yapamaz),
 * farede satırın üstüne gelince ya da odak satıra girince belirir. Fareyle
 * sürüklemek de çalışır.
 *
 * ERİŞİLEBİLİRLİK: eylemler gerçek butondur ve adları görünür. Kapalı tepsi
 * `inert`: sekme sırasına ve ekran okuyucuya girmez. "Diğer" butonu
 * `aria-expanded` + `aria-controls` taşır. Butonlar 72 × en az 56 piksel.
 * Hareketi azaltan kullanıcıda satır kaymaz, yerine atlar; parmağı izleme
 * (doğrudan manipülasyon) kalır.
 *
 *   export function MailList() {
 *     const [rows, setRows] = useState(["Kira Sözleşmesi", "Haftalık Özet"]);
 *     const remove = (title: string) => setRows((list) => list.filter((r) => r !== title));
 *     return (
 *       <SwipeList label="Gelen Kutusu">
 *         {rows.map((title) => (
 *           <SwipeRow
 *             key={title}
 *             label={title}
 *             fullSwipe
 *             actions={[
 *               { key: "arsiv", label: "Arşivle", icon: <Archive />, onAction: () => remove(title) },
 *               { key: "sil", label: "Sil", icon: <Trash2 />, tone: "danger", onAction: () => remove(title) },
 *             ]}
 *           >
 *             <p className="p-4 text-small text-strong">{title}</p>
 *           </SwipeRow>
 *         ))}
 *       </SwipeList>
 *     );
 *   }
 *
 * Canlı Karo turu.
 */

type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

export type SwipeAction = {
  key: string;
  label: string;
  icon?: ReactNode;
  tone?: Tone;
  onAction: () => void;
};

type SwipeRowProps = {
  /** Sağdan çıkan eylemler (sola kaydırınca). İlki birincil: en dış kenarda durur. */
  actions: readonly SwipeAction[];
  /** Soldan çıkan eylemler (sağa kaydırınca). İlki birincil. */
  leadingActions?: readonly SwipeAction[];
  /** Tam kaydırma birincil eylemi tetikler. */
  fullSwipe?: boolean;
  /** Satırın adı; "Diğer Eylemler" butonunu ve tepsiyi satıra bağlar. */
  label?: string;
  moreLabel?: string;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
};

type Mode = "none" | "leading" | "trailing" | "all";
type Side = "leading" | "trailing";

type ListValue = { openId: string | null; setOpenId: (id: string | null) => void };
const ListContext = createContext<ListValue | null>(null);

const LOCK_PX = 8;
const FULL_RATIO = 0.55;
/** Kurulu tam kaydırma bu orana inmeden sönmez (histerezis). */
const FULL_RELEASE = 0.53;

/* Sürükleme fiziği (Zanaat turu; kendi uygulamamız, `sheet.tsx` ile aynı). */
const RATE = 0.995;
const project = (velocity: number, rate = RATE) => ((velocity / 1000) * rate) / (1 - rate);
const rubber = (overshoot: number, size: number, c = 0.55) => (1 - 1 / ((overshoot * c) / size + 1)) * size;
function velocityOf(samples: { t: number; x: number }[], now: number) {
  const last = samples[samples.length - 1];
  if (!last || now - last.t > 40) return 0;
  const first = samples.find((sample) => last.t - sample.t <= 100) ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}

const TONES: Record<Tone, { bg: string; icon: string }> = {
  neutral: { bg: "bg-surface-raised", icon: "text-body" },
  primary: { bg: "bg-primary-wash", icon: "text-primary-ink" },
  success: { bg: "bg-success-wash", icon: "text-success" },
  warning: { bg: "bg-warning-wash", icon: "text-warning" },
  danger: { bg: "bg-danger-wash", icon: "text-danger" },
};

export function SwipeRow({
  actions,
  leadingActions = [],
  fullSwipe = false,
  label,
  moreLabel = "Diğer Eylemler",
  disabled = false,
  children,
  className,
}: SwipeRowProps) {
  const list = useContext(ListContext);
  const id = useId();
  const trayId = `${id}-tray`;
  const root = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const trailingTray = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<Mode>("none");
  const open: Mode = list && list.openId !== id ? "none" : mode;
  const [side, setSide] = useState<Side>("trailing");
  const [offset, setOffset] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const [settleMs, setSettleMs] = useState(200);

  const gesture = useRef<{
    x: number;
    y: number;
    base: number;
    width: number;
    unit: number;
    locked: boolean;
    last: number;
    full: boolean;
    samples: { t: number; x: number }[];
  } | null>(null);
  const dragged = useRef(false);
  const focusTray = useRef(false);

  function show(next: Mode) {
    setMode(next);
    if (next !== "none") setSide(next === "leading" ? "leading" : "trailing");
    if (list) {
      if (next !== "none") list.setOpenId(id);
      else if (list.openId === id) list.setOpenId(null);
    }
  }

  // "Diğer" ile açılınca odak ilk eyleme.
  useEffect(() => {
    if (open === "none" || !focusTray.current) return;
    focusTray.current = false;
    trailingTray.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [open]);

  // `show` her çizimde yenilenir; dinleyici yalnız açık/kapalı değişince bağlanır.
  const close = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    close.current = () => show("none");
  });

  // Dışarı dokunmak açık satırı kapatır.
  useEffect(() => {
    if (open === "none") return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close.current?.();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const trailingShown = open === "all" ? [...leadingActions, ...[...actions].reverse()] : [...actions].reverse();
  const count = { leading: leadingActions.length, trailing: trailingShown.length };

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0 || !root.current || !content.current) return;
    if ((event.target as Element).closest("[data-swipe-more]")) return;
    const box = root.current.getBoundingClientRect();
    gesture.current = {
      x: event.clientX,
      y: event.clientY,
      base: content.current.getBoundingClientRect().left - box.left,
      width: box.width,
      // Tepsi butonu 4.5rem; kök punto ölçeğiyle büyür.
      unit: 4.5 * parseFloat(getComputedStyle(document.documentElement).fontSize || "16"),
      locked: false,
      last: 0,
      full: false,
      samples: [{ t: event.timeStamp, x: event.clientX }],
    };
    dragged.current = false;
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) return;
    // Satırın dışında bırakılan fare tuşu haber vermez: basılı değilse sürükleme bitmiştir.
    if (event.pointerType === "mouse" && event.buttons === 0) return onPointerEnd(event);
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    if (!g.locked) {
      if (Math.abs(dy) > LOCK_PX && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < LOCK_PX) return;
      g.locked = true;
      dragged.current = true;
      if (list && list.openId !== id) {
        // Başka satır açıkken bu satırın eski kipi geri gelmesin.
        setMode("none");
        list.setOpenId(id);
      }
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Yakalanamayan işaretçi (sentetik olay): hareket yine izlenir.
      }
    }
    g.samples.push({ t: event.timeStamp, x: event.clientX });
    if (g.samples.length > 12) g.samples.shift();
    let next = g.base + dx;
    const limit = next < 0 ? count.trailing * g.unit : count.leading * g.unit;
    const distance = Math.abs(next);
    // Sınır: tam kaydırmada satırın kendisi, değilse tepsi. Ötesi lastik.
    const bound = fullSwipe && limit > 0 ? g.width : limit;
    if (distance > bound) next = Math.sign(next) * (bound + rubber(distance - bound, limit > 0 ? g.width : g.unit));
    g.last = next;
    const ratio = Math.abs(next) / g.width;
    g.full = fullSwipe && limit > 0 && (g.full ? ratio > FULL_RELEASE : ratio > FULL_RATIO);
    if (next !== 0) setSide(next < 0 ? "trailing" : "leading");
    setOffset(next);
    setFull(g.full);
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    gesture.current = null;
    if (!g?.locked) return;
    // İptal (sistem hareketi, kaçan bırakış) bırakış sayılmaz: hız yok, tam kaydırma yok.
    const cancelled = event.type !== "pointerup";
    if (cancelled) g.full = false;
    const velocity = cancelled ? 0 : velocityOf(g.samples, event.timeStamp);
    // Sürüklemenin ardından gelen tıklama yutulur; dokunmatikte tıklama hiç gelmeyebilir,
    // bayrak bir sonraki dokunuşu yutmasın diye hemen ardından iner.
    setTimeout(() => {
      dragged.current = false;
    }, 0);
    setOffset(null);
    setFull(false);
    const at: Side = g.last < 0 ? "trailing" : "leading";
    if (g.full) {
      show("none");
      (at === "trailing" ? actions[0] : leadingActions[0])?.onAction();
      return;
    }
    const limit = (at === "trailing" ? count.trailing : count.leading) * g.unit;
    // Varacağı yer: bırakılan konum + izdüşüm. Ters yöne fiske işareti çevirir.
    const projected = g.last + project(velocity);
    const stays = limit > 0 && Math.sign(projected) === Math.sign(g.last) && Math.abs(projected) > limit / 2;
    const target = stays ? limit : 0;
    const left = Math.abs(Math.abs(g.last) - target);
    const speed = Math.abs(velocity);
    setSettleMs(speed > 0 ? Math.round(Math.min(280, Math.max(140, (left / speed) * 2000))) : 200);
    if (stays) show(at === "leading" ? "leading" : open === "all" ? "all" : "trailing");
    else show("none");
  }

  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    const onMore = (event.target as Element).closest("[data-swipe-more]");
    // Sürükleme tıklama sayılmaz; açık satıra dokunmak yalnız kapatır.
    if (dragged.current || (open !== "none" && !onMore)) {
      event.preventDefault();
      event.stopPropagation();
      if (!dragged.current) show("none");
      dragged.current = false;
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || open === "none") return;
    event.stopPropagation();
    setSettleMs(200);
    show("none");
    more.current?.focus();
  }

  function run(action: SwipeAction) {
    const inside = root.current?.contains(document.activeElement);
    show("none");
    if (inside) more.current?.focus();
    action.onAction();
  }

  const rest =
    open === "leading"
      ? "translateX(calc(var(--lead) * 4.5rem))"
      : open === "none"
        ? "translateX(0)"
        : "translateX(calc(var(--trail) * -4.5rem))";
  const style = {
    "--lead": count.leading,
    "--trail": count.trailing,
    transform: offset === null ? rest : `translateX(${offset}px)`,
    transitionDuration: offset === null ? `${settleMs}ms` : undefined,
  } as CSSProperties;

  const Tag = list ? "li" : "div";
  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        root.current = node;
      }}
      onKeyDown={onKeyDown}
      className={cn("group/row relative isolate overflow-hidden bg-surface", className)}
    >
      {leadingActions.length ? (
        <SwipeTray which="leading" items={leadingActions} primary={leadingActions[0]} label={label} open={open} side={side} full={full} onRun={run} />
      ) : null}
      <SwipeTray
        which="trailing"
        id={trayId}
        trayRef={trailingTray}
        items={trailingShown}
        primary={actions[0]}
        label={label}
        open={open}
        side={side}
        full={full}
        onRun={run}
      />
      <div
        ref={content}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        style={style}
        className={cn(
          "relative z-10 flex min-h-14 touch-pan-y items-stretch bg-overlay",
          offset === null ? "transition-transform ease-[var(--ease-brand)] motion-reduce:transition-none" : "select-none",
        )}
      >
        <div className="min-w-0 flex-1">{children}</div>
        {actions.length + leadingActions.length > 0 ? (
          <button
            ref={more}
            type="button"
            data-swipe-more
            aria-label={label ? `${moreLabel}: ${label}` : moreLabel}
            aria-expanded={open !== "none"}
            aria-controls={trayId}
            disabled={disabled}
            onClick={() => {
              setSettleMs(200);
              if (open !== "none") return show("none");
              focusTray.current = true;
              show(leadingActions.length ? "all" : "trailing");
            }}
            className="grid w-11 shrink-0 cursor-pointer place-items-center self-stretch text-muted transition-[color,opacity] enabled:hover:text-strong focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-line-focus disabled:cursor-default disabled:opacity-40 pointer-fine:opacity-0 pointer-fine:group-focus-within/row:opacity-100 pointer-fine:group-hover/row:opacity-100 pointer-fine:aria-expanded:opacity-100"
          >
            <Ellipsis aria-hidden className="size-5" />
          </button>
        ) : null}
      </div>
    </Tag>
  );
}

type SwipeTrayProps = {
  which: Side;
  items: readonly SwipeAction[];
  primary: SwipeAction | undefined;
  label?: string;
  open: Mode;
  side: Side;
  full: boolean;
  onRun: (action: SwipeAction) => void;
  id?: string;
  trayRef?: Ref<HTMLDivElement>;
};

/** Satırın altındaki eylem tepsisi. */
function SwipeTray({ which, items, primary, label, open, side, full, onRun, id, trayRef }: SwipeTrayProps) {
  // Kapalı tepsi: `inert` odağı ve tıklamayı keser; `aria-hidden` eski yardımcı teknolojiler için.
  const closed = open === "none" || (which === "leading") !== (open === "leading");
  return (
    <div
      ref={trayRef}
      id={id}
      role="group"
      aria-label={label ? `${label}: eylemler` : "Eylemler"}
      inert={closed}
      aria-hidden={closed || undefined}
      className={cn("absolute inset-0 flex", which === "trailing" ? "justify-end" : "justify-start", side !== which && "invisible")}
    >
      {items.map((action) => {
        const tone = TONES[action.tone ?? "neutral"];
        const grow = full && side === which && action === primary;
        if (full && side === which && !grow) return null;
        return (
          <button
            key={action.key}
            type="button"
            onClick={() => onRun(action)}
            className={cn(
              "flex min-h-14 w-18 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 px-1 text-micro font-semibold text-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus",
              tone.bg,
              grow && "w-auto flex-1",
              grow && (which === "trailing" ? "items-end pr-6" : "items-start pl-6"),
            )}
          >
            {action.icon ? (
              <span aria-hidden className={cn("grid place-items-center [&_svg]:size-5", tone.icon)}>
                {action.icon}
              </span>
            ) : null}
            <span className="max-w-full truncate">{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}

type SwipeListProps = {
  /** Listenin adı ("Gelen Kutusu"). */
  label: string;
  children: ReactNode;
  className?: string;
};

/** Satırları tek listede toplar; aynı anda yalnız bir satır açık kalır. */
export function SwipeList({ label, children, className }: SwipeListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <ul
      role="list"
      aria-label={label}
      className={cn("divide-y divide-line overflow-hidden rounded-xl border border-line bg-overlay", className)}
    >
      <ListContext.Provider value={{ openId, setOpenId }}>{children}</ListContext.Provider>
    </ul>
  );
}
