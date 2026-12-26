"use client";

import { ChevronDown, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { openCommandPalette } from "@/components/ui/command-palette";
import { KbdCombo } from "@/components/ui/kbd";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * Uygulama kabuğu: solda kenar çubuğu (logo, arama/⌘K tetikleyici, gruplu
 * gezinme, altta kullanıcı), sağda içerik. Panel, gelen kutusu, sohbet gibi
 * oturum açılmış her ekranın iskeleti. Tanıtım sayfası için DEĞİL (orada
 * üst gezinme çubuğu).
 *
 * DİL ("board"): kabuğun tamamı gri bir kuyu (`bg-surface`), içerik onun
 * içinde beyaz bir karo (`bg-overlay`). Seçili gezinme öğesi aynı beyaz
 * karo + kıl halkası: "bu sayfa öne çıkmış" ton farkıyla okunur, renkli
 * şeritle değil. Gezinme rengi vurgu ailesinden ALMAZ; palet değişince
 * kabuk sakin kalır, yalnız eylemler renklenir.
 *
 * Daraltma: masaüstünde kenar çubuğu ikon rayına iner. Üç yol: kenar
 * çubuğunun altındaki "Daralt" satırı, ⌘B / Ctrl+B ve kenardaki ince tutamaç
 * (tıkla). Genişlik YUMUŞAK değişir: yalnız dış kap animasyonlu `width`
 * değiştirir; iç düzen sabittir (ikon her durumda aynı x'te, etiketler
 * kırpılır ve solar), yani öğeler yeniden akmaz. `prefers-reduced-motion`ta
 * geçiş yok. Daralmışken etiket DOM'da kalır (ekran okuyucu okur), `title`
 * görünür ipucu olur. `peek` (varsayılan açık): daralmış rayın üzerine gelince
 * (ince işaretçi) kenar çubuğu içeriği itmeden üstüne açılır, çıkınca kapanır.
 *
 * Durum `localStorage` + çerezde (`<storageKey>=collapsed|open`) saklanır.
 * Sunucu bileşeninde çerezi okuyup `defaultCollapsed`e ver: ilk boyamada
 * sıçrama olmaz (`cookies().get(SHELL_SIDEBAR_COOKIE)?.value === "collapsed"`).
 *
 * Telefonda (< lg) kenar çubuğu yok: üstte ince bir çubuk ve menü butonu;
 * gezinme alttan açılan `Sheet`te (başparmağın eriştiği yer). Bağlantıya
 * dokununca çekmece kapanır.
 *
 * İkonlar `ReactNode` (`icon: <Inbox />`), bileşen tipi değil: sunucu
 * bileşeni istemci bileşenine fonksiyon geçiremez, öğe geçirebilir.
 * Etkin öğe `current` ile `href`in birebir eşitliği; alt sayfalar da etkin
 * sayılsın istiyorsan `current`i çağıran tarafta üst yola indir.
 *
 * YOĞUN KABUK (`density="compact"`, Nötr Masa turu): yönetim paneli, CRM ve
 * iş uygulaması için. Kenar çubuğu 13 rem (ray 3,25 rem), satırlar ince işaretçide 28 piksel
 * (dokunmatikte 44 kalır), içerik karosu "kağıt": 8 piksel köşe, kıl çizgi,
 * gölge yok. Seçili satır beyaz karo yerine bir ton koyu gri.
 * `header`: marka satırının yerine geçen yuva (`workspace-switcher.tsx`);
 * fonksiyon verilirse daralma durumunu alır. Grup `collapsible` ise başlığı
 * bir açılır butondur (`aria-expanded`); etkin sayfanın grubu kapatılsa da
 * etkin satır görünür kalır, kullanıcı nerede olduğunu kaybetmez.
 *
 *   import { House, Inbox } from "lucide-react";
 *   <AppShell
 *     brand={{ name: "Pusula", href: "/", logo: <span>P</span> }}
 *     current="/pano"
 *     user={{ name: "Elif Yıldız", detail: "Yönetici" }}
 *     groups={[{ label: "Çalışma Alanı", items: [
 *       { href: "/pano", label: "Pano", icon: <House /> },
 *       { href: "/gelen", label: "Gelen Kutusu", icon: <Inbox />, badge: 4 },
 *     ] }]}
 *   >
 *     <h1 className="p-6 text-heading font-semibold text-strong">Pano</h1>
 *   </AppShell>
 */

/** Varsayılan çerez/anahtar adı (`storageKey`). */
export const SHELL_SIDEBAR_COOKIE = "shell-sidebar";
const DEFAULT_STORAGE_KEY = "shell-sidebar";

function persistCollapsed(collapsed: boolean, key: string) {
  const value = collapsed ? "collapsed" : "open";
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Özel pencere / engelli depolama: tercih yalnız çerezde kalır.
  }
  document.cookie = `${key}=${value}; path=/; max-age=31536000; samesite=lax`;
}

