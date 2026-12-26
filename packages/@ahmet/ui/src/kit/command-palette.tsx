// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { CornerDownLeft, Search } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Kbd } from "./kbd";
import { cn } from "../utils";

/**
 * Komut paleti (⌘K / Ctrl+K). Yerel `<dialog>` üstünde bir combobox:
 * giriş alanı `role="combobox"`, liste `role="listbox"`, etkin satır
 * `aria-activedescendant` ile söylenir. Odak HEP girişte kalır; ok tuşları
 * odağı değil etkin satırı taşır, böylece yazmaya devam edilebilir.
 *
 * Diyalog yerel: odak tuzağı ve Escape tarayıcıdan, odak kapanınca açan
 * öğeye döner. Başlıktaki bir butondan açmak için `openCommandPalette()`.
 * Modal `<dialog>` arkadaki sayfanın kaymasını durdurmaz; sayaçlı kaydırma
 * kilidi `dialog.tsx` ile aynı, yalnızca başka katmanın tuttuğu kilide
 * dokunmaz. Dosya tek başına kopyalanabilsin diye burada da var; ikisi
 * birlikteyse kilidi tek modüle (`use-scroll-lock.ts`) taşı.
 *
 * Satırlar gruplanarak çizilir; ok tuşları da EKRANDAKİ sırayı izler, girdi
 * dizisinin sırasını değil (bir grubun komutları dağınık gelse bile).
 *
 * Komutlar veri: `onSelect` içinde ne yapılacağını çağıran bilir
 * (`router.push`, tema değişimi). Palet gezinmeyi kendisi yapmaz, bu yüzden
 * herhangi bir yönlendiriciye bağlı değil.
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): beyaz karo `rounded-2xl` + ince çizgisi +
 * `shadow-modal`, giriş 0,96'dan ölçek + opaklık. Üstte arama, ortada
 * `p-1.5` liste; etkin satır yumuşak gri (`bg-surface-raised`), ikonu ve
 * kısayol hapları sağda (`kbd.tsx`). Altta "Gezin ↑ ↓ · Seç ↵ · Kapat Esc"
 * künyesi: klavyeyi bilmeyen kullanıcıya yolu söyler. Künye ve haplar
 * yalnızca hassas işaretçide (dokunmatikte klavye kısayolu anlamsız).
 *
 * KOMUT PENCERESİ (Nötr Masa turu), dördü de isteğe bağlı:
 * `filters` arama kutusunun altında tek seçimli süzgeç çipleri basar
 * (`aria-pressed` butonlar; komutun `scope`u çipin `value`suna eşitse
 * listelenir, ilk çip "Tümü" gibi `value: ""` olabilir). `numbered` satırın
 * başına ekrandaki sıra numarasını yazar (yoğun sonuç listesinde göz
 * yerini kaybetmez). Komutun `secondary`si etkin satırda ikinci bir eylem
 * gösterir ve ⌘↵ / Ctrl+↵ ile çalışır ("Yeni Sekmede Aç", "Bağlantıyı
 * Kopyala"); `option` içinde etkileşimli öğe olamayacağı için görünen hap
 * süs, klavye yolu gerçek olan. `className` pencerenin köşesini ve
 * genişliğini çağırana bırakır.
 *
 * Arama Türkçe harfe takılmaz: büyük/küçük harf ve aksan düzlenir
 * ("kirlan" → "Kırlangıç", "ILGAZ" → "Ilgaz"). `keywords` eş anlamlılar
 * içindir ("tema" → "görünüm").
 *
 *   import { openCommandPalette } from "./command-palette";
 *
 *   export function AppCommands() {
 *     return (
 *       <>
 *         <Button variant="secondary" onClick={() => openCommandPalette()}>Komut Paletini Aç</Button>
 *         <CommandPalette
 *           commands={[
 *             { id: "pano", label: "Pano", group: "Gezinme", shortcut: ["G", "P"], onSelect: () => location.assign("/pano") },
 *             { id: "rapor", label: "Yeni Rapor Oluştur", group: "Eylemler", onSelect: () => location.assign("/rapor") },
 *             { id: "ayarlar", label: "Hesap Ayarları", group: "Tercihler", onSelect: () => location.assign("/ayarlar") },
 *           ]}
 *         />
 *       </>
 *     );
 *   }
 */

