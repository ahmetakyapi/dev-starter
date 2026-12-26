// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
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
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../utils";

/**
 * Tekerlek seçici: telefonlardaki dönen sütun. Kısa, sıralı ve kapalı bir
 * listeden TEK değer (gün, ay, yıl, saat, dakika, beden, kişi sayısı).
 * Ortadaki satır seçilidir; sütun parmakla atılır, kendi momentumuyla kayar
 * ve en yakın satıra oturur.
 *
 * NE ZAMAN DEĞİL: değer klavyeyle yazılacaksa `time-field` (segmentli SS:DD,
 * masaüstünde en hızlısı) ya da `number-field`. Sürekli ve "hisle" ayarlanan
 * değer (ses, sıcaklık) `dial`. Seçenek 60'ı geçiyorsa ya da aranması
 * gerekiyorsa `combobox` / `select`. Tekerlek dokunmatik öncelikli ekranlarda
 * (rezervasyon, alarm, doğum tarihi) ve seçenekler birbirinin komşusuyken
 * doğrudur; masaüstü formunda tek başına yavaştır.
 *
 * NASIL ÇALIŞIR: sütun gerçek bir kaydırma alanıdır (`scroll-snap`); momentum,
 * lastik etkisi ve oturma tarayıcının kendisinden gelir, kare başına
 * JavaScript yok. Kaydırma durunca ortadaki satır `onValueChange` ile
 * bildirilir (kayarken geçilen her satır için değil). Devre dışı satıra
 * oturulursa en yakın seçilebilir satıra geri kayar. Fareyle sütun tutulup
 * sürüklenir ya da satıra tıklanır; tekerlek, kaydırma alanının yerel
 * davranışıdır. Uzak satırlar maskeyle solar; `drum` açıkken ve tarayıcı
 * kaydırmaya bağlı animasyonu destekliyorsa satırlar hafifçe tambur gibi
 * yatar (hareket azaltmada ve desteksiz tarayıcıda düz kalır).
 *
 * ERİŞİLEBİLİRLİK: `role="listbox"` + `aria-activedescendant`.
 * `spinbutton` SEÇİLMEDİ: o rol sayısal değer ister, "Mart" gibi adlı bir
 * seçeneğin sıradaki yerini ("3 / 12") ve devre dışı seçeneği anlatamaz;
 * listbox ikisini de okur. Tek sekme durağı. Yukarı/Aşağı bir satır,
 * PageUp/PageDown bir sayfa, Home/End uçlar, harf yazmak o harfle başlayan
 * satıra gider (`tr-TR`). Satır 44 piksel. Formda gizli giriş (`name`).
 *
 * `WheelPickerGroup` sütunları tek kuyuda yan yana dizer; vurgu bandı
 * sütunların hepsini keser. Araya `<span aria-hidden>:</span>` konabilir.
 *
 *   <WheelPickerGroup label="Randevu Saati">
 *     <WheelPicker label="Saat" defaultValue="14" options={["09", "10", "11", "14", "15", "16"].map((v) => ({ value: v, label: v }))} />
 *     <span aria-hidden>:</span>
 *     <WheelPicker label="Dakika" defaultValue="30" options={["00", "15", "30", "45"].map((v) => ({ value: v, label: v }))} />
 *   </WheelPickerGroup>
 *
 * Canlı Karo turu.
 */

export type WheelOption = { value: string; label: string; disabled?: boolean };

type WheelPickerProps = {
  /** Sütunun adı; grup içinde yalnız ekran okuyucuya okunur. */
  label: string;
  options: readonly WheelOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Görünen satır sayısı (tek sayı). Varsayılan 5; grup içinde gruptan gelir. */
  visibleCount?: 3 | 5 | 7;
  /** Hafif 3B tambur. Hareket azaltmada ve desteksiz tarayıcıda düz. */
  drum?: boolean;
  hideLabel?: boolean;
  name?: string;
  disabled?: boolean;
  className?: string;
};

type GroupValue = { visibleCount: 3 | 5 | 7; drum: boolean; disabled: boolean };
const GroupContext = createContext<GroupValue | null>(null);

const SETTLE_MS = 120;
const TYPEAHEAD_MS = 700;
const DRAG_SLOP_PX = 4;

const fold = (text: string) => text.toLocaleLowerCase("tr-TR");
const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** `from`dan başlayıp `step` yönünde ilk seçilebilir satır; yoksa -1. */
function seek(options: readonly WheelOption[], from: number, step: 1 | -1) {
  for (let i = from; i >= 0 && i < options.length; i += step) if (!options[i].disabled) return i;
  return -1;
}

/** `index`e en yakın seçilebilir satır (eşitlikte ileri). */
function nearest(options: readonly WheelOption[], index: number) {
  const i = Math.min(options.length - 1, Math.max(0, index));
  const down = seek(options, i, 1);
  const up = seek(options, i, -1);
  if (down < 0) return up;
  if (up < 0) return down;
  return down - i <= i - up ? down : up;
}

const rowHeight = (el: HTMLElement) => (el.firstElementChild as HTMLElement | null)?.offsetHeight || 44;
const scrolledIndex = (el: HTMLElement) => Math.round(el.scrollTop / rowHeight(el));