/** Kayıtlı tercih; yoksa ya da depolama kapalıysa `null` (varsayılan geçerli). */
function readCollapsed(key: string | false): boolean | null {
  try {
    const saved = key ? window.localStorage.getItem(key) : null;
    return saved === "collapsed" ? true : saved === "open" ? false : null;
  } catch {
    return null;
  }
}
// Kabuk açıkken tercihi yalnız kendisi değiştirir (`choice`): dinlenecek olay yok.
const noSubscription = () => () => {};

export type ShellNavItem = { href: string; label: string; icon: ReactNode; badge?: ReactNode };
export type ShellNavGroup = {
  label?: string;
  items: readonly ShellNavItem[];
  /** Başlık açılır buton olur (etiket şart). Kapalıyken yalnız etkin satır görünür. */
  collapsible?: boolean;
  defaultOpen?: boolean;
};
export type ShellDensity = "comfortable" | "compact";

type AppShellProps = {
  brand: { name: string; href: string; logo: ReactNode };
  groups: readonly ShellNavGroup[];
  /** Etkin yol (`usePathname()`), `aria-current="page"` buna göre. */
  current: string;
  /** `compact`: 13 rem kenar çubuğu, 28 piksel satır, kağıt içerik karosu (yönetim paneli, CRM). */
  density?: ShellDensity;
  /** Kenar çubuğunun tepesinde marka satırının YERİNE: çalışma alanı değiştirici. Telefon çekmecesinde de görünür. */
  header?: ReactNode | ((state: { collapsed: boolean }) => ReactNode);
  user: { name: string; detail?: string; avatarSrc?: string | null };
  /** Kullanıcı satırının sağı: çıkış, menü… */
  userAction?: ReactNode;
  /** Arama tetikleyici; verilmezse `command-palette.tsx` açılır. */
  onSearch?: () => void;
  searchLabel?: string;
  /** Masaüstü rayındaki arama. Üst çubukta zaten bir arama alanı varsa kapat: iki alan aynı işi yapmasın. */
  railSearch?: boolean;
  defaultCollapsed?: boolean;
  /** Daralmış rayın üzerine gelince geçici açılma (ince işaretçi). Varsayılan: açık. */
  peek?: boolean;
  /** Tercihin saklandığı anahtar (localStorage ve çerez adı); `false`: saklama. */
  storageKey?: string | false;
  /** İçerik öğesi. Kabuk sayfanın kökü değilse (vitrin, gömülü önizleme) `div`: sayfada tek `main` olur. */
  contentAs?: "main" | "div";
  /** Telefon üst çubuğunun sağı (arama butonunden önce): bildirim zili gibi. */
  mobileActions?: ReactNode;
  /**
   * Telefonda alt sekme çubuğu (< lg). `openMenu` gezinme çekmecesini açar
   * ("Menü" sekmesi). Çubuğu sen `fixed inset-x-0 bottom-0 lg:hidden` ile
   * konumlarsın; kabuk içerik karosuna alttan 5 rem boşluk bırakır, son satır
   * çubuğun altında kalmaz.
   */
  bottomBar?: (api: { openMenu: () => void }) => ReactNode;
  /** Kabuğun yüksekliği; varsayılan tam ekran. */
  className?: string;
  children: ReactNode;
};