export type Command = {
  id: string;
  label: string;
  /** Satırın altında cümle düzeninde kısa açıklama. */
  hint?: string;
  /** Grup başlığı: "Gezinme", "Ayarlar". */
  group: string;
  icon?: ReactNode;
  /** Görsel ipucu: ["G", "H"]. Kısayolun kendisini ayrıca bağla. */
  shortcut?: readonly string[];
  keywords?: readonly string[];
  /** Süzgeç çipiyle eşleşen kapsam: `filters` içindeki bir `value`. */
  scope?: string;
  /** Etkin satırda ikinci eylem; ⌘↵ / Ctrl+↵ ya da hapına tıklama. */
  secondary?: { label: string; onSelect: () => void };
  onSelect: () => void;
};

const OPEN_EVENT = "command-palette:open";

/* Açan öğe: Safari (macOS) tıklanan butona odak VERMEZ; `activeElement`
   gövde kalır ve kapanışta odak sayfanın başına düşerdi. Son basılan
   odaklanabilir öğe yakalama evresinde saklanır, odak yoksa o kullanılır. */
let lastPressed: HTMLElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button, a[href], [role='button'], [tabindex]") : null;
      if (target) lastPressed = target;
    },
    true,
  );
}
function openerOf(): HTMLElement | null {
  const active = document.activeElement; // davranis-ok: Safari yedeği aşağıda (lastPressed)
  if (active instanceof HTMLElement && active !== document.body) return active;
  return lastPressed?.isConnected ? lastPressed : null;
}

/** Paleti ağacın herhangi bir yerinden aç (başlıktaki arama butonu). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT, { cancelable: true }));
}

/** Lower case without Turkish letters: "kirlan" finds "Kırlangıç", "ilgaz" finds "Ilgaz". */
const fold = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

let lockCount = 0;
// Palet genel kısayolla açık bir Dialog'un ÜSTÜNDE de açılır. Sayfa zaten
// kilitliyse kilit o katmanın: palet ona dokunmaz, kapanırken de sökmez;
// yoksa Dialog açık dururken arkadaki sayfa kaymaya başlardı.
let ownsLock = false;

function lockScroll() {
  lockCount += 1;
  if (lockCount === 1) {
    ownsLock = document.documentElement.style.overflow !== "hidden";
    if (!ownsLock) return;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    // Kaydırma çubuğu kaybolunca sayfa yana kaymasın.
    if (gap > 0) document.documentElement.style.paddingRight = `${gap}px`;
  }
}

function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0 && ownsLock) {
    document.documentElement.style.removeProperty("overflow");
    document.documentElement.style.removeProperty("padding-right");
  }
}

export type CommandFilter = { value: string; label: string; icon?: ReactNode };

type CommandPaletteProps = {
  commands: readonly Command[];
  placeholder?: string;
  emptyText?: string;
  /** Diyaloğun ekran okuyucu adı. */
  label?: string;
  /**
   * Bir seferde listelenecek en çok komut. Yüzlerce kayıtlı (müşteri, sayaç)
   * paletlerde DOM şişmesin diye; arama daralttıkça gerisi görünür. Varsayılan:
   * sınırsız.
   */
  maxResults?: number;
  /**
   * Arama kutusu BOŞKEN gösterilecek komutlar ("Son Aramalar", "Öneriler").
   * Verilmezse boş sorguda bütün `commands` listelenir (varsayılan davranış).
   */
  emptyCommands?: readonly Command[];
  /** Arama kutusunun altında tek seçimli süzgeç çipleri; `value: ""` hepsini gösterir. */
  filters?: readonly CommandFilter[];
  /** Süzgeç grubunun okunan adı. */
  filtersLabel?: string;
  /** Satırın başında ekrandaki sıra numarası. */
  numbered?: boolean;
  /** Pencerenin sınıfı: köşe, genişlik. */
  className?: string;
};

