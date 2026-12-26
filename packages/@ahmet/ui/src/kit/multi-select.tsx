// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Çoklu seçim: KAPALI bir listeden birden çok değer (etiket atama, ekip
 * üyeleri, hizmet bölgeleri, bildirim kanalları). Seçilenler tetikleyicide
 * kaldırılabilir çip olarak durur, sığmayanlar "+3" hapına toplanır; açılan
 * panelde arama, gruplu seçenekler ve onay işaretli satırlar var.
 *
 * NE ZAMAN DEĞİL: kullanıcı listede olmayan bir değer yazabilecekse
 * `tag-input` (serbest giriş, öneriler yalnız yardım). Tek değer seçilecekse
 * `combobox` (aranabilir) ya da `select`. Seçenek beşten azsa ve hepsi
 * görünür durabiliyorsa `choice-chips` ya da onay kutuları: panel açtırmak
 * gereksiz adım. Binlerce seçenek sunucudan aranacaksa bu bileşen değil;
 * süzme burada istemcide ve bellekteki listede yapılır.
 *
 * NASIL ÇALIŞIR: tetikleyici bir alan görünümünde kutudur; içindeki buton
 * paneli açar, çiplerin kendi kaldırma butonu paneli açmaz. Panel açılınca
 * odak aramaya geçer ve orada kalır; seçenekler `aria-activedescendant` ile
 * gezilir, böylece yazmaya ara vermeden seçilir. Panel seçimden sonra AÇIK
 * kalır (çoklu seçimde her tıkta kapanmak işi uzatır). Dışarı tıklamak ya da
 * odağın dışarı çıkması kapatır. Arama `tr-TR` küçük harfle ("ı" ≠ "i").
 * Headless kütüphane kullanılmadı: dış tıklama ve odak elle yönetilir.
 *
 * KLAVYE: tetikleyicide Enter, Boşluk ya da ↓ açar. Aramada ↑/↓ gezer
 * (devre dışı satır atlanır, uçta başa sarar), Home/End uçlara gider, Enter
 * etkin satırı seçer ya da kaldırır, boş aramada Backspace son seçimi siler,
 * Escape kapatır ve odağı tetikleyiciye geri verir.
 *
 * ERİŞİLEBİLİRLİK: arama `role="combobox"`, liste `role="listbox"` +
 * `aria-multiselectable`, gruplar `role="group"` + başlık, satır
 * `aria-selected`. Seçme, kaldırma ve temizleme gizli canlı bölgede okunur.
 * Çip kaldırma butonunun dokunma alanı görselden büyüktür. Formda her seçim
 * ayrı gizli giriş: sunucuda `formData.getAll(name)`.
 *
 *   <MultiSelect
 *     label="Hizmet Bölgeleri"
 *     name="bolge"
 *     defaultValue={["kadikoy"]}
 *     options={[
 *       { value: "kadikoy", label: "Kadıköy", group: "Anadolu Yakası" },
 *       { value: "uskudar", label: "Üsküdar", group: "Anadolu Yakası" },
 *       { value: "besiktas", label: "Beşiktaş", group: "Avrupa Yakası" },
 *       { value: "sisli", label: "Şişli", group: "Avrupa Yakası" },
 *     ]}
 *   />
 *
 * SINIR: panel tetikleyicinin altına sabitlenir (çevirme ve taşıma yok);
 * `overflow: hidden` bir kabın dibinde kesilir.
 *
 * Canlı Karo turu.
 */

export type MultiSelectOption = { value: string; label: string; group?: string; disabled?: boolean };

type MultiSelectProps = {
  label: ReactNode;
  options: readonly MultiSelectOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** Tetikleyicide görünen en çok çip; fazlası "+N". */
  maxChips?: number;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  clearLabel?: string;
  hint?: ReactNode;
  error?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
};

const fold = (text: string) => text.trim().toLocaleLowerCase("tr-TR");

