"use client";

import {
  Archive,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CircleDollarSign,
  CircleUser,
  Download,
  FileSignature,
  FileText,
  Hash,
  Inbox,
  LayoutList,
  Mail,
  Monitor,
  Moon,
  Palette,
  Pencil,
  Plus,
  Receipt,
  Settings,
  SlidersHorizontal,
  StickyNote,
  Sun,
  Tag,
  UserRoundCheck,
  Users,
  Workflow,
  type LucideIcon,
  Loader2,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { type ShellNavGroup } from "@/components/ui/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusText } from "@/components/ui/status-icon";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, buttonClass } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { CloseButton } from "@/components/ui/close-button";
import { openCommandPalette, type Command, type CommandFilter } from "@/components/ui/command-palette";
import { DataTable, type Column } from "@/components/ui/data-table";
import { DetailSection } from "@/components/ui/detail-panel";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { KeyValueList } from "@/components/ui/key-value-list";
import { MeshGradient } from "@/components/ui/mesh-gradient";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectionAction, SelectionBar } from "@/components/ui/selection-bar";
import { Sheet } from "@/components/ui/sheet";
import { SignalHub } from "@/components/ui/signal-hub";
import { Stat } from "@/components/ui/stat";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { Toaster, toast } from "@/components/ui/toast";
import { Timeline, type TimelineEvent } from "@/components/ui/timeline";
import { WorkspaceSwitcher } from "@/components/ui/workspace-switcher";
import { cn } from "@/lib/utils";

import { DESK_PLACES } from "./_record-desk-places";
import { LiveShell } from "./_live-shell";
import { RenewalHorizon } from "./_record-horizon";

/**
 * Kayıt Masası: Nötr Masa yönünün (`notr-masa`) örnek sayfası. Yönetim paneli,
 * CRM ve iş uygulaması için yoğun, nötr, kağıt yüzeyli dil (Nötr Masa turu:
 * yalnız yapı ve ölçü; ad, metin ve rakamlar kurgusal, ÖRNEK VERİ).
 *
 * KURALLAR: gövde 14 piksel, mürekkep nötr, ekranda TEK koyu birincil eylem;
 * renk yalnız durum rozetinde, avatar ve logo karosunda. İçerik gri zeminin
 * içinde 8 piksel köşeli, kıl çizgili bir kağıt; gölge yok. Kağıdın tepesi
 * iki satır: konum (kayıt sayfasında kapat ve önceki/sonraki) ve görünüm
 * sekmeleri + eylemler.
 *
 * Altı ekran tek bileşende: liste, kayıt ayrıntısı, komut penceresi, yan panel
 * (sütun hazır ayarı, sıralama, yoğunluk ve anahtarlar listeyi gerçekten değiştirir),
 * tema penceresi ve bölünmüş giriş. Hepsi kütüphanedeki parçalarla kurulu;
 * yeni bileşen yok, beş bileşene küçük ek (bkz. hikaye açıklaması).
 */

/* ── Veri (kurgusal) ──────────────────────────────────────────────────── */

type Status = "aktif" | "yenileme" | "imza" | "risk" | "taslak";

type Contract = {
  id: string;
  customer: string;
  sector: string;
  status: Status;
  value: number;
  renewal: string;
  renewalAt: string;
  owner: string;
  seats: number;
};

const STATUS: Record<Status, { label: string; tone: "success" | "warning" | "primary" | "danger" | "neutral" }> = {
  aktif: { label: "Aktif", tone: "success" },
  yenileme: { label: "Yenileme Yakın", tone: "warning" },
  imza: { label: "İmzada", tone: "primary" },
  risk: { label: "Riskli", tone: "danger" },
  taslak: { label: "Taslak", tone: "neutral" },
};

const CONTRACTS: readonly Contract[] = [
  { id: "SZ-2041", customer: "Yelkovan Lojistik", sector: "Lojistik", status: "yenileme", value: 486000, renewal: "14 Oca 2027", renewalAt: "2027-01-14", owner: "Defne Arkadaş", seats: 120 },
  { id: "SZ-2038", customer: "Kırlangıç Yazılım", sector: "Yazılım", status: "aktif", value: 312000, renewal: "02 May 2027", renewalAt: "2027-05-02", owner: "Kerem Yalçın", seats: 64 },
  { id: "SZ-2035", customer: "Bozdoğan Tarım", sector: "Tarım", status: "imza", value: 198500, renewal: "Bekleniyor", renewalAt: "", owner: "Selin Ortaç", seats: 40 },
  { id: "SZ-2031", customer: "Çamlık Mobilya", sector: "Üretim", status: "aktif", value: 264000, renewal: "19 Mar 2027", renewalAt: "2027-03-19", owner: "Defne Arkadaş", seats: 55 },
  { id: "SZ-2027", customer: "Poyraz Enerji", sector: "Enerji", status: "risk", value: 540000, renewal: "28 Ara 2026", renewalAt: "2026-12-28", owner: "Emre Kutlu", seats: 150 },
  { id: "SZ-2024", customer: "Sarmaşık Eğitim", sector: "Eğitim", status: "aktif", value: 96000, renewal: "07 Haz 2027", renewalAt: "2027-06-07", owner: "Selin Ortaç", seats: 30 },
  { id: "SZ-2019", customer: "Akçaağaç Sağlık", sector: "Sağlık", status: "yenileme", value: 378000, renewal: "22 Oca 2027", renewalAt: "2027-01-22", owner: "Kerem Yalçın", seats: 88 },
  { id: "SZ-2016", customer: "Göktürk Makine", sector: "Üretim", status: "aktif", value: 221000, renewal: "11 Nis 2027", renewalAt: "2027-04-11", owner: "Emre Kutlu", seats: 46 },
  { id: "SZ-2012", customer: "Menekşe Kozmetik", sector: "Perakende", status: "taslak", value: 132000, renewal: "Bekleniyor", renewalAt: "", owner: "Defne Arkadaş", seats: 24 },
  { id: "SZ-2009", customer: "Demirkapı Yapı", sector: "İnşaat", status: "aktif", value: 408000, renewal: "30 Ağu 2027", renewalAt: "2027-08-30", owner: "Kerem Yalçın", seats: 96 },
  { id: "SZ-2004", customer: "Ilgaz Gıda", sector: "Gıda", status: "risk", value: 174000, renewal: "05 Oca 2027", renewalAt: "2027-01-05", owner: "Selin Ortaç", seats: 38 },
  { id: "SZ-1998", customer: "Tekirova Tekstil", sector: "Tekstil", status: "aktif", value: 289000, renewal: "16 Tem 2027", renewalAt: "2027-07-16", owner: "Emre Kutlu", seats: 70 },
];

const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;
const ME = "Defne Arkadaş";

function downloadContracts(list: readonly Contract[]) {
  const rows = [["Sözleşme No", "Müşteri", "Durum", "Yıllık Değer", "Yenileme", "Sorumlu"], ...list.map((c) => [c.id, c.customer, STATUS[c.status].label, c.value, c.renewal, c.owner])];
  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sozlesmeler.csv";
  link.click();
  URL.revokeObjectURL(url);
}