export function AppShell({
  brand,
  groups,
  current,
  density = "comfortable",
  header,
  user,
  userAction,
  onSearch = openCommandPalette,
  searchLabel = "Ara",
  railSearch = true,
  defaultCollapsed = false,
  peek = true,
  storageKey = DEFAULT_STORAGE_KEY,
  contentAs: Content = "main",
  mobileActions,
  bottomBar,
  className,
  children,
}: AppShellProps) {
  // Kayıtlı tercih sunucuda bilinemez: ilk çizim varsayılanla, hidrasyondan sonra kayıtla.
  const saved = useSyncExternalStore(noSubscription, () => readCollapsed(storageKey), () => null);
  const [choice, setChoice] = useState<boolean | null>(null);
  const collapsed = choice ?? saved ?? defaultCollapsed;
  const [peeking, setPeeking] = useState(false);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sidebarId = useId();
  const peekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const toggleCollapsed = useCallback(() => {
    setPeeking(false);
    setChoice(!collapsed);
    if (storageKey) persistCollapsed(!collapsed, storageKey);
  }, [collapsed, storageKey]);

  // Geçişler ilk boyamadan sonra açılır: kayıtlı genişlik animasyonla gelmesin.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Rota değişince telefon çekmecesi kapanır (çizim sırasında: efekt içinde setState ikinci çizim demek).
  const [shownPath, setShownPath] = useState(current);
  if (shownPath !== current) {
    setShownPath(current);
    setSheetOpen(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "b") return;
      // Metin alanında ⌘B kalın yazıdır; orada araya girme.
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      event.preventDefault();
      toggleCollapsed();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleCollapsed]);

  useEffect(() => () => clearTimeout(peekTimer.current), []);

  const open = !collapsed || peeking;
  const compact = density === "compact";
  const wide = compact ? "w-52" : "w-64";
  const narrow = compact ? "w-13" : "w-[4.25rem]";
  const slot = (state: { collapsed: boolean }) => (typeof header === "function" ? header(state) : header);
  const toggleLabel = collapsed ? "Kenar Çubuğunu Genişlet" : "Kenar Çubuğunu Daralt";
  const motion = ready ? "transition-[width] duration-200 ease-out motion-reduce:transition-none" : ""; /* davranis-ok: kenar çubuğu daralınca içerik gerçekten yer değiştirmeli; tek seferlik 200 ms, transform ile taklit edilemez */

  const startPeek = (event: React.PointerEvent) => {
    if (!peek || !collapsed || event.pointerType !== "mouse") return;
    clearTimeout(peekTimer.current);
    // Kapanmak üzereyken geri gelindiyse açık kalır; değilse kısa gecikmeyle açılır.
    if (peeking) return;
    peekTimer.current = setTimeout(() => setPeeking(true), 140);
  };
  // Kapanış gecikmeli (26 Kasım 2026, sahibinin geri bildirimi: "gittiği gibi kapanmasın"):
  // imleç rayın kenarından birkaç piksel taşınca ya da menüye doğru çapraz giderken panel
  // anında kapanıyordu. 350 ms içinde geri gelinirse açık kalır.
  const endPeek = () => {
    clearTimeout(peekTimer.current);
    peekTimer.current = setTimeout(() => setPeeking(false), 350);
  };

  return (
    // KAYDIRMA: masaüstünde kabuk ekran boyunda (`lg:h-dvh`), kenar çubuğu yerinde
    // durur ve içerik karosu KENDİ içinde kayar; telefonda sayfa pencereyle kayar.
    // Önceki `min-h-dvh` + her boyda `overflow-y-auto` içeriği hiç kaydırmıyordu
    // ama kaydırma kabı yapıyordu: içerideki `sticky` öğeler (bölüm gezintisi,
    // yapışkan tablo başlığı) yapışmıyor, uzun sayfada kenar çubuğu kayboluyordu.
    <div className={cn("flex min-h-dvh flex-col bg-surface lg:h-dvh lg:flex-row", className)}>
      {/* Telefon üst çubuğu */}
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="Gezinmeyi Aç"
          aria-haspopup="dialog"
          className="inline-grid size-11 place-items-center rounded-md text-body transition-colors hover:bg-surface-raised hover:text-strong [&_svg]:size-5"
        >
          <Menu aria-hidden strokeWidth={1.75} />
        </button>
        <Link href={brand.href} className="flex min-h-11 items-center gap-2 rounded-md font-semibold text-strong">
          <span aria-hidden className="inline-grid size-7 place-items-center [&_svg]:size-full">
            {brand.logo}
          </span>
          {brand.name}
        </Link>
        <div className="ml-auto flex items-center gap-1">
          {mobileActions}
          <button
            type="button"
            onClick={onSearch}
            aria-label={searchLabel}
            className="inline-grid size-11 place-items-center rounded-md text-body transition-colors hover:bg-surface-raised hover:text-strong [&_svg]:size-5"
          >
            <Search aria-hidden strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title={brand.name}>
        {header ? <div className="mb-3">{slot({ collapsed: false })}</div> : null}
        <ShellNav groups={groups} current={current} collapsed={false} density={density} onNavigate={() => setSheetOpen(false)} />
        <div className="mt-4 border-t border-line-soft pt-3">
          <UserRow user={user} action={userAction} collapsed={false} />
        </div>
      </Sheet>

      {/* Masaüstü kenar çubuğu: dış kap yer ayırır (animasyonlu genişlik), iç kap sabit düzenli */}
      <div className={cn("relative hidden shrink-0 lg:block", motion, collapsed ? narrow : wide)}>
        <aside
          id={sidebarId}
          aria-label="Kenar Çubuğu"
          onPointerEnter={startPeek}
          onPointerLeave={endPeek}
          className={cn(
            "absolute inset-y-0 left-0 z-20 flex flex-col overflow-hidden bg-surface",
            compact ? "gap-2 p-2" : "gap-4 p-3",
            motion,
            open ? wide : narrow,
            peeking && "rounded-r-xl bg-overlay shadow-floating ring-1 ring-line",
          )}
        >
          {header ? (
            <div className="shrink-0">{slot({ collapsed: !open })}</div>
          ) : (
            <Link
              href={brand.href}
              title={open ? undefined : brand.name}
              className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-md px-2 font-semibold text-strong"
            >
              <span aria-hidden className="inline-grid size-7 shrink-0 place-items-center [&_svg]:size-full">
                {brand.logo}
              </span>
              <Fade open={open} className="truncate">
                {brand.name}
              </Fade>
            </Link>
          )}

          {railSearch ? (
            <button
              type="button"
              onClick={onSearch}
              title={open ? undefined : searchLabel}
              aria-label={open ? undefined : searchLabel}
              className={cn(
                "flex shrink-0 items-center gap-2.5 overflow-hidden rounded-md border border-line bg-overlay text-base text-muted transition-colors hover:border-line-strong hover:text-strong [&_svg]:size-4 [&_svg]:shrink-0",
                compact ? "h-11 px-[0.5625rem] pointer-fine:h-8" : "h-10 px-[0.8125rem]",
              )}
            >
              <Search aria-hidden strokeWidth={1.75} />
              <Fade open={open} className="flex flex-1 items-center gap-2">
                <span className="flex-1 text-start">{searchLabel}</span>
                <span aria-hidden className="inline-flex"><KbdCombo keys={["⌘", "K"]} label="Komut K" /></span>
              </Fade>
            </button>
          ) : null}

          {/* While there is more below, the last rows fade out instead of being cut to a sliver.
              A mask, not an overlay: the surface colour is a translucent wash and cannot cover. */}
          <div
            ref={watchMore}
            className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 [scrollbar-width:thin] data-more:[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]"
          >
            <ShellNav groups={groups} current={current} collapsed={!open} density={density} />
          </div>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={toggleLabel}
            title={`${toggleLabel} (⌘B)`}
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
            className={cn(
              "flex shrink-0 items-center gap-2.5 overflow-hidden rounded-md text-base text-muted transition-colors hover:bg-surface-raised hover:text-strong [&_svg]:shrink-0",
              compact ? "min-h-11 px-2.5 pointer-fine:min-h-7 [&_svg]:size-4" : "min-h-10 px-[0.8125rem] [&_svg]:size-[1.125rem]",
            )}
          >
            {collapsed ? <PanelLeftOpen aria-hidden strokeWidth={1.75} /> : <PanelLeftClose aria-hidden strokeWidth={1.75} />}
            <Fade open={open} className="flex-1 text-start">
              {collapsed ? "Genişlet" : "Daralt"}
            </Fade>
          </button>

          <UserRow user={user} action={open ? userAction : null} collapsed={!open} compact={compact} />
        </aside>

        {/* Kenar tutamacı: tıkla, aç/kapa */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={toggleCollapsed}
          title={`${toggleLabel} (⌘B)`}
          className={cn(
            "group/rail absolute inset-y-0 -right-1.5 z-30 w-3 cursor-col-resize",
            "after:absolute after:inset-y-3 after:left-1/2 after:w-px after:-translate-x-1/2 after:rounded-full after:bg-transparent after:transition-colors hover:after:bg-line-strong",
          )}
        />
      </div>

      {/* İçerik: masaüstünde kuyunun içinde beyaz karo; telefonda çerçevesiz, tam genişlik (iç içe iki çerçeve yer yer) */}
      <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col lg:pl-0", compact ? "lg:py-1.5 lg:pr-1.5" : "lg:py-2 lg:pr-2", bottomBar && "max-lg:pb-20")}>
        <Content
          id={Content === "main" ? "icerik" : undefined}
          className={cn(
            "relative min-h-0 flex-1 bg-overlay lg:overflow-y-auto lg:overscroll-contain lg:ring-1 lg:ring-line",
            compact ? "lg:rounded-lg" : "lg:rounded-xl lg:shadow-raised",
          )}
        >
          {children}
        </Content>
      </div>

      {bottomBar ? bottomBar({ openMenu: () => setSheetOpen(true) }) : null}
    </div>
  );
}