export function MultiSelect({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  maxChips = 3,
  placeholder = "Seçim Yap",
  searchPlaceholder = "Ara",
  emptyText = "Eşleşen seçenek yok",
  clearLabel = "Tümünü Temizle",
  hint,
  error,
  name,
  disabled,
  className,
}: MultiSelectProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const summaryId = `${id}-summary`;
  const panelId = `${id}-panel`;
  const listId = `${id}-list`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  /** Kaldırılan çipin sırası: çizimden sonra odak oradaki komşuya geçer. */
  const removedAt = useRef<number | null>(null);

  const [inner, setInner] = useState<string[]>([...defaultValue]);
  const selected = value ? [...value] : inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");

  const byValue = new Map(options.map((option) => [option.value, option]));
  const chosen = selected.flatMap((v) => byValue.get(v) ?? []);
  const shown = chosen.slice(0, Math.max(0, maxChips));
  const extra = chosen.length - shown.length;

  // Süzülmüş düz liste (klavye sırası) ve ilk görülme sırasıyla gruplar.
  const needle = fold(query);
  const matches = options.filter((option) => fold(option.label).includes(needle));
  const groups: { name: string | undefined; items: { option: MultiSelectOption; index: number }[] }[] = [];
  const ordered: MultiSelectOption[] = [];
  for (const option of matches) {
    let bucket = groups.find((g) => g.name === option.group);
    if (!bucket) groups.push((bucket = { name: option.group, items: [] }));
    bucket.items.push({ option, index: -1 });
  }
  for (const bucket of groups) {
    for (const item of bucket.items) {
      item.index = ordered.length;
      ordered.push(item.option);
    }
  }
  const activeOption = active >= 0 ? ordered[active] : undefined;

  function update(next: string[]) {
    if (!value) setInner(next);
    onValueChange?.(next);
  }

  function toggleOption(option: MultiSelectOption) {
    if (option.disabled) return;
    const has = selected.includes(option.value);
    update(has ? selected.filter((v) => v !== option.value) : [...selected, option.value]);
    setMessage(`${option.label} ${has ? "kaldırıldı" : "seçildi"}`);
  }

  function removeValue(target: string) {
    update(selected.filter((v) => v !== target));
    setMessage(`${byValue.get(target)?.label ?? target} kaldırıldı`);
  }

  function clearAll() {
    update([]);
    setMessage("Tüm seçimler temizlendi");
    search.current?.focus();
  }

  function openPanel() {
    if (disabled) return;
    setOpen(true);
    setQuery("");
    setActive(-1);
  }

  function closePanel(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) toggle.current?.focus();
  }

  // Çip kaldırılınca butonu da gider: odak yerine gelen çipe, yoksa öncekine, hiç kalmadıysa tetikleyiciye.
  useEffect(() => {
    if (removedAt.current === null) return;
    const chips = root.current?.querySelectorAll<HTMLButtonElement>("[data-chip-remove]") ?? [];
    (chips[Math.min(removedAt.current, chips.length - 1)] ?? toggle.current)?.focus();
    removedAt.current = null;
  });

  // Açılınca odak aramaya.
  useEffect(() => {
    if (open) search.current?.focus();
  }, [open]);

  // Dış tıklama. `pointerdown`: tıklama bitmeden kapanır, alttaki öğe yine tıklanır.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Etkin satır görünür kalsın.
  useEffect(() => {
    const list = document.getElementById(listId);
    const row = open && active >= 0 ? document.getElementById(`${listId}-${active}`) : null;
    if (!list || !row) return;
    // Yalnız liste kayar (sayfa değil); ilk satırda grup başlığı da görünsün.
    const box = list.getBoundingClientRect();
    const at = row.getBoundingClientRect();
    if (active === 0) list.scrollTop = 0;
    else if (at.top < box.top) list.scrollTop -= box.top - at.top;
    else if (at.bottom > box.bottom) list.scrollTop += at.bottom - box.bottom;
  }, [open, active, listId]);

  /** `from`dan `step` yönünde, sararak, ilk seçilebilir satır. */
  function step(from: number, direction: 1 | -1) {
    const n = ordered.length;
    for (let k = 1; k <= n; k++) {
      const i = (((from + direction * k) % n) + n) % n;
      if (!ordered[i].disabled) return i;
    }
    return -1;
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(step(active, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(step(active < 0 ? 0 : active, -1));
    } else if (event.key === "Home" && ordered.length) {
      event.preventDefault();
      setActive(step(-1, 1));
    } else if (event.key === "End" && ordered.length) {
      event.preventDefault();
      setActive(step(0, -1));
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      // Formu göndermesin; etkin satır yoksa hiçbir şey yapmaz.
      event.preventDefault();
      if (activeOption) toggleOption(activeOption);
    } else if (event.key === "Backspace" && query === "" && selected.length) {
      event.preventDefault();
      removeValue(selected[selected.length - 1]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
    }
  }

  return (
    <div
      ref={root}
      className={cn("grid content-start gap-1.5", className)}
      onBlur={(event) => {
        // Odak bileşenin dışına çıktıysa (Tab) kapat.
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <span id={labelId} className="text-small font-semibold text-strong">
        {label}
      </span>
      <div className="relative">
        <div
          onClick={(event) => {
            // Kutunun boş yerine tıklamak da açar; çip ve butonların kendi işi var.
            if (event.target !== event.currentTarget) return;
            if (open) closePanel(true);
            else openPanel();
          }}
          className={cn(
            "flex min-h-11 w-full items-center gap-1.5 rounded-md border border-line-strong bg-surface-sunken px-1.5 py-1.5 shadow-well transition-[border-color,box-shadow]",
            "has-[button[aria-haspopup]:focus-visible]:border-line-focus has-[button[aria-haspopup]:focus-visible]:shadow-focus has-[button[aria-haspopup]:focus-visible]:outline-2 has-[button[aria-haspopup]:focus-visible]:outline-line-focus",
            open && "border-line-focus shadow-focus",
            error && "border-danger",
            disabled ? "cursor-default opacity-50" : "hover:border-primary-soft",
          )}
        >
          {chosen.length ? (
            // Chips wrap in their own column, so the arrow never drops to a row by itself. Gaps let the click through to the box.
            <ul role="list" aria-label="Seçilenler" className="pointer-events-none flex min-w-0 flex-1 flex-wrap items-center gap-1.5 *:pointer-events-auto">
              {shown.map((option, index) => (
                <li
                  key={option.value}
                  className="flex h-8 max-w-full items-center gap-0.5 rounded-full border border-line bg-overlay pr-0.5 pl-3 text-small font-semibold text-strong shadow-raised"
                >
                  <span className="truncate">{option.label}</span>
                  <button
                    type="button"
                    data-chip-remove=""
                    aria-label={`${option.label} seçimini kaldır`}
                    disabled={disabled}
                    // Basılı tutulan Enter, odak komşuya geçtikçe bütün çipleri silmesin.
                    onKeyDown={(event) => event.repeat && event.key === "Enter" && event.preventDefault()}
                    onClick={() => {
                      removedAt.current = index;
                      removeValue(option.value);
                    }}
                    className="relative grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors before:absolute before:-inset-x-2 before:-inset-y-2 before:content-[''] enabled:hover:bg-surface-raised enabled:hover:text-strong disabled:cursor-default focus-visible:outline-2 focus-visible:outline-line-focus pointer-fine:size-6 pointer-fine:before:hidden"
                  >
                    <X aria-hidden className="size-3.5" strokeWidth={2.25} />
                  </button>
                </li>
              ))}
              {extra > 0 ? (
                <li className="flex h-8 items-center rounded-full border border-line bg-surface-raised px-2.5 text-small font-semibold text-body tabular-nums">
                  <span aria-hidden>+{extra}</span>
                  <span className="sr-only">ve {extra} seçim daha</span>
                </li>
              ) : null}
            </ul>
          ) : null}
          <button
            ref={toggle}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={panelId}
            aria-labelledby={`${labelId} ${summaryId}`}
            aria-describedby={describedBy}
            disabled={disabled}
            onClick={() => (open ? closePanel(true) : openPanel())}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && !open) {
                event.preventDefault();
                openPanel();
              }
            }}
            className={cn("flex h-8 cursor-pointer items-center justify-between gap-2 rounded-sm pr-1 pl-1.5 text-left text-base outline-none", chosen.length ? "w-8 shrink-0" : "min-w-20 flex-1")} /* davranis-ok: halka kutuda (has-[button[aria-haspopup]:focus-visible]) */
          >
            <span id={summaryId} className={chosen.length ? "sr-only" : "truncate text-muted"}>
              {chosen.length ? `${chosen.length} seçili` : placeholder}
            </span>
            <ChevronDown
              aria-hidden
              className={cn("ml-auto size-4 shrink-0 text-muted transition-transform duration-150 motion-reduce:transition-none", open && "rotate-180")}
            />
          </button>
        </div>

        <div
          id={panelId}
          hidden={!open}
          className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-line bg-overlay shadow-modal"
        >
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search aria-hidden className="size-4 shrink-0 text-muted" />
            <input
              ref={search}
              type="text"
              role="combobox"
              aria-label={searchPlaceholder}
              aria-autocomplete="list"
              aria-expanded={open}
              // Buton rolü `aria-invalid` taşıyamaz; hata tetikleyicide açıklamayla, burada durumla okunur.
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              aria-controls={listId}
              aria-activedescendant={open && activeOption ? `${listId}-${active}` : undefined}
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              placeholder={searchPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(-1);
              }}
              onKeyDown={onSearchKeyDown}
              className="h-11 min-w-0 flex-1 bg-transparent text-base text-strong outline-none placeholder:text-muted"
            />
          </div>

          <div
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={labelId}
            tabIndex={-1}
            hidden={ordered.length === 0}
            className="max-h-64 overflow-y-auto overscroll-contain p-1.5"
          >
            {groups.map((bucket, g) => {
              const rows = bucket.items.map(({ option, index }) => {
                const isSelected = selected.includes(option.value);
                return (
                  <div
                    key={option.value}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    // Tıklama aramanın odağını almasın.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => toggleOption(option)}
                    onMouseMove={() => {
                      if (!option.disabled && active !== index) setActive(index);
                    }}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 text-base text-strong pointer-fine:min-h-9",
                      index === active && "bg-surface-raised",
                      option.disabled && "cursor-default opacity-50",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-4.5 shrink-0 place-items-center rounded-sm border transition-colors",
                        isSelected ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-overlay",
                      )}
                    >
                      {isSelected ? <Check className="size-3.5" strokeWidth={3} /> : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  </div>
                );
              });
              if (bucket.name === undefined) return rows;
              const groupId = `${listId}-g${g}`;
              return (
                <div key={bucket.name} role="group" aria-labelledby={groupId} className={g > 0 ? "mt-1.5" : undefined}>
                  <div id={groupId} className="px-2 pt-1 pb-1 text-micro font-semibold text-muted">
                    {bucket.name}
                  </div>
                  {rows}
                </div>
              );
            })}
          </div>
          {/* Boş listbox geçersizdir: eşleşme yokken liste gizlenir, not ayrı durur. */}
          {ordered.length === 0 ? <p className="px-3.5 py-4 text-small text-muted">{emptyText}</p> : null}

          <div className="flex items-center justify-between gap-3 border-t border-line py-1 pr-1.5 pl-3.5">
            <span className="text-small text-muted tabular-nums">{selected.length} seçili</span>
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={clearAll}
              className="inline-flex min-h-11 items-center rounded-md px-2.5 text-small font-semibold text-primary-ink transition-colors enabled:hover:bg-primary-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus disabled:cursor-default disabled:text-muted pointer-fine:min-h-9"
            >
              {clearLabel}
            </button>
          </div>
        </div>
      </div>

      {name ? selected.map((v) => <input key={v} type="hidden" name={name} value={v} />) : null}
      <span role="status" className="sr-only">
        {message}
      </span>
      {hint && !error ? (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