/** The sample's "today", and how far ahead a renewal counts as close. */
const TODAY = "2026-12-26";
const RENEWAL_WINDOW_DAYS = 60;
/** Due date of an upcoming task, counted from the sample's today. */
const dueIn = (days: number) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" }).format(Date.parse(TODAY) + days * 86_400_000);
const daysLeft = (c: Contract) => (c.renewalAt ? Math.round((Date.parse(c.renewalAt) - Date.parse(TODAY)) / 86_400_000) : null);
const dueSoon = (c: Contract) => {
  const days = daysLeft(c);
  return days !== null && days >= 0 && days <= RENEWAL_WINDOW_DAYS;
};
/* One definition each, read by both the tabs and the summary cards. */
const waitingSignature = (c: Contract) => c.status === "imza";

type View = "tumu" | "yenileme" | "risk" | "imza";
const VIEWS: readonly { value: View; label: string; match: (c: Contract) => boolean }[] = [
  { value: "tumu", label: "Tümü", match: () => true },
  { value: "yenileme", label: "Yenileme", match: dueSoon },
  { value: "risk", label: "Riskli", match: (c) => c.status === "risk" },
  { value: "imza", label: "İmzada", match: waitingSignature },
];

const NAV: readonly ShellNavGroup[] = [
  {
    items: [
      { href: "/gelen", label: "Gelen Kutusu", icon: <Inbox aria-hidden strokeWidth={1.75} />, badge: 4 },
      { href: "/gorevler", label: "Görevlerim", icon: <LayoutList aria-hidden strokeWidth={1.75} />, badge: 7 },
      { href: "/bildirimler", label: "Bildirimler", icon: <Bell aria-hidden strokeWidth={1.75} /> },
    ],
  },
  {
    label: "Kayıtlar",
    collapsible: true,
    items: [
      { href: "/sozlesmeler", label: "Sözleşmeler", icon: <FileSignature aria-hidden strokeWidth={1.75} />, badge: CONTRACTS.length },
      { href: "/musteriler", label: "Müşteriler", icon: <Building2 aria-hidden strokeWidth={1.75} />, badge: 31 },
      { href: "/kisiler", label: "Kişiler", icon: <Users aria-hidden strokeWidth={1.75} />, badge: 112 },
      { href: "/faturalar", label: "Faturalar", icon: <Receipt aria-hidden strokeWidth={1.75} />, badge: 9 },
    ],
  },
  {
    label: "Çalışma Alanı",
    collapsible: true,
    items: [
      { href: "/raporlar", label: "Raporlar", icon: <BarChart3 aria-hidden strokeWidth={1.75} /> },
      { href: "/otomasyonlar", label: "Otomasyonlar", icon: <Workflow aria-hidden strokeWidth={1.75} /> },
      { href: "/ayarlar", label: "Ayarlar", icon: <Settings aria-hidden strokeWidth={1.75} /> },
    ],
  },
];

const WORKSPACES = [
  { id: "satis", name: "Kuzey Satış", subtitle: "Sözleşmeler" },
  { id: "destek", name: "Kuzey Destek", subtitle: "Müşteri Başarısı" },
];

/* ── Ortak parçalar ───────────────────────────────────────────────────── */

/** Ekranın tek koyu birincil eylemi: `calm` butonun köşeli hali. */
const PRIMARY = buttonClass({ variant: "brand", size: "sm", className: "rounded-md pointer-fine:min-h-8" });
/** Kıl çizgili küçük ikincil buton. */
const OUTLINE = buttonClass({ variant: "ghost", size: "sm", className: "border border-line text-strong pointer-fine:min-h-8" });

/** Müşteri logosu yerine addan türeyen renkli harf karosu (renk burada serbest). */
const TILE_TINTS = ["bg-chart-1/22", "bg-chart-2/22", "bg-chart-3/22", "bg-chart-4/22", "bg-chart-5/22", "bg-chart-6/22"] as const;
function LogoTile({ name, size = "sm" }: { name: string; size?: "sm" | "lg" }) {
  let sum = 0;
  for (const char of name) sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center font-semibold text-strong",
        TILE_TINTS[sum % TILE_TINTS.length],
        size === "lg" ? "size-10 rounded-md text-read" : "size-5 rounded-sm text-micro",
      )}
    >
      {name.charAt(0).toLocaleUpperCase("tr-TR")}
    </span>
  );
}

function SampleStamp() {
  return <span className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-micro tracking-wide text-body">Örnek Veri</span>;
}

/** Kağıdın tepesindeki iki satır: konum satırı + sekme/eylem satırı. */
function PaperHead({ crumb, bar }: { crumb: ReactNode; bar: ReactNode }) {
  return (
    <div className="shrink-0">
      <div className="flex min-h-11 items-center gap-2 border-b border-line-soft px-3 sm:px-4">{crumb}</div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line-soft px-3 py-2 sm:px-4">{bar}</div>
    </div>
  );
}

/** Radyo karoları: yerleşim hazır ayarı ve görünüm (açık/koyu/sistem) küçük resimleri. */
function PresetTiles<T extends string>({
  legend,
  value,
  onValueChange,
  options,
}: {
  legend: string;
  value: T;
  onValueChange: (value: T) => void;
  options: readonly { value: T; label: string; thumb: ReactNode }[];
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-small font-medium text-muted">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <label key={option.value} className="group/tile grid min-w-0 cursor-pointer gap-1.5">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onValueChange(option.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="grid h-16 place-items-center overflow-hidden rounded-md border border-line bg-surface text-muted transition-colors group-hover/tile:border-line-strong peer-checked:border-strong peer-checked:text-strong peer-checked:ring-1 peer-checked:ring-strong peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
            >
              {option.thumb}
            </span>
            <span className="text-center text-small font-medium text-body peer-checked:text-strong">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Sütun hazır ayarının küçük resmi: görünen sütun sayısı kadar dikme. */
function ColumnThumb({ count }: { count: number }) {
  return (
    <span className="flex h-7 gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cn("w-1.5 rounded-full bg-current", i === 0 ? "opacity-70" : "opacity-35")} />
      ))}
    </span>
  );
}

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <span className="text-base font-medium text-strong">{label}</span>
      {children}
    </div>
  );
}

/* ── Liste ekranı ─────────────────────────────────────────────────────── */

type Density = "rahat" | "sikisik";
type Preset = "tam" | "finans" | "takip";
type Order = "yenileme" | "deger" | "musteri";

/** Sütun hazır ayarı: hangi sütunlar görünür (sıra, seçim ve müşteri hep kalır). */
const PRESET_COLUMNS: Record<Preset, readonly string[]> = {
  tam: ["id", "status", "value", "seats", "renewal", "owner"],
  finans: ["id", "value", "seats", "status"],
  takip: ["status", "renewal", "owner"],
};

const ORDER: Record<Order, (a: Contract, b: Contract) => number> = {
  // Tarihi olmayan (imza bekleyen) kayıt sona düşer.
  yenileme: (a, b) => (a.renewalAt || "9999").localeCompare(b.renewalAt || "9999"),
  deger: (a, b) => b.value - a.value,
  musteri: (a, b) => a.customer.localeCompare(b.customer, "tr-TR"),
};

type ViewSettings = { density: Density; preset: Preset; order: Order; owner: boolean; grid: boolean; strip: boolean };