/** Etiket: DOM'da kalır (ekran okuyucu), görsel olarak solar; kap genişliği kırpar. */
/** Ref callback: keeps `data-more` on a scroll box while content remains below the fold. */
function watchMore(box: HTMLDivElement | null) {
  if (!box) return;
  const update = () => box.toggleAttribute("data-more", box.scrollHeight - box.scrollTop - box.clientHeight > 1);
  // The box resizes with the window, its content when a group opens or closes.
  const observer = new ResizeObserver(update);
  observer.observe(box);
  if (box.firstElementChild) observer.observe(box.firstElementChild);
  box.addEventListener("scroll", update, { passive: true });
  return () => {
    observer.disconnect();
    box.removeEventListener("scroll", update);
  };
}

function Fade({ open, className, children }: { open: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cn("min-w-0 whitespace-nowrap transition-opacity duration-150 motion-reduce:transition-none", open ? "opacity-100 delay-75" : "opacity-0", className)}>
      {children}
    </span>
  );
}

function ShellNav({
  groups,
  current,
  collapsed,
  density = "comfortable",
  onNavigate,
}: {
  groups: readonly ShellNavGroup[];
  current: string;
  collapsed: boolean;
  density?: ShellDensity;
  onNavigate?: () => void;
}) {
  const baseId = useId();
  const compact = density === "compact";
  // Kullanıcının elle değiştirdiği gruplar; dokunulmayan grup `defaultOpen`a uyar.
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  return (
    <nav aria-label="Ana Gezinme" className={cn("grid", compact ? "gap-3" : "gap-4")}>
      {groups.map((group, groupIndex) => {
        const headingId = `${baseId}-${groupIndex}`;
        const foldable = Boolean(group.collapsible && group.label);
        const groupOpen = !foldable || (toggled[groupIndex] ?? group.defaultOpen ?? true);
        // Daralmış rayda başlık yok: grup kapalı olsa da ikonlar görünür kalır.
        const items = groupOpen || collapsed ? group.items : group.items.filter((item) => item.href === current);
        return (
          <div key={group.label ?? groupIndex} className={cn("grid", compact ? "gap-0.5" : "gap-1")}>
            {group.label ? (
              collapsed ? (
                <>
                  <span id={headingId} className="sr-only">
                    {group.label}
                  </span>
                  {groupIndex > 0 ? <span aria-hidden className="mx-3 mb-1 h-px bg-line" /> : null}
                </>
              ) : foldable ? (
                <button
                  type="button"
                  id={headingId}
                  aria-expanded={groupOpen}
                  aria-controls={`${headingId}-list`}
                  onClick={() => setToggled((value) => ({ ...value, [groupIndex]: !groupOpen }))}
                  className={cn(
                    "group/fold flex min-h-11 w-fit items-center gap-1 justify-self-start rounded-md text-start text-small font-medium whitespace-nowrap text-muted transition-colors hover:text-strong pointer-fine:min-h-6",
                    compact ? "px-2" : "px-[0.8125rem]",
                  )}
                >
                  {group.label}
                  <ChevronDown
                    aria-hidden
                    strokeWidth={2}
                    className={cn("size-3 opacity-0 transition-[opacity,rotate] duration-150 group-hover/fold:opacity-100 group-focus-visible/fold:opacity-100 motion-reduce:transition-none", !groupOpen && "-rotate-90 opacity-100")}
                  />
                </button>
              ) : (
                <span id={headingId} className={cn("whitespace-nowrap pb-0.5 text-muted", compact ? "px-2 text-small font-medium" : "px-[0.8125rem] text-small font-medium")}>
                  {group.label}
                </span>
              )
            ) : null}
            <ul id={`${headingId}-list`} aria-labelledby={group.label ? headingId : undefined} className={cn("grid", compact ? "gap-px" : "gap-0.5")}>
              {items.map((item) => {
                const active = item.href === current;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      onClick={onNavigate}
                      className={cn(
                        "flex min-h-11 items-center overflow-hidden rounded-md text-base transition-[background-color,color,box-shadow] duration-150 [&_svg]:shrink-0",
                        compact
                          ? "gap-2 px-2.5 pointer-fine:min-h-7 [&_svg]:size-4"
                          : "gap-2.5 px-[0.8125rem] pointer-fine:min-h-9 [&_svg]:size-[1.125rem]",
                        // Aktif satır: gölgesiz, halkasız yumuşak dolgu; üzerine gelme bir tık daha açık.
                        active ? "bg-surface-raised font-medium text-strong" : "text-body hover:bg-surface hover:text-strong",
                      )}
                    >
                      <span aria-hidden className={cn("inline-grid place-items-center", active ? "text-strong" : "text-muted")}>
                        {item.icon}
                      </span>
                      <Fade open={!collapsed} className="flex-1 truncate">
                        {item.label}
                      </Fade>
                      {item.badge !== undefined ? (
                        <Fade open={!collapsed}>
                          <span className={cn("text-small tabular-nums", active ? "text-body" : "text-muted")}>
                            {item.badge}
                          </span>
                        </Fade>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function UserRow({
  user,
  action,
  collapsed,
  compact = false,
}: {
  user: AppShellProps["user"];
  action?: ReactNode;
  collapsed: boolean;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex min-h-12 shrink-0 items-center gap-2.5 overflow-hidden rounded-md", compact ? "px-0.5" : "px-1.5")}>
      <Avatar name={user.name} src={user.avatarSrc} size="sm" />
      <div className={cn("min-w-0 flex-1 whitespace-nowrap transition-opacity duration-150 motion-reduce:transition-none", collapsed && "opacity-0")}>
        <p className="truncate text-base font-medium text-strong">{user.name}</p>
        {user.detail ? <p className="truncate text-small text-muted">{user.detail}</p> : null}
      </div>
      {action}
    </div>
  );
}