export function CommandPalette({
  commands,
  placeholder = "Komut ya da sayfa ara",
  emptyText = "Eşleşen komut yok.",
  label = "Komut Paleti",
  maxResults,
  emptyCommands,
  filters,
  filtersLabel = "Kapsam",
  numbered = false,
  className,
}: CommandPaletteProps) {
  const [scope, setScope] = useState(filters?.[0]?.value ?? "");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pressedBackdrop = useRef(false);
  const listId = useId();

  const results = useMemo(() => {
    const q = fold(query.trim());
    const matched = !q
      ? (emptyCommands ?? commands)
      : commands.filter((command) =>
          [command.label, command.hint ?? "", command.group, ...(command.keywords ?? [])].some((text) => fold(text).includes(q)),
        );
    const found = scope ? matched.filter((command) => command.scope === scope) : matched;
    return maxResults ? found.slice(0, maxResults) : found;
  }, [commands, emptyCommands, query, maxResults, scope]);

  const groups = useMemo(() => {
    const map = new Map<string, Command[]>();
    for (const command of results) map.set(command.group, [...(map.get(command.group) ?? []), command]);
    return [...map.entries()];
  }, [results]);

  // Ekrandaki sıra; `active` bu dizinin indeksi.
  const ordered = useMemo(() => groups.flatMap(([, items]) => items), [groups]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    setScope(filters?.[0]?.value ?? "");
  }, [filters]);

  // Read through a ref so the listeners are added once: with two palettes on a page
  // the one that mounted first keeps answering, whichever of them opened last.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      // `defaultPrevented`: another palette on the page has already answered.
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !event.defaultPrevented) {
        event.preventDefault();
        if (openRef.current) close();
        else setOpen(true);
      }
    };
    const onOpen = (event: Event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [close]);

  useEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    opener.current = openerOf();
    if (!node.open) node.showModal();
    input.current?.focus();
    lockScroll();
    return () => {
      node.close();
      unlockScroll();
      if (opener.current?.isConnected) opener.current.focus();
    };
  }, [open]);

  // Etkin satır görünür alanın dışına düşmesin.
  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  function run(command: Command | undefined, second = false) {
    if (!command) return;
    close();
    if (second && command.secondary) command.secondary.onSelect();
    else command.onSelect();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = ordered.length - 1;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index >= last ? 0 : index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index <= 0 ? last : index - 1));
    } else if (event.key === "Home" && event.ctrlKey) {
      setActive(0);
    } else if (event.key === "End" && event.ctrlKey) {
      setActive(last);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(ordered[active], event.metaKey || event.ctrlKey);
    }
  }

  const activeId = results.length ? `${listId}-${active}` : undefined;

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => {
        // The browser may close it without `cancel` (a second Escape in Chromium). Left
        // unnoticed, the palette would count as open and never open again.
        if (openRef.current && !dialog.current?.open) close();
      }}
      onPointerDown={(event) => {
        // Arka plan yalnızca basış ORADA başladıysa kapatır: arama metnini
        // seçip dışarıda bırakmak da diyaloğun kendisine `click` düşürür.
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // The second press of a double click that opened this lands here too: it does not close it.
        const backdrop = pressedBackdrop.current && event.target === event.currentTarget && event.detail < 2;
        pressedBackdrop.current = false;
        if (backdrop) close();
      }}
      className={cn(
        "mx-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-line bg-overlay p-0 text-body shadow-modal",
        className,
        "scale-[0.96] opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-200 ease-[var(--ease-brand)] open:scale-100 open:opacity-100 starting:open:scale-[0.96] starting:open:opacity-0",
        "backdrop:bg-scrim backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
      )}
    >
      <div className="flex items-center gap-3 border-b border-line-soft px-4">
        <Search aria-hidden className="size-[1.125rem] shrink-0 text-muted" strokeWidth={1.75} />
        <input
          ref={input}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-label={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="min-h-14 min-w-0 flex-1 bg-transparent text-read text-strong outline-none placeholder:text-muted"
        />
        <Kbd aria-hidden className="hidden pointer-fine:inline-flex">
          Esc
        </Kbd>
      </div>

      {filters?.length ? (
        <div role="group" aria-label={filtersLabel} className="flex gap-1.5 overflow-x-auto border-b border-line-soft px-3 py-2 [scrollbar-width:none]">
          {filters.map((filter) => {
            const pressed = filter.value === scope;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={pressed}
                onClick={() => {
                  setScope(filter.value);
                  setActive(0);
                  input.current?.focus();
                }}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-small font-medium whitespace-nowrap transition-colors pointer-fine:min-h-7 [&_svg]:size-3.5 [&_svg]:shrink-0",
                  pressed ? "border-line-strong bg-surface-raised text-strong" : "border-line text-body hover:bg-surface hover:text-strong",
                )}
              >
                {filter.icon}
                {filter.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Boş metin listbox'ın DIŞINDA: listbox yalnız option/group çocuk alır
          (axe aria-required-children, Storybook ölçtü). role="status" duyurur. */}
      {results.length === 0 ? (
        <p role="status" className="px-3 py-8 text-center text-base text-muted">{emptyText}</p>
      ) : null}
      <div id={listId} role="listbox" aria-label={label} hidden={results.length === 0} className="@container max-h-[min(22rem,55dvh)] overflow-y-auto overscroll-contain p-1.5">
        {groups.map(([group, items]) => (
            <div key={group} role="group" aria-label={group}>
              <p aria-hidden className="px-2.5 pt-2.5 pb-1.5 text-micro font-medium text-muted">
                {group}
              </p>
              {items.map((command) => {
                const index = ordered.indexOf(command);
                const selected = index === active;
                return (
                  <div
                    key={command.id}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={selected}
                    onClick={() => run(command)}
                    onPointerMove={() => setActive(index)}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-x-3 gap-y-2 rounded-md @max-md:pointer-coarse:flex-wrap px-2.5 py-2 transition-colors duration-100 [&_svg]:size-4 [&_svg]:shrink-0",
                      selected ? "bg-surface-raised text-strong" : "text-body",
                    )}
                  >
                    {numbered ? (
                      <span aria-hidden className="w-4 shrink-0 text-end text-small text-muted tabular-nums">
                        {index + 1}
                      </span>
                    ) : null}
                    {command.icon ? (
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-sm border border-line bg-overlay shadow-raised transition-colors",
                          selected ? "text-strong" : "text-muted",
                        )}
                      >
                        {command.icon}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-medium">{command.label}</span>
                      {command.hint ? <span className="block truncate text-small text-muted">{command.hint}</span> : null}
                    </span>
                    {command.secondary ? (
                      // Dokunmada etkin satır ve ⌘↵ yok: hap her satırda, 44 px dokunma alanıyla.
                      // Dar listede ad yerini korur: dokunmada hap adın altına iner, farede gizlenir (⌘↵ alt satırda yazar).
                      <span
                        aria-hidden
                        className={cn(
                          "flex shrink-0 items-center gap-1.5 @max-md:pointer-fine:hidden @max-md:pointer-coarse:basis-full",
                          numbered && command.icon ? "@max-md:pointer-coarse:ps-18" : command.icon ? "@max-md:pointer-coarse:ps-11" : numbered && "@max-md:pointer-coarse:ps-7",
                          !selected && "pointer-fine:hidden",
                        )}
                      >
                        <span className="hidden h-6 items-center rounded-sm border border-line bg-overlay px-2 text-small font-medium text-strong pointer-fine:inline-flex">Aç</span>
                        <span
                          onClick={(event) => {
                            event.stopPropagation();
                            run(command, true);
                          }}
                          className="relative inline-flex h-8 items-center rounded-sm border border-line bg-overlay px-2.5 text-small font-medium text-body before:absolute before:-inset-x-1 before:-inset-y-1.75 hover:text-strong pointer-fine:h-6 pointer-fine:px-2 pointer-fine:before:hidden"
                        >
                          {command.secondary.label}
                        </span>
                      </span>
                    ) : null}
                    {selected && command.secondary ? null : command.shortcut ? (
                      <span aria-hidden className="hidden gap-1 pointer-fine:flex">
                        {command.shortcut.map((key) => (
                          <Kbd key={key}>{key}</Kbd>
                        ))}
                      </span>
                    ) : selected ? (
                      <CornerDownLeft aria-hidden className="hidden text-muted pointer-fine:block" strokeWidth={1.75} />
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
      </div>

      <p aria-hidden className="hidden flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-soft bg-surface px-4 py-2.5 text-small text-muted pointer-fine:flex">
        <span className="inline-flex items-center gap-1.5">
          Gezin <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
        </span>
        <span className="inline-flex items-center gap-1.5">
          {ordered.some((command) => command.secondary) ? "Aç" : "Seç"} <Kbd>↵</Kbd>
        </span>
        {ordered.some((command) => command.secondary) ? (
          <span className="inline-flex items-center gap-1.5">
            Eylem <Kbd>⌘</Kbd>
            <Kbd>↵</Kbd>
          </span>
        ) : null}
        <span className="ml-auto inline-flex items-center gap-1.5">
          Kapat <Kbd>Esc</Kbd>
        </span>
      </p>
    </dialog>
  );
}