function ListScreen({
  workspaceName,
  contracts,
  rows,
  view,
  onViewChange,
  onAssign,
  onExport,
  onArchive,
  freshId,
  settings,
  onOpenRecord,
  onOpenPanel,
  onOpenTheme,
  onCreate,
}: {
  workspaceName: string;
  contracts: readonly Contract[];
  /** The list as shown: filtered by the view and sorted. */
  rows: readonly Contract[];
  view: View;
  onViewChange: (view: View) => void;
  onAssign: (ids: readonly string[]) => void;
  onExport: (ids: readonly string[]) => void;
  onArchive: (ids: readonly string[]) => void;
  /** The draft just created: shown first, so it is not lost below the fold. */
  freshId?: string;
  settings: ViewSettings;
  onOpenRecord: (id: string) => void;
  onOpenPanel: () => void;
  onOpenTheme: () => void;
  onCreate: () => void;
}) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  // A row the current view hides is not acted on.
  const chosen = rows.filter((r) => picked.includes(r.id)).map((r) => r.id);
  const bulk = (run: (ids: readonly string[]) => void) => () => {
    run(chosen);
    setPicked([]);
  };
  const visible = PRESET_COLUMNS[settings.preset].filter((key) => key !== "owner" || settings.owner);
  const allPicked = rows.length > 0 && rows.every((r) => picked.includes(r.id));
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  const lead: Column<Contract>[] = [
    { key: "no", header: <span className="sr-only">Sıra</span>, numeric: true, width: "2.75rem", render: (r) => <span className="text-small text-muted">{rows.indexOf(r) + 1}</span> },
    {
      key: "sec",
      header: (
        <Checkbox
          aria-label="Bütün Satırları Seç"
          checked={allPicked}
          onChange={() => setPicked(allPicked ? [] : rows.map((r) => r.id))}
        />
      ),
      width: "2.75rem",
      render: (r) => (
        <Checkbox
          aria-label={`Seç: ${r.customer}`}
          checked={picked.includes(r.id)}
          onChange={() => setPicked((p) => (p.includes(r.id) ? p.filter((id) => id !== r.id) : [...p, r.id]))}
        />
      ),
    },
    {
      key: "customer",
      header: "Müşteri",
      render: (r) => (
        <button type="button" onClick={() => onOpenRecord(r.id)} className="-my-1 flex min-h-11 items-center gap-2 rounded-sm text-start font-medium text-strong hover:underline pointer-fine:min-h-6">
          <LogoTile name={r.customer} />
          <span className="whitespace-nowrap">{r.customer}</span>
        </button>
      ),
    },
  ];
  const optional: Column<Contract>[] = [
    { key: "id", header: "Sözleşme No", render: (r) => <span className="font-mono text-small whitespace-nowrap">{r.id}</span> },
    { key: "status", header: "Durum", render: (r) => <StatusText tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StatusText> },
    { key: "value", header: "Yıllık Değer", numeric: true, render: (r) => tl(r.value) },
    { key: "seats", header: "Lisans", numeric: true, render: (r) => r.seats },
    { key: "renewal", header: "Yenileme", render: (r) => (r.renewalAt ? <time dateTime={r.renewalAt} className="whitespace-nowrap tabular-nums">{r.renewal}</time> : <span className="text-muted">{r.renewal}</span>) },
    {
      key: "owner",
      header: "Sorumlu",
      render: (r) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <Avatar name={r.owner} size="sm" className="size-5 text-[0.5625rem]" />
          <span className="max-xl:sr-only">{r.owner}</span>
        </span>
      ),
    },
  ];
  const columns = [...lead, ...visible.flatMap((key) => optional.filter((column) => column.key === key))];

  return (
    <>
      <PaperHead
        crumb={
          <>
            <Breadcrumb items={[{ label: workspaceName }, { label: "Kayıtlar" }, { label: "Sözleşmeler" }]} className="min-w-0 flex-1 max-sm:hidden" />
            <h1 className="min-w-0 flex-1 truncate text-read font-semibold text-strong sm:sr-only">Sözleşmeler</h1>
            <SampleStamp />
          </>
        }
        bar={
          <>
            <SegmentedControl
              aria-label="Görünüm"
              size="sm"
              value={view}
              onValueChange={onViewChange}
              options={VIEWS.map((v) => ({ value: v.value, label: `${v.label} ${contracts.filter(v.match).length}` }))}
            />
            <div className="ms-auto flex flex-wrap items-center gap-2">
              <button type="button" className={OUTLINE} onClick={onOpenPanel}>
                <SlidersHorizontal aria-hidden strokeWidth={1.75} />
                <span className="max-sm:sr-only">Görünüm Ayarları</span>
              </button>
              <button type="button" className={OUTLINE} onClick={onOpenTheme}>
                <Palette aria-hidden strokeWidth={1.75} />
                <span className="max-sm:sr-only">Tema</span>
              </button>
              <button type="button" className={PRIMARY} onClick={onCreate}>
                <Plus aria-hidden strokeWidth={2} />
                Yeni Sözleşme
              </button>
            </div>
          </>
        }
      />
      <div className="grid min-w-0 gap-4 p-3 sm:p-4">
        {settings.strip ? (
          <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-line lg:grid-cols-4">
            <Stat className={CELL} label="Kayıtlı Sözleşme" value={contracts.length} note="Taslak ve imzadaki kayıtlar dahil." />
            <Stat label="Yıllık Toplam Değer" value={tl(contracts.reduce((sum, c) => sum + c.value, 0))} className={cn(CELL, "max-[22.5rem]:[&_.text-heading]:text-title")} note="Listedeki bütün kayıtların toplamı." />
            <Stat className={CELL} label="Yenilemesi Yaklaşan" value={contracts.filter(dueSoon).length} note={`Önümüzdeki ${RENEWAL_WINDOW_DAYS} gün içinde süresi dolacak.`} />
            <Stat className={CELL} label="İmza Bekleyen" value={contracts.filter(waitingSignature).length} note="Karşı tarafın imzası bekleniyor." />
          </dl>
        ) : null}
        <RenewalHorizon
          items={rows.map((c) => ({ id: c.id, customer: c.customer, value: c.value, at: c.renewalAt, date: c.renewal, status: STATUS[c.status].label, tone: STATUS[c.status].tone }))}
          today={TODAY}
          window={RENEWAL_WINDOW_DAYS}
          onOpen={onOpenRecord}
        />
        <div data-desk className="min-w-0 overflow-hidden rounded-lg border border-line">
          <DataTable
            caption="Sözleşmeler"
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            rowHeader="customer"
            density={settings.density === "sikisik" ? "compact" : "comfortable"}
            grid={settings.grid}
            stickyFirst={false}
            on="page"
            minWidth={settings.preset === "takip" ? "var(--desk-narrow)" : "var(--desk-wide)"}
            // Phone: row number, selection and contract number step aside, so customer, status and value fit.
            className="[--desk-narrow:36rem] [--desk-wide:46rem] max-sm:[--desk-narrow:26rem] max-sm:[--desk-wide:34rem] max-sm:[&_:is(td,th):nth-child(-n+2)]:hidden max-xl:[&_td]:px-2 max-xl:[&_th]:px-2 [&_.dt-scroller]:rounded-none"
            footer={
              <>
                <span className="tabular-nums">{rows.length} kayıt</span>
                {freshId ? <span role="status" className="font-medium text-strong">{freshId} taslağı eklendi</span> : null}
                <span className="ms-auto tabular-nums">Toplam {tl(total)}</span>
              </>
            }
          />
        </div>
      </div>
      <SelectionBar count={chosen.length} noun="sözleşme" onClear={() => setPicked([])}>
        <SelectionAction icon={<UserRoundCheck />} onClick={bulk(onAssign)}>
          Bana Ata
        </SelectionAction>
        <SelectionAction icon={<Download />} onClick={bulk(onExport)}>
          Dışa Aktar
        </SelectionAction>
        <SelectionAction tone="danger" icon={<Archive />} onClick={bulk(onArchive)}>
          Arşivle
        </SelectionAction>
      </SelectionBar>
    </>
  );
}

