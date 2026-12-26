"use client";

import { Activity, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Compass,
  Download,
  Inbox,
  Info,
  LayoutDashboard,
  ListTodo,
  LogOut,
  MessageSquare,
  Settings,
  Sparkles,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { AppShell, type ShellNavGroup } from "@/components/ui/app-shell";
import { CommandPalette, type Command } from "@/components/ui/command-palette";
import { IconButton } from "@/components/ui/icon-button";
import { NotificationCenter } from "@/components/ui/notification-center";
import { RouteProgress, startRouteProgress, stopRouteProgress } from "@/components/ui/route-progress";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { Toaster, toast } from "@/components/ui/toast";
import { BOARD, ME, PERIODS, customer, type BoardColumn, type Period } from "./_data";
import { AsistanPage } from "./_assistant";
import { BildirimPage, SNOOZED_START, buildItems, toBell, type FeedItem } from "./_notifications";
import { AyarlarPage } from "./_settings";
import { GelenPage } from "./_inbox";
import { GirisPage } from "./_login";
import { GorevlerPage } from "./_tasks";
import { PanoPage } from "./_dashboard";
import { RaporlarPage } from "./_reports";
import { TakvimPage } from "./_calendar-view";
import { useSharedState } from "./_state";
import "./pusula.css";
import { AppContext, INBOX_FILTERS, PAGES, href, type Page, type Params, type Toast } from "./_ui";

/** Sayfa geçişinde iskeletin kalma süresi: gezinme göstergesi görünsün, hap çıkmasın (420 ms). */
const LOAD_MS = 360;

const ICONS: Record<Page, ReactNode> = {
  dashboard: <LayoutDashboard />,
  inbox: <Inbox />,
  tasks: <ListTodo />,
  calendar: <CalendarDays />,
  assistant: <MessageSquare />,
  reports: <BarChart3 />,
  notifications: <Bell />,
  settings: <Settings />,
};

/** Ekip panosunda bitmemiş kart sayısı: kenar çubuğu rozeti (canlı pano durumundan). */
const openTasks = (board: readonly BoardColumn[]) => board.filter((c) => !c.done).reduce((n, c) => n + c.cards.length, 0);

/** Gezinme; Gelen Kutusu, Görevler ve Bildirimler rozetleri canlı (tek kayıttan). */
const navGroups = (unread: number, tasks: number, waiting: number): readonly ShellNavGroup[] => [
  {
    label: "Genel",
    items: (["dashboard", "inbox", "tasks", "calendar", "assistant"] as const).map((id) => ({
      href: href(id),
      label: PAGES.find((p) => p.id === id)!.label,
      icon: ICONS[id],
      badge: id === "inbox" ? waiting || undefined : id === "tasks" ? tasks : undefined,
    })),
  },
  {
    label: "Yönetim",
    items: (["reports", "notifications", "settings"] as const).map((id) => ({
      href: href(id),
      label: PAGES.find((p) => p.id === id)!.label,
      icon: ICONS[id],
      badge: id === "notifications" && unread ? unread : undefined,
    })),
  },
];

const BRAND = {
  name: "Pusula",
  href: href("dashboard"),
  logo: (
    <span className="pusula-ink inline-grid size-7 place-items-center rounded-lg">
      <Compass className="!size-4" strokeWidth={2.25} />
    </span>
  ),
};

function PageView({ page }: { page: Page }) {
  switch (page) {
    case "dashboard":
      return <PanoPage />;
    case "inbox":
      return <GelenPage />;
    case "tasks":
      return <GorevlerPage />;
    case "calendar":
      return <TakvimPage />;
    case "assistant":
      return <AsistanPage />;
    case "reports":
      return <RaporlarPage />;
    case "notifications":
      return <BildirimPage />;
    case "settings":
      return <AyarlarPage />;
  }
}

/** Geçiş sırasında hedef sayfanın iskeleti; kap `aria-busy`. */
function PageLoading({ page }: { page: Page }) {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-6 p-4 sm:p-6">
      <p className="sr-only">{PAGES.find((p) => p.id === page)?.label} yükleniyor</p>
      <div className="grid grid-cols-1 gap-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-3.5 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <SkeletonCard key={i} lines={2} action={false} />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export type PusulaAppProps = {
  /** Açılıştaki sayfa. */
  initialPage?: Page;
  /** Açılıştaki adres parametreleri: `{ ticket: "PSL-1186" }`, `{ tab: "export" }`. */
  initialParams?: Params;
  initialPeriod?: Period;
  /** Oturum kapalı başlar: giriş kartı. `"link-sent"`: bağlantı gönderilmiş hali. */
  signedOut?: boolean | "link-sent" | "new";
};

type Route = { page: Page; params: Params };
/** The story in the frame: a step of another story is not ours. */
const storyId = () => new URLSearchParams(window.location.search).get("id");
/** The browser's back button walks the screens; the address stays, so each step carries its screen itself. */
const storedRoute = (): Route | null => {
  const step = (window.history.state as { pusula?: Route & { story: string | null } } | null)?.pusula;
  return step && step.story === storyId() ? { page: step.page, params: step.params } : null;
};
const storeRoute = (page: Page, params: Params, how: "pushState" | "replaceState") => window.history[how]({ ...window.history.state, pusula: { page, params, story: storyId() } }, "");

export function PusulaApp({ initialPage = "dashboard", initialParams = {}, initialPeriod = "ay", signedOut = false }: PusulaAppProps) {
  const [route, setRoute] = useState<Route>({ page: initialPage, params: initialParams });
  const start = useRef<Route>({ page: initialPage, params: initialParams });
  const [pending, setPending] = useState<Page | null>(null);
  // Aynı sayfaya hazır bir filtreyle gelince sayfa o filtreyle yeniden kurulur.
  const [revision, setRevision] = useState(0);
  // Ayarlar bir kez açılınca sökülmez, gizlenir: "Anında Kaydedilir" diyen alanlar sayfadan çıkınca sıfırlanmaz.
  const [settingsOpened, setSettingsOpened] = useState(initialPage === "settings");
  if (route.page === "settings" && !settingsOpened) setSettingsOpened(true);
  const [period, setPeriod] = useState<Period>(initialPeriod);
  // Tek bildirim kaydı: zil kutusu, Bildirimler sayfası ve kenar çubuğu rozeti aynı listeyi okur.
  const [feed, setFeed] = useState<FeedItem[]>(() => buildItems());
  const [snoozed, setSnoozed] = useState<FeedItem[]>([SNOOZED_START]);
  const [signedIn, setSignedIn] = useState(!signedOut);
  const [board, setBoard] = useState<readonly BoardColumn[]>(BOARD);
  const shared = useSharedState();
  const waiting = useMemo(() => shared.tickets.filter((t) => t.status !== "Çözüldü"), [shared.tickets]);
  const routeRef = useRef(route);
  routeRef.current = route;
  const timer = useRef<number | null>(null);
  const noticeId = useRef(0);

  const navigate = useCallback((page: Page, params: Record<string, string | undefined> = {}) => {
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") clean[k] = v;
    if (timer.current) window.clearTimeout(timer.current);
    // Aynı sayfada parametre değişimi (sıralama, sayfa, ayrıntı) anında.
    if (page === routeRef.current.page) {
      // Sayfa içi sekme değişince içerik baştan okunur (telefonda sekme çubuğu yukarıda kalıyordu).
      if (clean.tab && clean.tab !== routeRef.current.params.tab) {
        window.scrollTo({ top: 0 });
        document.getElementById("icerik")?.scrollTo({ top: 0 });
      }
      setPending(null);
      // Opening a record is a step back can undo; a filter only changes the current one.
      storeRoute(page, clean, (clean.ticket ?? "") === (routeRef.current.params.ticket ?? "") ? "replaceState" : "pushState");
      setRoute({ page, params: clean });
      if (INBOX_FILTERS.some((key) => key in clean)) setRevision((r) => r + 1);
      // Gezinme göstergesi bağlantı tıklamasında kendiliğinden başlar; aynı sayfada iş anında bitti.
      stopRouteProgress();
      return;
    }
    startRouteProgress();
    setPending(page);
    timer.current = window.setTimeout(() => {
      storeRoute(page, clean, "pushState");
      setRoute({ page, params: clean });
      setPending(null);
      stopRouteProgress();
      // Masaüstünde içerik karosu kayar, telefonda pencere: ikisi de başa döner.
      window.scrollTo({ top: 0 });
      document.getElementById("icerik")?.scrollTo({ top: 0 });
    }, LOAD_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
    stopRouteProgress();
  }, []);

  useEffect(() => {
    storeRoute(routeRef.current.page, routeRef.current.params, "replaceState");
    const onPop = () => {
      if (timer.current) window.clearTimeout(timer.current);
      setPending(null);
      stopRouteProgress();
      const next = storedRoute() ?? start.current;
      if (INBOX_FILTERS.some((key) => next.params[key] !== routeRef.current.params[key])) setRevision((r) => r + 1);
      setRoute(next);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Uygulamanın bağlantıları `?view=…`: tıklama yakalanır, sayfa iç durumla değişir.
  // Yakalama evresinde ve belgede: kabuğun çekmecesi ve açılır menüler de kapsanır.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href^='?']") : null;
      if (!anchor) return;
      const query = new URLSearchParams(anchor.getAttribute("href")!.slice(1));
      const page = query.get("view") as Page | null;
      if (!page || !PAGES.some((p) => p.id === page)) return;
      event.preventDefault();
      query.delete("view");
      navigate(page, Object.fromEntries(query));
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [navigate]);

  const notify = useCallback((notice: Omit<Toast, "id">) => {
    const id = ++noticeId.current;
    const options = { description: notice.body };
    // Geri alınan işlemin kaydı da akıştan kalkar.
    const undo = notice.undo
      ? () => {
          notice.undo?.();
          setFeed((list) => list.filter((n) => n.id !== `t${id}`));
        }
      : undefined;
    if (undo) toast.undo(notice.title, undo, options);
    else if (notice.tone === "success") toast.success(notice.title, options);
    else toast.info(notice.title, options);
    // İşlem sonucu da akışa düşer (zil ve sayfa aynı kaydı görür).
    setFeed((list) => [
      {
        id: `t${id}`,
        kind: "bilgi",
        day: "bugun",
        title: notice.title,
        label: notice.title,
        meta: notice.body ? `${notice.body} · az önce` : "az önce",
        // Kullanıcının kendi işleminin sonucu: akışa düşer ama okunmamış sayılmaz.
        read: true,
        icon: notice.tone === "success" ? <CheckCircle2 /> : <Info />,
        tone: notice.tone === "success" ? "success" : "primary",
        at: new Date().toISOString(),
      },
      ...list,
    ]);
  }, []);

  const markRead = useCallback((ids: string[]) => setFeed((list) => list.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))), []);
  const bell = useMemo(() => feed.map(toBell), [feed]);
  const unread = feed.filter((n) => !n.read).length;
  const taskCount = openTasks(board);
  const nav = useMemo(() => navGroups(unread, taskCount, waiting.length), [unread, taskCount, waiting.length]);

  const ctx = useMemo(
    () => ({ ...shared, page: route.page, params: route.params, navigate, period, setPeriod, notifications: bell, markRead, notify, feed, setFeed, snoozed, setSnoozed, board, setBoard }),
    [shared, route, navigate, period, bell, markRead, notify, feed, snoozed, board],
  );

  const commands: Command[] = useMemo(
    () => [
      ...PAGES.map((p) => ({ id: `git-${p.id}`, label: p.label, group: "Gezinme", icon: ICONS[p.id], onSelect: () => navigate(p.id) })),
      {
        id: "randevu",
        label: "Yeni Randevu Oluştur",
        hint: "Takvim · Üç Adımlı Akış",
        group: "Eylemler",
        icon: <CalendarPlus />,
        keywords: ["toplantı", "görüşme"],
        onSelect: () => {
          navigate("calendar");
          window.setTimeout(() => document.getElementById("randevu")?.scrollIntoView({ block: "start" }), LOAD_MS + 50);
        },
      },
      { id: "acik", label: "Açık Talepleri Göster", hint: `${waiting.filter((t) => t.status === "Açık").length} talep`, group: "Eylemler", icon: <Inbox />, onSelect: () => navigate("inbox", { status: "open" }) },
      { id: "gecikme", label: "Geciken Siparişlerin Talepleri", group: "Eylemler", icon: <TriangleAlert />, keywords: ["kargo"], onSelect: () => navigate("inbox", { tag: "gecikme" }) },
      { id: "assistant", label: "Asistana Sor", group: "Eylemler", icon: <Sparkles />, keywords: ["yapay zeka", "sohbet"], onSelect: () => navigate("assistant") },
      { id: "disa", label: "Siparişleri Dışa Aktar", hint: "CSV", group: "Eylemler", icon: <Download />, onSelect: () => navigate("reports", { tab: "export" }) },
      ...PERIODS.map((p) => ({
        id: `donem-${p.value}`,
        label: `Dönem: ${p.label}`,
        group: "Pano",
        icon: <Timer />,
        keywords: ["hafta", "ay", "yıl", "dönem"],
        onSelect: () => {
          setPeriod(p.value);
          navigate("dashboard");
        },
      })),
      ...waiting.map((t) => ({
        id: t.id,
        label: `${t.id} · ${t.subject}`,
        hint: customer(t.customerId).name,
        group: "Açık Talepler",
        keywords: [customer(t.customerId).name, customer(t.customerId).contact],
        onSelect: () => navigate("inbox", { ticket: t.id }),
      })),
    ],
    [navigate, waiting],
  );

  if (!signedIn) {
    return (
      <div data-product="pusula" className="contents">
      <GirisPage
        linkSent={signedOut === "link-sent"}
        newcomer={signedOut === "new"}
        onSignedIn={() => {
          setSignedIn(true);
          setRoute({ page: "dashboard", params: {} });
        }}
      />
      </div>
    );
  }

  const loadingPage = pending;
  return (
    <AppContext.Provider value={ctx}>
      <div data-product="pusula" className="contents">
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
      <AppShell
        brand={BRAND}
        groups={nav}
        current={href(loadingPage ?? route.page)}
        user={{ name: ME.name, detail: ME.role }}
        userAction={<IconButton icon={LogOut} aria-label="Oturumu Kapat" size="sm" onClick={() => setSignedIn(false)} />}
        mobileActions={<NotificationCenter items={bell} onMarkRead={markRead} />}
        searchLabel="Ara ya da Git"
        className="pusula-shell [&>aside]:sticky [&>aside]:top-0 [&>aside]:h-dvh [&>aside]:self-start"
      >
        {loadingPage ? <PageLoading page={loadingPage} /> : route.page !== "settings" ? <PageView key={`${route.page}:${revision}`} page={route.page} /> : null}
        {settingsOpened ? (
          <Activity mode={!loadingPage && route.page === "settings" ? "visible" : "hidden"}>
            <PageView page="settings" />
          </Activity>
        ) : null}
      </AppShell>
      <CommandPalette commands={commands} placeholder="Sayfa, talep ya da komut ara" />
      <Toaster />
      </div>
    </AppContext.Provider>
  );
}