function scrollToIndex(el: HTMLElement, index: number, instant = false) {
  el.scrollTo({ top: index * rowHeight(el), behavior: instant || prefersReduced() ? "auto" : "smooth" });
}

// `isolate` + `-z-10`: bant kuyunun zemininin üstünde, satırların ve ayırıcının altında.
const WELL = "isolate rounded-xl bg-surface";
const BAND = "pointer-events-none absolute inset-x-1.5 top-1/2 -z-10 h-11 -translate-y-1/2 rounded-lg bg-overlay shadow-raised";
const HEIGHT = "h-[calc(var(--rows)*2.75rem)]";
const rows = (count: number) => ({ "--rows": count }) as CSSProperties;

export function WheelPicker({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  visibleCount,
  drum,
  hideLabel = false,
  name,
  disabled,
  className,
}: WheelPickerProps) {
  const group = useContext(GroupContext);
  const count = group?.visibleCount ?? visibleCount ?? 5;
  const useDrum = drum ?? group?.drum ?? false;
  const off = disabled ?? group?.disabled ?? false;

  const id = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const found = options.findIndex((option) => option.value === current);
  const selected = found >= 0 ? found : Math.max(0, seek(options, 0, 1));
  const [centered, setCentered] = useState(selected);
  // Seçim değişince orta satır onunla eşitlenir (çizim sırasında, efektte değil).
  const [placedValue, setPlacedValue] = useState(selected);
  if (placedValue !== selected) {
    setPlacedValue(selected);
    setCentered(selected);
  }
  const [dragging, setDragging] = useState(false);

  const drag = useRef<{ y: number; top: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const typed = useRef({ text: "", at: 0 });
  const latest = useRef({ selected, options, onValueChange, controlled: value !== undefined });
  useEffect(() => {
    latest.current = { selected, options, onValueChange, controlled: value !== undefined };
  });

  function commit(index: number) {
    const option = latest.current.options[index];
    if (!option || option.disabled || index === latest.current.selected) return;
    if (!latest.current.controlled) setInner(option.value);
    latest.current.onValueChange?.(option.value);
  }

  // İlk yerleşim animasyonsuz; sonraki değer değişiklikleri (klavye, dışarıdan) kayarak.
  const placed = useRef(false);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && scrolledIndex(el) !== selected) scrollToIndex(el, selected, !placed.current);
    placed.current = true;
    // Yalnız seçim ve liste boyu değişince.
  }, [selected, options.length]);

  // Kaydırma: ortadaki satırı izle (yalnız satır değişince çizer), durunca bildir.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const settle = () => {
      if (drag.current) return;
      const at = scrolledIndex(el);
      const target = nearest(latest.current.options, at);
      if (target < 0) return;
      if (target !== at) scrollToIndex(el, target);
      commit(target);
      // Kontrollü kullanımda üst bileşen değeri kabul etmediyse eski satıra dön.
      timer = setTimeout(() => {
        if (!drag.current && scrolledIndex(el) === target && latest.current.selected !== target) {
          scrollToIndex(el, latest.current.selected);
        }
      }, SETTLE_MS);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCentered(scrolledIndex(el)));
      clearTimeout(timer);
      timer = setTimeout(settle, SETTLE_MS);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
    // Dinleyici bir kez bağlanır; güncel değerler `latest`te.
  }, []);

  function move(index: number) {
    if (index < 0) return;
    commit(index);
    // Kontrollü ve reddedilen değerde de görsel geri bildirim: önce git, `settle` geri alır.
    if (scroller.current) scrollToIndex(scroller.current, index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const page = Math.max(1, count - 1);
    const last = options.length - 1;
    let target: number | null = null;
    if (event.key === "ArrowDown") target = seek(options, selected + 1, 1);
    else if (event.key === "ArrowUp") target = seek(options, selected - 1, -1);
    else if (event.key === "Home") target = seek(options, 0, 1);
    else if (event.key === "End") target = seek(options, last, -1);
    else if (event.key === "PageDown") target = nearest(options, Math.min(last, selected + page));
    else if (event.key === "PageUp") target = nearest(options, Math.max(0, selected - page));
    else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = now - typed.current.at > TYPEAHEAD_MS ? fold(event.key) : typed.current.text + fold(event.key);
      typed.current = { text, at: now };
      const hit = options.findIndex((option) => !option.disabled && fold(option.label).startsWith(text));
      if (hit >= 0) move(hit);
      return;
    } else return;
    event.preventDefault();
    if (target !== null) move(target);
  }

  // Fare ile tutup sürükleme. Dokunmatik ve kalem yerel kaydırmayı kullanır.
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (off || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { y: event.clientY, top: event.currentTarget.scrollTop, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    // Sütunun dışında bırakılan tuş haber vermez: basılı değilse sürükleme bitmiştir.
    if (event.buttons === 0) return onPointerEnd();
    const dy = event.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dy) < DRAG_SLOP_PX) return;
      d.moved = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Yakalanamayan işaretçi (sentetik olay): sürükleme yine çalışır.
      }
    }
    event.currentTarget.scrollTop = d.top - dy;
  }

  function onPointerEnd() {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.moved) return;
    // Bırakışın ardından gelen tıklama yutulur; hiç gelmezse bayrak sonrakini yutmasın.
    suppressClick.current = true;
    setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    setDragging(false);
    const el = scroller.current;
    const target = el ? nearest(options, scrolledIndex(el)) : -1;
    if (!el || target < 0) return;
    scrollToIndex(el, target);
    commit(target);
  }

  const activeId = options[selected] ? `${id}-${selected}` : undefined;

  const column = (
    <div
      ref={scroller}
      role="listbox"
      tabIndex={off ? -1 : 0}
      aria-label={label}
      aria-orientation="vertical"
      aria-activedescendant={activeId}
      aria-disabled={off || undefined}
      data-drum={useDrum || undefined}
      onKeyDown={off ? undefined : onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove} /* davranis-ok: dokunmada yerli kaydırma; tarayıcı kaydırınca pointercancel sürüklemeyi bitirir */
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      style={rows(count)}
      className={cn(
        "ui-wheel relative min-w-14 flex-1 overflow-y-auto overscroll-contain py-[calc((var(--rows)-1)*1.375rem)] outline-none select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", /* davranis-ok: halka kapta (has-[[role=listbox]:focus-visible]) */
        "[mask-image:linear-gradient(to_bottom,transparent,black_38%,black_62%,transparent)]",
        HEIGHT,
        dragging ? "cursor-grabbing snap-none" : "snap-y snap-mandatory pointer-fine:cursor-grab",
        off && "pointer-events-none overflow-hidden",
      )}
    >
      {options.map((option, index) => (
        <div
          key={option.value}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === selected}
          aria-disabled={option.disabled || undefined}
          onClick={() => {
            if (suppressClick.current) {
              suppressClick.current = false;
              return;
            }
            if (!option.disabled) move(index);
          }}
          className={cn(
            "flex h-11 snap-center items-center justify-center px-3 text-read whitespace-nowrap tabular-nums transition-colors",
            index === centered ? "font-semibold text-strong" : "text-body",
            option.disabled && "text-muted line-through opacity-50",
          )}
        >
          {option.label}
        </div>
      ))}
    </div>
  );

  const hidden = name ? <input type="hidden" name={name} value={options[selected]?.value ?? ""} /> : null;
  const style = (
    <style href="ui-wheel-picker" precedence="default">{`
      @media (prefers-reduced-motion: no-preference) {
        @supports (animation-timeline: view()) {
          .ui-wheel[data-drum] > [role="option"] {
            animation: ui-wheel-drum linear both;
            animation-timeline: view(block);
          }
          @keyframes ui-wheel-drum {
            0% { transform: perspective(20rem) rotateX(-52deg) scale(0.88); }
            50% { transform: none; }
            100% { transform: perspective(20rem) rotateX(52deg) scale(0.88); }
          }
        }
      }
    `}</style>
  );

  // Grup içinde: kuyu, bant ve odak halkası grubundur; sütun yalnız kendini çizer.
  if (group) {
    return (
      <div
        className={cn(
          "relative flex min-w-0 flex-1 rounded-lg has-[[role=listbox]:focus-visible]:outline-2 has-[[role=listbox]:focus-visible]:-outline-offset-2 has-[[role=listbox]:focus-visible]:outline-line-focus",
          className,
        )}
      >
        {style}
        {column}
        {hidden}
      </div>
    );
  }

  return (
    <div className={cn("inline-grid gap-2", className)}>
      {style}
      {hideLabel ? null : (
        <span aria-hidden className="text-small font-medium text-body">
          {label}
        </span>
      )}
      <div
        className={cn(
          "relative flex min-w-24 has-[[role=listbox]:focus-visible]:outline-2 has-[[role=listbox]:focus-visible]:outline-offset-2 has-[[role=listbox]:focus-visible]:outline-line-focus",
          WELL,
          off && "opacity-50",
        )}
      >
        <span aria-hidden className={BAND} />
        {column}
      </div>
      {hidden}
    </div>
  );
}

type WheelPickerGroupProps = {
  /** Grubun adı ("Doğum Tarihi"); görünür ve `role="group"` adı. */
  label: string;
  hideLabel?: boolean;
  visibleCount?: 3 | 5 | 7;
  drum?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
};

export function WheelPickerGroup({
  label,
  hideLabel = false,
  visibleCount = 5,
  drum = false,
  disabled = false,
  children,
  className,
}: WheelPickerGroupProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className={cn("inline-grid gap-2", className)}>
      <span id={labelId} className={hideLabel ? "sr-only" : "text-small font-medium text-body"}>
        {label}
      </span>
      <div className={cn("relative flex items-center px-1.5 text-read font-semibold text-muted", WELL, disabled && "opacity-50")}>
        <span aria-hidden className={BAND} />
        <GroupContext.Provider value={{ visibleCount, drum, disabled }}>{children}</GroupContext.Provider>
      </div>
    </div>
  );
}