const CELL = "min-w-0 border-line-soft p-3 sm:p-4 max-lg:[&:nth-child(2n)]:border-l max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l";

/* ── New contract ─────────────────────────────────────────────────────── */

/** Two fields are enough for a draft; the rest is filled in on the record page. */
function NewContractDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (customer: string, seats: number) => void }) {
  const formId = useId();
  const [errors, setErrors] = useState<{ customer?: string; seats?: string }>({});
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setErrors({});
        onOpenChange(next);
      }}
      size="sm"
      title="Yeni Sözleşme"
      description="Taslak olarak açılır. Tarih ve sorumluyu kayıt sayfasında tamamlarsın."
      footer={
        <Button type="submit" form={formId} variant="brand" size="sm" className="rounded-md">
          Taslağı Oluştur
        </Button>
      }
    >
      <form
        id={formId}
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const customer = String(data.get("customer") ?? "").trim();
          const seats = Number(data.get("seats"));
          const next = {
            customer: customer ? undefined : "Müşteri adını yaz.",
            seats: Number.isInteger(seats) && seats > 0 ? undefined : "Bir ya da daha büyük bir sayı yaz.",
          };
          setErrors(next);
          if (next.customer || next.seats) {
            event.currentTarget.querySelector<HTMLInputElement>(next.customer ? "[name=customer]" : "[name=seats]")?.focus();
            return;
          }
          onCreate(customer, seats);
        }}
      >
        <Input label="Müşteri" name="customer" autoComplete="organization" error={errors.customer} />
        <Input label="Lisans Sayısı" name="seats" inputMode="numeric" defaultValue="10" error={errors.seats} />
      </form>
    </Dialog>
  );
}

/* ── Record actions ───────────────────────────────────────────────────── */

type RecordAction = "mail" | "edit" | "note";

const ACTION_COPY: Record<RecordAction, { title: string; submit: string; busy: string }> = {
  mail: { title: "E-posta Gönder", submit: "Gönder", busy: "Gönderiliyor" },
  edit: { title: "Kaydı Düzenle", submit: "Değişiklikleri Kaydet", busy: "Kaydediliyor" },
  note: { title: "Not Ekle", submit: "Notu Kaydet", busy: "Kaydediliyor" },
};

/** One dialog for the three record actions; each leaves a line in the record's history. */
function RecordActionDialog({
  kind,
  record,
  onClose,
  onDone,
}: {
  kind: RecordAction | null;
  record?: Contract;
  onClose: () => void;
  onDone: (kind: RecordAction, data: FormData) => void;
}) {
  const formId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => {
    clearTimeout(timer.current);
    setBusy(false);
    setError("");
    onClose();
  };
  const copy = ACTION_COPY[kind ?? "note"];
  return (
    <Dialog
      open={!!kind && !!record}
      onOpenChange={(open) => !open && close()}
      size="sm"
      title={copy.title}
      description={record ? `${record.customer} · ${record.id}` : undefined}
      footer={
        <Button type="submit" form={formId} variant="brand" size="sm" className="rounded-md" aria-disabled={busy}>
          {busy ? <Spin /> : null}
          {busy ? copy.busy : copy.submit}
        </Button>
      }
    >
      {kind && record ? (
        <form
          key={`${kind}-${record.id}`}
          id={formId}
          noValidate
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (busy) return;
            const data = new FormData(event.currentTarget);
            const missing = [...event.currentTarget.elements].find((el) => (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && !el.value.trim()) as HTMLElement | undefined;
            if (missing) {
              setError("Bu alan boş kalamaz.");
              missing.focus();
              return;
            }
            setBusy(true);
            timer.current = setTimeout(() => {
              setBusy(false);
              setError("");
              onDone(kind, data);
            }, 900);
          }}
        >
          {kind === "mail" ? (
            <>
              <Input label="Alıcı" name="to" type="email" defaultValue="nehir@musteri.example" />
              <Input label="Konu" name="subject" defaultValue={`${record.id} Yenileme Görüşmesi`} />
              <Textarea label="İleti" name="text" defaultValue="Merhaba, yenileme teklifini ekte iletiyorum. Bu hafta kısa bir görüşme ayarlayalım mı?" error={error || undefined} />
            </>
          ) : kind === "edit" ? (
            <>
              <Input label="Yıllık Değer (₺)" name="value" type="number" inputMode="numeric" min={1} defaultValue={record.value} error={error || undefined} />
              <Input label="Lisans Sayısı" name="seats" type="number" inputMode="numeric" min={1} defaultValue={record.seats} />
            </>
          ) : (
            <Textarea label="Not" name="text" placeholder="Görüşmede ne konuşuldu?" error={error || undefined} />
          )}
        </form>
      ) : null}
    </Dialog>
  );
}

/* ── Kayıt ayrıntısı ──────────────────────────────────────────────────── */

const CARD = "min-w-0 rounded-lg border border-line p-4";

function RecordScreen({ contracts, id, onClose, onMove, onRenew, onAction, log }: { contracts: readonly Contract[]; id: string; onAction: (kind: RecordAction) => void; log: readonly TimelineEvent[]; onRenew: (id: string) => void; onClose: () => void; onMove: (step: 1 | -1) => void }) {
  const index = Math.max(0, contracts.findIndex((c) => c.id === id));
  const record = contracts[index];
  const status = STATUS[record.status];
  const monthly = Math.round(record.value / 12);

  const property = (Icon: LucideIcon) => <Icon strokeWidth={1.75} />;

  return (
    <>
      <PaperHead
        crumb={
          <>
            <CloseButton aria-label="Kaydı Kapat" size="sm" bleed={false} onClick={onClose} className="-ms-2" />
            <IconButton aria-label="Önceki Kayıt" icon={ArrowUp} size="sm" disabled={index === 0} onClick={() => onMove(-1)} className="pointer-fine:size-7" />
            <IconButton aria-label="Sonraki Kayıt" icon={ArrowDown} size="sm" disabled={index === contracts.length - 1} onClick={() => onMove(1)} className="pointer-fine:size-7" />
            <span className="text-small text-muted tabular-nums">
              {index + 1} / {contracts.length}
            </span>
            <Breadcrumb items={[{ label: "Sözleşmeler", href: "/sozlesmeler" }, { label: record.customer }]} className="ms-1 min-w-0 flex-1" />
            <SampleStamp />
          </>
        }
        bar={
          <>
            <span className="flex min-w-0 items-center gap-2 text-base text-muted">
              <FileSignature aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">Sözleşme Kaydı</span>
            </span>
            <div className="ms-auto flex flex-wrap items-center gap-2">
              <button type="button" className={OUTLINE} onClick={() => onAction("mail")}>
                <Mail aria-hidden strokeWidth={1.75} />
                E-posta Gönder
              </button>
              {record.status === "yenileme" ? (
                <span role="status" className="flex min-h-8 items-center gap-1.5 text-base font-medium text-strong">
                  <CalendarClock aria-hidden className="size-4 text-primary-ink" strokeWidth={1.75} />
                  Yenileme Sürüyor
                </span>
              ) : (
                <button type="button" className={PRIMARY} onClick={() => onRenew(record.id)}>
                  Yenileme Başlat
                </button>
              )}
            </div>
          </>
        }
      />
      <div className="grid min-w-0 flex-1 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
        <aside aria-label="Kayıt Özellikleri" className="min-w-0 border-line-soft p-3 max-lg:border-b sm:p-4 lg:border-r">
          <div className="flex items-center gap-3">
            <LogoTile name={record.customer} size="lg" />
            <div className="min-w-0">
              <h1 className="truncate text-read font-semibold text-strong">{record.customer}</h1>
              <p className="font-mono text-small text-muted">{record.id}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" className={OUTLINE} onClick={() => onAction("edit")}>
              <Pencil aria-hidden strokeWidth={1.75} />
              Düzenle
            </button>
            <button type="button" className={OUTLINE} onClick={() => onAction("note")}>
              <StickyNote aria-hidden strokeWidth={1.75} />
              Not Ekle
            </button>
          </div>
          <Tabs
            aria-label="Kayıt Bilgileri"
            className="mt-4 [&_[role=tabpanel]]:pt-3"
            items={[
              {
                value: "ayrinti",
                label: "Ayrıntılar",
                panel: (
                  <KeyValueList
                    layout="property"
                    items={[
                      { icon: property(Tag), label: "Durum", value: <StatusText tone={status.tone}>{status.label}</StatusText> },
                      { icon: property(CircleDollarSign), label: "Yıllık Değer", value: tl(record.value) },
                      { icon: property(Hash), label: "Lisans", value: `${record.seats} kullanıcı` },
                      { icon: property(CalendarClock), label: "Yenileme", value: record.renewal },
                      { icon: property(Building2), label: "Sektör", value: <Badge shape="rounded">{record.sector}</Badge> },
                      {
                        icon: property(CircleUser),
                        label: "Sorumlu",
                        value: (
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Avatar name={record.owner} size="sm" className="size-5 text-[0.5625rem]" />
                            <span className="truncate">{record.owner}</span>
                          </span>
                        ),
                      },
                      { icon: property(FileText), label: "Plan", value: "Kurumsal Yıllık" },
                    ]}
                  />
                ),
              },
              {
                value: "kisiler",
                label: "Kişiler",
                count: 3,
                panel: (
                  <ul className="grid gap-2.5">
                    {[
                      { name: "Nehir Sağlam", role: "Satın Alma Müdürü" },
                      { name: "Baran Öztekin", role: "Bilgi İşlem Sorumlusu" },
                      { name: "İpek Demirel", role: "Finans Uzmanı" },
                    ].map((person) => (
                      <li key={person.name} className="flex items-center gap-2.5">
                        <Avatar name={person.name} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate text-base font-medium text-strong">{person.name}</span>
                          <span className="block truncate text-small text-muted">{person.role}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </aside>

        <div className="min-w-0 p-3 sm:p-4">
          <Tabs
            aria-label="Kayıt Bölümleri"
            variant="underline"
            className="[&_[role=tabpanel]]:pt-4"
            items={[
              {
                value: "ozet",
                label: "Özet",
                panel: (
                  <div className="grid gap-4">
                    <dl className="grid gap-3 sm:grid-cols-2">
                      <Stat
                        className={CARD}
                        label="Aylık Yinelenen Gelir"
                        value={tl(monthly)}
                        badge={<Badge tone="success" shape="rounded">Düzenli</Badge>}
                        note="Yıllık değerin on ikiye bölünmüş hali. Son üç faturanın tamamı vadesinde ödendi."
                      />
                      <Stat
                        className={CARD}
                        label="Lisans Kullanımı"
                        value={`${Math.round(record.seats * 0.82)} / ${record.seats}`}
                        badge={<Badge tone="neutral" shape="rounded">%82</Badge>}
                        note="Son 30 günde en az bir kez giriş yapan kullanıcılar. Kalan lisanslar atanmayı bekliyor."
                      />
                      <Stat
                        className={CARD}
                        label="Yenilemeye Kalan"
                        value={record.renewalAt ? `${daysLeft(record)} gün` : "Belirsiz"}
                        badge={<Badge tone={status.tone} shape="rounded">{status.label}</Badge>}
                        note="Yenileme görüşmesi sözleşme bitiminden 60 gün önce açılır. Teklif taslağı hazır."
                      />
                      <Stat
                        className={CARD}
                        label="Açık Destek Talebi"
                        value="2"
                        badge={<Badge tone="warning" shape="rounded">1 Bekliyor</Badge>}
                        note="Biri fatura adresi değişikliği. Diğeri tek oturum açma kurulumu için yanıt bekliyor."
                      />
                    </dl>
                    <div className="grid gap-3 xl:grid-cols-2">
                      <DetailSection title="Yaklaşan İşler" count={5} className={CARD}>
                        <ul className="mt-2 divide-y divide-line-soft">
                          {[
                            { title: "Yenileme Teklifini Gönder", due: dueIn(2), who: record.owner },
                            { title: "Lisans Sayısını Doğrula", due: dueIn(4), who: "Kerem Yalçın" },
                            { title: "Hukuk Onayını Al", due: dueIn(6), who: "Selin Ortaç" },
                            { title: "Yenileme Toplantısını Planla", due: dueIn(10), who: "Emre Kutlu" },
                            { title: "İmzalı Kopyayı Arşivle", due: dueIn(21), who: record.owner },
                          ].map((task) => (
                            <li key={task.title} className="flex min-h-10 items-center gap-3 py-1.5">
                              <span className="min-w-0 flex-1 truncate text-base text-strong">{task.title}</span>
                              <span className="shrink-0 text-small text-muted tabular-nums">{task.due}</span>
                              <Avatar name={task.who} size="sm" className="size-5 text-[0.5625rem]" />
                            </li>
                          ))}
                        </ul>
                      </DetailSection>
                      <DetailSection title="Son Hareketler" className={CARD}>
                        <Timeline
                          className="mt-3"
                          events={[
                            ...log,
                            { id: "h1", at: "2026-12-03", when: "3 Aralık", title: "Yenileme Görüşmesi Açıldı", description: "Teklif taslağı sorumluya atandı." },
                            { id: "h2", at: "2026-11-18", when: "18 Kasım", title: "Fatura Ödendi", tone: "success", description: "Kasım dönemi faturası vadesinde kapandı." },
                            { id: "h3", at: "2026-10-02", when: "2 Ekim", title: "Lisans Sayısı Artırıldı", description: "20 yeni kullanıcı eklendi." },
                          ]}
                        />
                      </DetailSection>
                    </div>
                  </div>
                ),
              },
              {
                value: "belgeler",
                label: "Belgeler",
                count: 4,
                panel: (
                  <ul className="divide-y divide-line-soft rounded-lg border border-line">
                    {["Ana Sözleşme", "Ek Protokol 1", "Veri İşleme Eki", "Yenileme Teklifi Taslağı"].map((doc) => (
                      <li key={doc} className="flex min-h-11 items-center gap-2.5 px-3 text-base text-strong">
                        <FileText aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                        {doc}
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}

/* ── Komut penceresi verisi ───────────────────────────────────────────── */

const FILTERS: readonly CommandFilter[] = [
  { value: "", label: "Tümü" },
  { value: "sozlesme", label: "Sözleşmeler", icon: <FileSignature aria-hidden strokeWidth={1.75} /> },
  { value: "musteri", label: "Müşteriler", icon: <Building2 aria-hidden strokeWidth={1.75} /> },
  { value: "eylem", label: "Eylemler", icon: <Workflow aria-hidden strokeWidth={1.75} /> },
];

/* ── Giriş ekranı ─────────────────────────────────────────────────────── */

const LINK = "inline-flex min-h-11 items-center underline underline-offset-2 hover:text-strong pointer-fine:min-h-0";

function Spin() {
  return <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:hidden" />;
}

function Mark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-grid size-7 place-items-center rounded-md bg-strong text-page [&_svg]:size-4", className)}>
      <FileSignature strokeWidth={2} />
    </span>
  );
}

type Method = "password" | "sso" | "passkey";

const LEGAL = {
  terms: { title: "Kullanım Koşulları", text: "Hesabını yalnız yetkili olduğun çalışma alanında kullanırsın. Kayıtlardaki verinin sahibi çalışma alanıdır; ayrılınca erişimin kapanır." },
  privacy: { title: "Gizlilik Bildirimi", text: "Ad, e-posta ve oturum bilgini hesabını korumak için saklarız. Müşteri kayıtları reklam için kullanılmaz; silme isteğin 30 gün içinde uygulanır." },
} as const;

function SignInScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [busy, setBusy] = useState<Method | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string; passkey?: string }>({});
  const [legal, setLegal] = useState<keyof typeof LEGAL | null>(null);
  const passkeyTries = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const signIn = (method: Method) => {
    if (busy) return;
    setBusy(method);
    setErrors({});
    timer.current = setTimeout(() => {
      // The first passkey attempt fails so the retry path can be seen.
      if (method === "passkey" && passkeyTries.current++ === 0) {
        setBusy(null);
        setErrors({ passkey: "Bu cihazda geçiş anahtarı bulunamadı. Güvenlik anahtarını takıp yeniden dene ya da şifreyle gir." });
        return;
      }
      onSignedIn();
    }, 900);
  };
  return (
    <div className="grid min-h-dvh bg-page lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <main className="flex min-w-0 flex-col justify-between gap-10 p-6 sm:p-10">
        <p className="flex items-center gap-2 text-base font-semibold text-strong">
          <Mark />
          Kayıt Masası
        </p>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const next = {
              email: /^\S+@\S+\.\S+$/.test(String(data.get("email"))) ? undefined : "Geçerli bir e-posta yaz.",
              password: String(data.get("password")) ? undefined : "Şifreni yaz.",
            };
            if (next.email || next.password) {
              setErrors(next);
              event.currentTarget.querySelector<HTMLInputElement>(next.email ? "[name=email]" : "[name=password]")?.focus();
              return;
            }
            signIn("password");
          }}
          className="mx-auto grid w-full max-w-sm gap-4"
        >
          <div>
            <h1 className="text-heading font-semibold tracking-tight text-strong">Çalışma Alanına Giriş Yap</h1>
            <p className="mt-1.5 text-base text-body">Sözleşmelerin ve müşteri kayıtların kaldığın yerde duruyor.</p>
          </div>
          <Input label="E-posta" type="email" name="email" autoComplete="email" placeholder="ad@sirket.example" error={errors.email} />
          <Input label="Şifre" type="password" name="password" autoComplete="current-password" error={errors.password} />
          <Button type="submit" variant="brand" className="rounded-md" aria-disabled={busy === "password"}>
            {busy === "password" ? <Spin /> : null}
            Giriş Yap
          </Button>
          <div className="flex items-center gap-3 text-small text-muted" role="separator" aria-label="ya da">
            <span aria-hidden className="h-px flex-1 bg-line" />
            <span aria-hidden>ya da</span>
            <span aria-hidden className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-2">
            <Button type="button" variant="ghost" className="border border-line text-strong" aria-disabled={busy === "sso"} onClick={() => signIn("sso")}>
              {busy === "sso" ? <Spin /> : null}
              Tek Oturum Açma ile Devam Et
            </Button>
            <Button type="button" variant="ghost" className="border border-line text-strong" aria-disabled={busy === "passkey"} onClick={() => signIn("passkey")}>
              {busy === "passkey" ? <Spin /> : null}
              {errors.passkey ? "Geçiş Anahtarını Yeniden Dene" : "Geçiş Anahtarı ile Devam Et"}
            </Button>
            {errors.passkey ? (
              <p role="alert" className="text-small text-danger-ink">
                {errors.passkey}
              </p>
            ) : null}
          </div>
        </form>
        <p className="text-small text-muted">
          Devam ederek{" "}
          <button type="button" className={LINK} onClick={() => setLegal("terms")}>Kullanım Koşulları</button> ile{" "}
          <button type="button" className={LINK} onClick={() => setLegal("privacy")}>Gizlilik Bildirimi</button>ni kabul etmiş olursun.
        </p>
      </main>
      <Dialog open={!!legal} onOpenChange={(open) => !open && setLegal(null)} size="sm" title={legal ? LEGAL[legal].title : ""}>
        <p className="text-base text-body">{legal ? LEGAL[legal].text : ""}</p>
      </Dialog>
      <div className="min-w-0 p-1.5 max-lg:hidden">
        <MeshGradient tone="neutral" intensity="soft" scrim className="flex h-full flex-col items-center justify-center gap-10 rounded-lg p-10 ring-1 ring-line">
          <SignalHub
            label="Kayıt Akışı Örneği"
            mark={<FileSignature strokeWidth={1.5} />}
            className="max-w-2xl"
            nodes={[
              { id: "a", name: "Sözleşme", status: "İmzada", progress: 0.75, detail: "Karşı taraf imzası bekleniyor", icon: <FileText strokeWidth={1.75} /> },
              { id: "b", name: "Müşteri", status: "Güncel", progress: 1, detail: "Kişiler ve adres eşlendi", icon: <Building2 strokeWidth={1.75} /> },
              { id: "c", name: "Fatura", status: "Sırada", progress: 0.25, detail: "İmzadan sonra kesilecek", icon: <Receipt strokeWidth={1.75} /> },
            ]}
          />
          <p className="max-w-md text-center text-lead text-balance text-strong">Sözleşme, müşteri ve fatura tek kayıtta buluşur.</p>
        </MeshGradient>
      </div>
    </div>
  );
}

/* ── Sayfa ────────────────────────────────────────────────────────────── */

export type KayitMasasiProps = {
  /** Açılan ekran. */
  screen?: "list" | "record" | "signin";
  /** Sayfa açılırken üstünde duran katman. */
  overlay?: "none" | "command" | "panel" | "theme";
};

type Appearance = "light" | "dark" | "system";

/** Tema penceresindeki vurgu renkleri: telefonda tek satıra sığan altı palet. */
const ACCENTS = [
  { id: "signature", label: "Mavi" },
  { id: "verdant", label: "Çam Yeşili" },
  { id: "ember", label: "Bakır" },
  { id: "iris", label: "İndigo" },
  { id: "rose", label: "Pembe" },
  { id: "ruby", label: "Kırmızı" },
] as const;

export function KayitMasasiPage({ screen = "list", overlay = "none" }: KayitMasasiProps) {
  const [workspace, setWorkspace] = useState("satis");
  const [signedIn, setSignedIn] = useState(false);
  const [action, setAction] = useState<RecordAction | null>(null);
  const [logs, setLogs] = useState<Record<string, readonly TimelineEvent[]>>({});
  const [contracts, setContracts] = useState<readonly Contract[]>(CONTRACTS);
  const [creating, setCreating] = useState(false);
  const [freshId, setFreshId] = useState<string>();
  const [view, setView] = useState<View>("tumu");
  const [recordId, setRecordId] = useState<string | null>(screen === "record" ? CONTRACTS[0].id : null);
  const [panelOpen, setPanelOpen] = useState(overlay === "panel");
  const [themeOpen, setThemeOpen] = useState(overlay === "theme");
  const [settings, setSettings] = useState<ViewSettings>({ density: "sikisik", preset: "tam", order: "yenileme", owner: true, grid: true, strip: true });
  const set = <K extends keyof ViewSettings>(key: K, value: ViewSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const [appearance, setAppearance] = useState<Appearance | null>(null);
  // Seçim yapılmadan önce karoda sayfanın o anki teması işaretli görünür.
  const [inherited, setInherited] = useState<Appearance>("light");
  useEffect(() => {
    setInherited(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  useEffect(() => {
    if (overlay === "command") openCommandPalette();
  }, [overlay]);

  // Görünüm seçimi anında uygulanır; sayfa kapanınca önceki tema geri gelir.
  useEffect(() => {
    if (!appearance) return;
    const root = document.documentElement;
    const before = root.dataset.theme;
    const dark = appearance === "dark" || (appearance === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "dark" : "light";
    return () => {
      if (before) root.dataset.theme = before;
    };
  }, [appearance]);

  const commands = useMemo<{ all: Command[]; first: Command[] }>(() => {
    const records = contracts.flatMap<Command>((c) => [
      {
        id: `s-${c.id}`,
        group: "Sözleşmeler",
        scope: "sozlesme",
        label: `${c.id} · ${c.customer}`,
        hint: `${STATUS[c.status].label} · ${tl(c.value)} · Yenileme ${c.renewal}`,
        icon: <FileSignature aria-hidden strokeWidth={1.75} />,
        secondary: { label: "Yenileme Başlat", onSelect: () => setRecordId(c.id) },
        onSelect: () => setRecordId(c.id),
      },
    ]);
    const customers = contracts.map<Command>((c) => ({
      id: `m-${c.id}`,
      group: "Müşteriler",
      scope: "musteri",
      label: c.customer,
      hint: `${c.sector} · ${c.seats} lisans · Sorumlu ${c.owner}`,
      icon: <Building2 aria-hidden strokeWidth={1.75} />,
      onSelect: () => setRecordId(c.id),
    }));
    const actions: Command[] = [
      { id: "e-yeni", group: "Eylemler", scope: "eylem", label: "Yeni Sözleşme Oluştur", hint: "Taslak olarak listeye eklenir", icon: <Plus aria-hidden strokeWidth={1.75} />, shortcut: ["N"], onSelect: () => setCreating(true) },
      { id: "e-gorunum", group: "Eylemler", scope: "eylem", label: "Görünüm Ayarlarını Aç", hint: "Sütunlar, sıralama ve yoğunluk", icon: <SlidersHorizontal aria-hidden strokeWidth={1.75} />, onSelect: () => setPanelOpen(true) },
      { id: "e-tema", group: "Eylemler", scope: "eylem", label: "Temayı Değiştir", hint: "Görünüm, vurgu rengi ve yoğunluk", icon: <Palette aria-hidden strokeWidth={1.75} />, onSelect: () => setThemeOpen(true) },
    ];
    // Before anything is typed the palette stays short; a search reads every record.
    return { all: [...records, ...customers, ...actions], first: [...records.slice(0, 5), ...customers.slice(0, 3), ...actions] };
  }, [contracts]);

  if (screen === "signin" && !signedIn) return <SignInScreen onSignedIn={() => setSignedIn(true)} />;

  const workspaceName = WORKSPACES.find((w) => w.id === workspace)?.name ?? WORKSPACES[0].name;
  const record = contracts.find((c) => c.id === recordId);
  const nav = NAV.map((group) => ({ ...group, items: group.items.map((item) => (item.href === "/sozlesmeler" ? { ...item, badge: contracts.length } : item)) }));

  const sorted = [...contracts].sort((a, b) => Number(b.id === freshId) - Number(a.id === freshId) || ORDER[settings.order](a, b));
  const shown = sorted.filter(VIEWS.find((v) => v.value === view)!.match);
  // Position and previous/next follow the list as shown; a record opened from outside it follows the whole list.
  const trail = shown.some((c) => c.id === recordId) ? shown : sorted;

  const move = (step: 1 | -1) => {
    const index = trail.findIndex((c) => c.id === recordId);
    const next = trail[index + step];
    if (next) setRecordId(next.id);
  };

  /** Applies a bulk change and offers to take it back. */
  const bulkChange = (title: string, next: readonly Contract[]) => {
    const before = contracts;
    setContracts(next);
    toast.undo(title, () => setContracts(before));
  };
  const assign = (ids: readonly string[]) =>
    bulkChange(
      `${ids.length} sözleşme sana atandı`,
      contracts.map((c) => (ids.includes(c.id) ? { ...c, owner: ME } : c)),
    );
  const archive = (ids: readonly string[]) =>
    bulkChange(
      `${ids.length} sözleşme arşivlendi`,
      contracts.filter((c) => !ids.includes(c.id)),
    );
  const exportCsv = (ids: readonly string[]) => {
    downloadContracts(contracts.filter((c) => ids.includes(c.id)));
    toast.success("CSV İndirildi", { description: `${ids.length} sözleşme.` });
  };

  return (
    <div
      onClickCapture={(event) => {
        // "Sözleşmeler" in the sidebar or the breadcrumb also closes the open record.
        const link = (event.target as Element).closest("a[href='/sozlesmeler']");
        if (!link) return;
        event.preventDefault();
        setRecordId(null);
      }}
    >
    <LiveShell
      views={DESK_PLACES}
      commands={commands.all}
      palette={{ emptyCommands: commands.first, maxResults: 11, label: "Komut Penceresi", placeholder: "Kayıt, müşteri ya da eylem ara", emptyText: "Eşleşen kayıt yok.", filters: FILTERS, numbered: true, className: "max-w-2xl rounded-lg" }}
      density="compact"
      storageKey={false}
      brand={{
        name: "Kayıt Masası",
        href: "/sozlesmeler",
        // Kabuk logoyu karoya yayar; iç boşluk ikonu karonun içinde tutar.
        logo: (
          <span className="grid size-full place-items-center rounded-md bg-strong p-1.5 text-page">
            <FileSignature strokeWidth={2} />
          </span>
        ),
      }}
      header={({ collapsed }) => (
        <WorkspaceSwitcher
          workspaces={WORKSPACES}
          value={workspace}
          onValueChange={setWorkspace}
          collapsed={collapsed}
          className={cn("min-h-11 rounded-md bg-transparent", collapsed ? "p-0" : "gap-2 p-1")}
        />
      )}
      groups={nav}
      current="/sozlesmeler"
      searchLabel="Ara"
      user={{ name: ME, detail: "Satış Yöneticisi" }}
    >
      <div className="flex min-h-full min-w-0 flex-col">
        {recordId ? (
          <RecordScreen
            contracts={trail}
            onAction={setAction}
            log={logs[recordId] ?? []}
            onRenew={(id) => setContracts((list) => list.map((c) => (c.id === id ? { ...c, status: "yenileme" } : c)))}
            id={recordId}
            onClose={() => setRecordId(null)} onMove={move} />
        ) : (
          <ListScreen
            workspaceName={workspaceName}
            contracts={contracts}
            rows={shown}
            view={view}
            onViewChange={setView}
            onAssign={assign}
            onExport={exportCsv}
            onArchive={archive}
            freshId={freshId}
            onCreate={() => setCreating(true)}
            settings={settings}
            onOpenRecord={setRecordId}
            onOpenPanel={() => setPanelOpen(true)}
            onOpenTheme={() => setThemeOpen(true)}
          />
        )}
      </div>

      <RecordActionDialog
        kind={action}
        record={record}
        onClose={() => setAction(null)}
        onDone={(kind, data) => {
          if (!record) return;
          if (kind === "edit") setContracts((list) => list.map((c) => (c.id === record.id ? { ...c, value: Number(data.get("value")), seats: Number(data.get("seats")) } : c)));
          const event: TimelineEvent = {
            id: `log-${Date.now()}`,
            at: "2026-12-26",
            when: "Bugün",
            title: kind === "mail" ? "E-posta Gönderildi" : kind === "edit" ? "Kayıt Güncellendi" : "Not Eklendi",
            description: kind === "mail" ? String(data.get("subject")) : kind === "edit" ? `${tl(Number(data.get("value")))} · ${data.get("seats")} lisans` : String(data.get("text")),
          };
          setLogs((all) => ({ ...all, [record.id]: [event, ...(all[record.id] ?? [])] }));
          setAction(null);
        }}
      />

      <NewContractDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(customer, seats) => {
          const last = Math.max(...contracts.map((c) => Number(c.id.slice(3))));
          const draft: Contract = { id: `SZ-${last + 3}`, customer, sector: "Belirlenmedi", status: "taslak", value: seats * 4200, renewal: "Bekleniyor", renewalAt: "", owner: ME, seats };
          setContracts((list) => [draft, ...list]);
          setCreating(false);
          setFreshId(draft.id);
          setView("tumu");
          setRecordId(null);
        }}
      />

      <Sheet
        open={panelOpen}
        onOpenChange={setPanelOpen}
        side="right"
        title="Görünüm Ayarları"
        description="Değişiklikler listeye anında uygulanır."
        icon={<SlidersHorizontal strokeWidth={1.75} />}
        footer={
          <Button variant="brand" size="sm" className="rounded-md" onClick={() => setPanelOpen(false)}>
            Bitti
          </Button>
        }
      >
        <div className="grid gap-6">
          <PresetTiles
            legend="Sütun Hazır Ayarı"
            value={settings.preset}
            onValueChange={(value) => set("preset", value)}
            options={[
              { value: "tam", label: "Tam", thumb: <ColumnThumb count={6} /> },
              { value: "finans", label: "Finans", thumb: <ColumnThumb count={4} /> },
              { value: "takip", label: "Takip", thumb: <ColumnThumb count={3} /> },
            ]}
          />
          <SettingRow label="Sıralama">
            <SegmentedControl
              aria-label="Sıralama"
              size="sm"
              value={settings.order}
              onValueChange={(value) => set("order", value)}
              options={[
                { value: "yenileme", label: "Yenileme" },
                { value: "deger", label: "Değer" },
                { value: "musteri", label: "Müşteri" },
              ]}
            />
          </SettingRow>
          <SettingRow label="Satır Yoğunluğu">
            <SegmentedControl
              aria-label="Satır Yoğunluğu"
              size="sm"
              value={settings.density}
              onValueChange={(value) => set("density", value)}
              options={[
                { value: "rahat", label: "Rahat" },
                { value: "sikisik", label: "Sıkışık" },
              ]}
            />
          </SettingRow>
          <div className="grid gap-3 border-t border-line-soft pt-5">
            <Switch label="Sorumlu Sütunu" hint="Satırın sonunda kişi adı ve avatarı görünür." placement="end" checked={settings.owner} onChange={(event) => set("owner", event.target.checked)} />
            <Switch label="Sütun Çizgileri" hint="Hücreler arasında kıl çizgi kalır." placement="end" checked={settings.grid} onChange={(event) => set("grid", event.target.checked)} />
            <Switch label="Özet Şeridi" hint="Listenin üstünde dört ölçü gösterilir." placement="end" checked={settings.strip} onChange={(event) => set("strip", event.target.checked)} />
          </div>
        </div>
      </Sheet>

      <Dialog
        open={themeOpen}
        onOpenChange={setThemeOpen}
        size="sm"
        title="Tema"
        description="Seçimler anında uygulanır."
        footer={
          <Button variant="brand" size="sm" className="rounded-md" onClick={() => setThemeOpen(false)}>
            Bitti
          </Button>
        }
      >
        <div className="grid gap-5">
          <PresetTiles<Appearance>
            legend="Görünüm"
            value={appearance ?? inherited}
            onValueChange={setAppearance}
            options={[
              { value: "light", label: "Açık", thumb: <Sun className="size-5" strokeWidth={1.75} /> },
              { value: "dark", label: "Koyu", thumb: <Moon className="size-5" strokeWidth={1.75} /> },
              { value: "system", label: "Sistem", thumb: <Monitor className="size-5" strokeWidth={1.75} /> },
            ]}
          />
          <div className="grid min-w-0 gap-2">
            <span className="text-small font-medium text-muted">Vurgu Rengi</span>
            <PaletteSwitcher
              initialPalette="signature"
              initialTheme={null}
              floating={false}
              label="Vurgu Rengi"
              palettes={ACCENTS}
              className="w-fit max-w-full border-0 bg-transparent p-0 shadow-none"
            />
          </div>
          <SettingRow label="Yoğunluk">
            <SegmentedControl
              aria-label="Yoğunluk"
              size="sm"
              value={settings.density}
              onValueChange={(value) => set("density", value)}
              options={[
                { value: "rahat", label: "Rahat" },
                { value: "sikisik", label: "Sıkışık" },
              ]}
            />
          </SettingRow>
        </div>
      </Dialog>
      <Toaster />
    </LiveShell>
    </div>
  );
}
