"use client";

/* token-ok-file: renk seçicideki hex değerler kullanıcı VERİSİ (etiket rengi), sistem rengi değil. */

import {
  Bean,
  Bell,
  Bold,
  Italic,
  Underline,
  Coffee,
  FileText,
  Flame,
  Folder,
  FolderOpen,
  LayoutGrid,
  List,
  Package,
  Pencil,
  Printer,
  RotateCcw,
  Settings,
  Share2,
  Store,
  Trash2,
  Truck,
  Copy,
  Eye,
  Tag,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Announcement } from "@/components/ui/announcement";
import { AssigneePicker } from "@/components/ui/assignee-picker";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonGroup } from "@/components/ui/button-group";
import { Carousel } from "@/components/ui/carousel";
import { Checkbox } from "@/components/ui/checkbox";
import { ChipGroup, FilterChip, RemovableChip } from "@/components/ui/chip";
import { CloseButton } from "@/components/ui/close-button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Combobox } from "@/components/ui/combobox";
import { openCommandPalette } from "@/components/ui/command-palette";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { CodeBlock, installTabs } from "@/components/ui/code-block";
import { CompareSlider } from "@/components/ui/compare-slider";
import { HoldButton } from "@/components/ui/hold-button";
import { Reactions } from "@/components/ui/reactions";
import { ProductTour } from "@/components/ui/product-tour";
import { SelectionAction, SelectionBar } from "@/components/ui/selection-bar";
import { SignaturePad } from "@/components/ui/signature-pad";
import { SplitButton } from "@/components/ui/split-button";
import { TocNav } from "@/components/ui/toc-nav";
import { TimeScrubber } from "@/components/ui/time-scrubber";
import { Marquee } from "@/components/ui/marquee";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { CopyButton } from "@/components/ui/copy-button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { DigitRoll } from "@/components/ui/digit-roll";
import { DateCalendar, type DateRange } from "@/components/ui/date-calendar";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Divider } from "@/components/ui/divider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { SpotArt } from "@/components/ui/spot-art";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { HoverCard, ProfilePreview } from "@/components/ui/hover-card";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { InputOTP } from "@/components/ui/input-otp";
import { KanbanBoard, type KanbanColumn } from "@/components/ui/kanban-board";
import { Kbd, KbdCombo } from "@/components/ui/kbd";
import { LoadingMark } from "@/components/ui/loading-mark";
import { Meter, SegmentedMeter } from "@/components/ui/meter";
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";
import { NumberField } from "@/components/ui/number-field";
import { Pagination } from "@/components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { RadioGroup } from "@/components/ui/radio-group";
import { Rating, RatingInput } from "@/components/ui/rating";
import { startRouteProgress, stopRouteProgress } from "@/components/ui/route-progress";
import { useDelayedFlag } from "@/components/ui/use-delayed-flag";
import { HighlightMatch, SearchField, matchesTr } from "@/components/ui/search-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton, SkeletonRow } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Sparkline } from "@/components/ui/sparkline";
import { Spinner } from "@/components/ui/spinner";
import { Stat, StatGrid } from "@/components/ui/stat";
import { Stepper } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { TagInput } from "@/components/ui/tag-input";
import { TaskList, type Task } from "@/components/ui/task-list";
import { Textarea } from "@/components/ui/textarea";
import { TickRuler } from "@/components/ui/tick-ruler";
import { TimeField } from "@/components/ui/time-field";
import { Timeline } from "@/components/ui/timeline";
import { Toaster, toast } from "@/components/ui/toast";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { InfoTip, Tooltip } from "@/components/ui/tooltip";
import { TreeTable } from "@/components/ui/tree-table";
import { TreeView } from "@/components/ui/tree-view";
import { WeekCalendar, type CalendarEvent } from "@/components/ui/week-calendar";
import {
  BRAND,
  CAFES,
  NOTIFICATIONS,
  OCTOBER_ORDERS,
  ORDERS,
  ORDER_CHANGE,
  ORDER_TIMELINE,
  REVENUE_NOW,
  ROAST_TOTAL,
  ROAST_WEEK,
  SUBSCRIBERS,
  ME,
  TEAM,
  change,
  fromK,
  num,
  tl,
  type Order,
  type OrderStatus,
} from "./_data";
import { cn } from "@/lib/utils";
import { Cell } from "./_ui";

const NOV = (d: number) => new Date(2026, 10, d);

/* --- Temel --------------------------------------------------------------- */

const GLYPHS = [
  { icon: Bean, label: "Çekirdek" },
  { icon: Flame, label: "Kavurucu" },
  { icon: Package, label: "Paket" },
  { icon: Truck, label: "Kargo" },
] as const;

const SUPPLIERS = [
  { name: "Yirgacheffe Kooperatifi", Glyph: Bean },
  { name: "Ege Süt", Glyph: Coffee },
  { name: "Rota Lojistik", Glyph: Truck },
  { name: "Ambalaj Atölyesi", Glyph: Package },
  { name: "Liman Ambalaj", Glyph: Flame },
  { name: "Kemeraltı Ekipman", Glyph: Store },
] as const;

const CREW = TEAM.map((t, i) => ({ id: `k${i}`, name: t.name, detail: t.role }));

function PickerDemo() {
  const [roasters, setRoasters] = useState<string[]>(["k1", "k3"]);
  const [owner, setOwner] = useState<string[]>(["k0"]);
  return (
    <dl className="mx-auto grid w-full max-w-72 gap-3">
      {(
        [
          ["Kavurucu Ekibi", true, roasters, setRoasters],
          ["Sorumlu", false, owner, setOwner],
        ] as const
      ).map(([label, multiple, value, set]) => (
        <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-overlay py-1.5 pr-1.5 pl-4 shadow-raised">
          <dt className="text-base font-medium text-strong">{label}</dt>
          <dd>
            <AssigneePicker label={label} multiple={multiple} people={CREW} value={value} onValueChange={set} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

const BEANS = ["Etiyopya Yirgacheffe", "Kolombiya Huila", "Brezilya Cerrado", "Kenya Nyeri"] as const;

function BasketDemo() {
  const [picked, setPicked] = useState<string[]>(["Kolombiya Huila", "Kenya Nyeri"]);
  return (
    <div className="relative grid w-full gap-1.5 rounded-xl bg-overlay p-2 pb-20 shadow-raised">
      {BEANS.map((b) => (
        <Checkbox
          key={b}
          label={b}
          checked={picked.includes(b)}
          onChange={(event) => setPicked((p) => (event.target.checked ? [...p, b] : p.filter((x) => x !== b)))}
        />
      ))}
      {/* grid-cols-1: örtük sütun `auto` olsaydı çubuk en geniş haline açılıp telefonda kuyudan taşardı; böyle kendi içinde kayar. */}
      <div className="absolute inset-x-2 bottom-3 grid grid-cols-1">
        <SelectionBar position="sticky" count={picked.length} noun="kahve" onClear={() => setPicked([])}>
          <SelectionAction onClick={() => setPicked([])}>Kavurucu Sırasına Al</SelectionAction>
          <SelectionAction tone="danger" onClick={() => setPicked([])}>
            Stoktan Düş
          </SelectionAction>
        </SelectionBar>
      </div>
    </div>
  );
}

function TourDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <p className="max-w-64 text-base text-body">Vitrinin üç hücresini sırayla gösteren kısa tur.</p>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Vitrin Turunu Başlat
      </Button>
      <ProductTour
        label="Vitrin Turu"
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: "#b-code-block", title: "Kod Bloğu", body: "Paket yöneticisi seçimi bütün bloklarda hatırlanır." },
          { target: "#b-hold-button", title: "Basılı Tut Onayı", body: "Kazara tıklama arşivlemez; bırakınca geri sarılır." },
          { target: "#b-product-tour", title: "Bu Tur da Bir Bileşen", body: "Escape kapatır, odak bu butona döner." },
        ]}
      />
    </div>
  );
}

function ScrubberDemo() {
  const [at, setAt] = useState(7 * 60 + 30);
  return <TimeScrubber label="Kavurucu Açılış Saati" value={at} onValueChange={setAt} min={5 * 60} max={12 * 60} hint="Sabah Vardiyası" />;
}

function HoldDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className="text-base text-body">
        Sepette <span className="font-semibold text-strong tabular-nums">{count}</span> eski sipariş taslağı
      </p>
      <HoldButton onConfirm={() => setCount((n) => Math.max(0, n - 1))} doneLabel="Taslak Silindi" disabled={count === 0}>
        Basılı Tutarak Sil
      </HoldButton>
    </div>
  );
}

export function IconCell() {
  return (
    <Cell file="icon" name="İkon" note="Tek boyut ölçeği, ince çizgi; varsayılan olarak ekran okuyucudan gizli." size="sm" span={2}>
      <ul className="grid grid-cols-4 gap-2">
        {GLYPHS.map((g, i) => (
          <li key={g.label} className="grid justify-items-center gap-2 rounded-xl bg-overlay px-1 py-3 shadow-raised">
            <Icon icon={g.icon} size={i % 2 ? "lg" : "md"} className="text-strong" />
            <span className="text-micro text-muted">{g.label}</span>
          </li>
        ))}
      </ul>
    </Cell>
  );
}

export function IconButtonCell() {
  return (
    <Cell file="icon-button" name="İkon Butonu" note="Adı tipte zorunlu; dört ton, dokunmatikte 44 piksel." size="sm" span={2}>
      <div className="flex justify-center gap-2">
        <IconButton icon={Bell} aria-label="Bildirimler" />
        <IconButton icon={Settings} aria-label="Ayarlar" variant="secondary" />
        <IconButton icon={Pencil} aria-label="Düzenle" variant="primary" />
        <IconButton icon={Trash2} aria-label="Sil" variant="danger" />
      </div>
    </Cell>
  );
}

export function ButtonGroupCell() {
  const [view, setView] = useState<"liste" | "izgara">("izgara");
  return (
    <Cell file="button-group" name="Buton Grubu" note="Kuyuda kaynaşmış satır; basılı buton beyaz karoya çıkar." size="sm" span={2}>
      <div className="grid justify-items-center gap-3">
        <ButtonGroup aria-label="Görünüm" variant="well">
          <IconButton icon={LayoutGrid} aria-label="Izgara" size="sm" aria-pressed={view === "izgara"} onClick={() => setView("izgara")} />
          <IconButton icon={List} aria-label="Liste" size="sm" aria-pressed={view === "liste"} onClick={() => setView("liste")} />
        </ButtonGroup>
        <ButtonGroup aria-label="Hafta Gezinmesi">
          <Button variant="secondary" size="sm">
            Geçen Hafta
          </Button>
          <Button variant="secondary" size="sm">
            Bu Hafta
          </Button>
          <Button variant="secondary" size="sm">
            Gelecek Hafta
          </Button>
        </ButtonGroup>
      </div>
    </Cell>
  );
}

export function CopyButtonCell() {
  return (
    <Cell file="copy-button" name="Kopyala" note="Sonuç canlı bölgede okunur; ikon yerinde döner." size="sm" span={2}>
      <div className="mx-auto flex max-w-64 items-center gap-3 rounded-xl bg-overlay py-2 pr-2 pl-4 shadow-raised">
        <span className="min-w-0 flex-1">
          <span className="block text-micro text-muted">İndirim Kodu</span>
          <span className="block font-mono text-base font-semibold text-strong">KIYI10</span>
        </span>
        <CopyButton value="KIYI10" label="İndirim Kodunu Kopyala" />
      </div>
    </Cell>
  );
}

export function KbdCell() {
  return (
    <Cell file="kbd" name="Klavye Tuşu (Kbd)" note="Beyaz küçük karo; kombinasyon tek bir adla okunur." size="sm" span={2}>
      <dl className="mx-auto grid max-w-60 gap-2 text-base">
        {(
          [
            ["Ara", <KbdCombo key="k" keys={["⌘", "K"]} label="Command K" />],
            ["Yeni Sipariş", <Kbd key="n">N</Kbd>],
            ["Kenar Çubuğu", <KbdCombo key="b" keys={["⌘", "B"]} label="Command B" />],
          ] as const
        ).map(([label, keys]) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <dt className="text-body">{label}</dt>
            <dd>{keys}</dd>
          </div>
        ))}
      </dl>
    </Cell>
  );
}

export function CloseButtonCell() {
  const [tip, setTip] = useState(true);
  return (
    <Cell file="close-button" name="Kapat Butonu" note="Görsel 28–32 piksel, dokunma alanı 44; halka dairede." size="sm" span={2}>
      {tip ? (
        <div className="relative mx-auto max-w-64 rounded-xl bg-overlay p-4 shadow-raised">
          <div className="absolute top-2.5 right-2.5">
            <CloseButton aria-label="İpucunu Kapat" onClick={() => setTip(false)} />
          </div>
          <p className="pr-8 text-base font-semibold text-strong">Demleme İpucu</p>
          <p className="mt-1 text-small text-muted">V60 için 15 g kahveye 250&nbsp;ml, 93&nbsp;°C&nbsp;su.</p>
        </div>
      ) : (
        <div className="grid justify-items-center">
          <Button variant="secondary" size="sm" onClick={() => setTip(true)}>
            <RotateCcw /> İpucunu Geri Getir
          </Button>
        </div>
      )}
    </Cell>
  );
}

export function BadgeCell() {
  return (
    <Cell file="badge" name="Rozet (Badge)" note="Durum tonu: açık zemin + koyu yazı; kategori tonu grafik pasteli." size="sm" span={2}>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge tone="success" dot>
          Teslim Edildi
        </Badge>
        <Badge tone="warning" dot>
          Yolda
        </Badge>
        <Badge tone="danger">Gecikti</Badge>
        <Badge tone="primary">Yeni</Badge>
        <Badge tone="chart-2" shape="rounded">
          Tek Köken
        </Badge>
        <Badge tone="chart-3" shape="rounded">
          Espresso
        </Badge>
      </div>
    </Cell>
  );
}

export function AvatarCell() {
  return (
    <Cell file="avatar" name="Avatar" note="Baş harf zemini addan türeyen pastel; grup üst üste biner." size="sm" span={2}>
      <div className="grid justify-items-center gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={TEAM[0].name} size="lg" />
          <Avatar name={TEAM[1].name} />
          <Avatar name={TEAM[2].name} size="sm" />
        </div>
        <AvatarGroup people={TEAM.map((t) => ({ name: t.name }))} max={4} label="Kıyı Kahve Ekibi" />
      </div>
    </Cell>
  );
}

export function DividerCell() {
  return (
    <Cell file="divider" name="Ayırıcı (Divider)" note="Yatay, dikey ve etiketli; etiket ekran okuyucuda kaybolmaz." size="sm" span={2}>
      <div className="mx-auto grid max-w-64 gap-3">
        <Button variant="secondary" size="sm">
          Mağazadan Teslim Al
        </Button>
        <Divider label="Ya da" />
        <div className="flex h-8 items-center justify-center gap-3 text-small text-muted">
          <span>Kargo</span>
          <Divider orientation="vertical" />
          <span>2-3 gün</span>
          <Divider orientation="vertical" />
          <span>Ücretsiz</span>
        </div>
      </div>
    </Cell>
  );
}

export function CodeBlockCell() {
  return (
    <Cell file="code-block" name="Kod Bloğu" note="Paket yöneticisi sekmeleri; seçim aynı anahtarlı bloklarda ve sonraki ziyarette hatırlanır." align="stretch" span={3}>
      <div className="grid w-full gap-3">
        <CodeBlock tabs={installTabs("@kiyi/siparis-sdk")} persist="galeri-pm" />
        <CodeBlock title="lib/siparis.ts" code={'import { siparis } from "@kiyi/siparis-sdk";\n\nawait siparis.olustur({ urun: "Etiyopya Yirgacheffe", adet: 2 });'} />
      </div>
    </Cell>
  );
}

export function MarqueeCell() {
  return (
    <Cell file="marquee" name="Kayan Şerit (Marquee)" note="Üzerine gelince ve butonla durur (WCAG 2.2.2); kopya ekran okuyucudan gizli." span={3} size="sm">
      <Marquee label="Kıyı Kahve'nin Tedarikçileri" duration={30}>
        {SUPPLIERS.map(({ name, Glyph }) => (
          <span key={name} className="inline-flex items-center gap-2 rounded-full bg-overlay px-3.5 py-2 text-base font-semibold text-strong shadow-raised">
            <Glyph aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
            {name}
          </span>
        ))}
      </Marquee>
    </Cell>
  );
}

export function AssigneePickerCell() {
  return (
    <Cell file="assignee-picker" name="Kişi Seçici" note="Avatar yığını tetikler; Türkçe arama, ok tuşları, tekli ya da çoklu seçim." span={2}>
      <PickerDemo />
    </Cell>
  );
}

export function HoldButtonCell() {
  return (
    <Cell file="hold-button" name="Basılı Tut Onayı" note="Kazara tıklama arşivlemez; bırakınca geri sarılır, klavyede Boşluk basılı." span={2} size="sm">
      <HoldDemo />
    </Cell>
  );
}

export function ReactionsCell() {
  return (
    <Cell file="reactions" name="Emoji Tepkileri" note="İkonla, emojisiz; hap aç-kapa butonu, adı sayıyı ve senin tepkini söyler." span={2} size="sm">
      <div className="mx-auto grid max-w-72 gap-2.5">
        <p className="rounded-xl bg-overlay px-4 py-3 text-base text-strong shadow-raised">Kasım harmanı kavruldu, yarın rafta.</p>
        <Reactions label="Ekip tepkileri" defaultValue={[{ kind: "tebrik", count: 4, mine: true }, { kind: "ates", count: 2 }]} />
      </div>
    </Cell>
  );
}

export function TimeScrubberCell() {
  return (
    <Cell file="time-scrubber" name="Saat Cetveli" note="İbre sabit, cetvel akar; ok tuşu 15 dk, PageUp bir saat." span={3}>
      <ScrubberDemo />
    </Cell>
  );
}

export function SignaturePadCell() {
  return (
    <Cell file="signature-pad" name="İmza Alanı" note="Çizerek ya da yazarak; değer SVG, tema değişince yeniden çizilir." align="stretch" span={2}>
      <SignaturePad label="Teslim Alan" height={120} />
    </Cell>
  );
}

export function SplitButtonCell() {
  return (
    <Cell file="split-button" name="Bölünmüş Buton (Split)" note="Ana eylem hemen çalışır, ok aynı işin diğer biçimlerini açar." span={2} size="sm">
      <div className="grid justify-items-center gap-3">
        <SplitButton onClick={() => undefined} items={[{ label: "Excel (.xlsx)", onSelect: () => undefined }, { label: "PDF Özeti", onSelect: () => undefined }]}>
          CSV Olarak İndir
        </SplitButton>
        <SplitButton variant="secondary" onClick={() => undefined} items={[{ label: "Taslak Olarak Kaydet", onSelect: () => undefined }, { label: "Zamanla", onSelect: () => undefined }]}>
          Ürünü Yayınla
        </SplitButton>
      </div>
    </Cell>
  );
}

export function SelectionBarCell() {
  return (
    <Cell file="selection-bar" name="Toplu İşlem Çubuğu" note="Satır seçilince alttan yükselen beyaz ada; ← → gezinir, Escape bırakır." align="stretch" span={4} className="isolate">
      <BasketDemo />
    </Cell>
  );
}

export function TocNavCell() {
  return (
    <Cell file="toc-nav" name="İçindekiler (TOC)" note="Okunan bölüm vurgulu, altta okuma ilerlemesi; bu sayfanın bölümlerine gider." span={3} size="sm">
      <TocNav
        label="Vitrin İçindekiler"
        sections={[
          { id: "bilesenler-baslik", label: "Bileşenler" },
          { id: "grafikler-baslik", label: "Grafikler" },
          { id: "bloklar-baslik", label: "Bloklar" },
          { id: "tema-baslik", label: "Tema" },
          { id: "kapsam-baslik", label: "Kapsam" },
        ]}
        className="static"
      />
    </Cell>
  );
}

export function ProductTourCell() {
  return (
    <Cell file="product-tour" name="Ürün Turu" note="Hedef karartmanın dışında kalır; kart diyalog, ← → adım, Escape kapatır." span={3} size="sm">
      <TourDemo />
    </Cell>
  );
}

/* --- Seçim --------------------------------------------------------------- */

const ORIGINS = ["Brezilya", "Burundi", "El Salvador", "Endonezya", "Etiyopya", "Guatemala", "Hindistan", "Kenya", "Kolombiya", "Kosta Rika", "Peru", "Ruanda", "Yemen"].map((c) => ({
  value: c.toLocaleLowerCase("tr-TR"),
  label: c,
}));

type Format = "kalin" | "italik" | "alti";

export function SwitchCell() {
  return (
    <Cell file="switch" name="Aç-Kapa" note="Anında etki eder; tutamak yayla kayar." align="stretch" span={2}>
      <div className="grid divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        <Switch label="Yeni Sipariş Bildirimi" hint="Toptan siparişte telefon titrer." defaultChecked />
        <Switch label="Sessiz Saatler" hint="22.00 – 08.00" />
        <Switch label="Otomatik Fatura" disabled />
      </div>
    </Cell>
  );
}

export function CheckboxCell() {
  const partial = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (partial.current) partial.current.indeterminate = true;
  }, []);
  return (
    <Cell file="checkbox" name="Onay Kutusu (Checkbox)" note="Tik çizilerek gelir; belirsiz durum çizgiyle." align="stretch" span={2}>
      <div className="grid">
        <Checkbox label="Haftalık Kavurucu Raporu" hint="Pazartesi sabahı e-postayla." defaultChecked />
        <Checkbox label="Stok Uyarıları" />
        <Checkbox ref={partial} label="Bütün Kafeler" hint="8 kafeden 5'i seçili." />
      </div>
    </Cell>
  );
}

export function RadioGroupCell() {
  return (
    <Cell file="radio-group" name="Tekli Seçim (Radio)" note="2-6 görünür seçenek; tarayıcı ok tuşlarıyla gezilir." align="stretch" span={2}>
      <RadioGroup
        name="ogutme"
        legend="Öğütme"
        defaultValue="filtre"
        options={[
          { value: "cekirdek", label: "Çekirdek", hint: "En uzun tazelik" },
          { value: "filtre", label: "Filtre", hint: "V60, Chemex" },
          { value: "espresso", label: "Espresso" },
        ]}
      />
    </Cell>
  );
}

export function SelectCell() {
  return (
    <Cell file="select" name="Açılır Liste (Select)" note="5-15 seçenek, dar yer; seçili öğede sağda tik." span={3}>
      <div className="mx-auto max-w-sm">
        <Select label="Teslim Edilecek Kafe" defaultValue="alsancak" items={CAFES.map((c) => ({ value: c.value, label: c.label }))} />
      </div>
    </Cell>
  );
}

export function ComboboxCell() {
  return (
    <Cell file="combobox" name="Aramalı Liste (Combobox)" note="Türkçe filtre: “etiyop” yazınca Etiyopya bulunur." span={3}>
      <div className="mx-auto max-w-sm">
        <Combobox label="Menşe Ülke" items={ORIGINS} placeholder="Ülke yazın" />
      </div>
    </Cell>
  );
}

export function SegmentedControlCell() {
  const [roast, setRoast] = useState<"acik" | "orta" | "koyu">("orta");
  return (
    <Cell file="segmented-control" name="Bölmeli Seçici (Segmented)" note="2-5 seçenekten biri; gri kuyu üstünde beyaz karo kayar." span={3}>
      <div className="grid justify-items-center gap-4">
        <SegmentedControl
          aria-label="Kavrulma Derecesi"
          value={roast}
          onValueChange={setRoast}
          options={[
            { value: "acik", label: "Açık" },
            { value: "orta", label: "Orta" },
            { value: "koyu", label: "Koyu" },
          ]}
        />
        <p className="text-small text-muted" aria-live="polite">
          {roast === "acik" ? "Meyvemsi, yüksek asidite" : roast === "orta" ? "Dengeli, karamel tatlılığı" : "Yoğun gövde, bitter çikolata"}
        </p>
      </div>
    </Cell>
  );
}

export function ChipCell() {
  const [filters, setFilters] = useState<Record<string, boolean>>({ Yolda: true, Gecikti: true, "Teslim Edildi": false });
  const [notes, setNotes] = useState(["Çikolata", "Fındık", "Karamel"]);
  return (
    <Cell file="chip" name="Filtre Çipi (Chip)" note="Filtre çipi basılı durum taşır; kaldırılabilir çipte yalnız × buton." span={3}>
      <div className="grid gap-4">
        <ChipGroup aria-label="Sipariş Durumu">
          {Object.entries(filters).map(([name, on], i) => (
            <FilterChip key={name} selected={on} count={[5, 1, 32][i]} onClick={() => setFilters((f) => ({ ...f, [name]: !f[name] }))}>
              {name}
            </FilterChip>
          ))}
        </ChipGroup>
        <ChipGroup aria-label="Tat Notaları">
          {notes.map((n) => (
            <RemovableChip key={n} label={n} onRemove={() => setNotes((list) => list.filter((x) => x !== n))}>
              {n}
            </RemovableChip>
          ))}
          {notes.length === 0 ? (
            <Button variant="secondary" size="sm" onClick={() => setNotes(["Çikolata", "Fındık", "Karamel"])}>
              Notaları Geri Getir
            </Button>
          ) : null}
        </ChipGroup>
      </div>
    </Cell>
  );
}

export function SearchFieldCell() {
  const [query, setQuery] = useState("");
  const found = ORDERS.filter((o) => matchesTr(`${o.id} ${o.customer}`, query, { fold: true }));
  return (
    <Cell file="search-field" name="Arama Alanı" note="Gecikmeli arama, “/” kısayolu; “alsancak” yazınca Alsancak bulunur." align="stretch" span={3}>
      <div className="mx-auto grid w-full max-w-sm gap-3">
        <SearchField label="Sipariş Ara" placeholder="Müşteri ya da sipariş no" shortcut="/" debounce={150} onSearch={setQuery} resultCount={found.length} />
        <ul className="grid gap-1.5" aria-label="Arama Sonuçları">
          {found.slice(0, 3).map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl bg-overlay px-4 py-2.5 shadow-raised">
              <span className="min-w-0 truncate text-base text-strong">
                <HighlightMatch text={o.customer} query={query} fold />
              </span>
              <span className="shrink-0 font-mono text-small text-muted">
                <HighlightMatch text={o.id} query={query} fold />
              </span>
            </li>
          ))}
          {found.length === 0 ? <li className="rounded-xl bg-overlay px-4 py-2.5 text-small text-muted shadow-raised">Bu aramaya uyan sipariş yok.</li> : null}
        </ul>
      </div>
    </Cell>
  );
}

export function ToggleGroupCell() {
  const [format, setFormat] = useState<Format[]>(["kalin"]);
  return (
    <Cell file="toggle-group" name="Aç-Kapa Grubu (Toggle)" note="Her buton basılı ya da değil; hiçbiri de geçerli. İkonun adı ipucunda." span={3}>
      <div className="mx-auto grid max-w-sm gap-4">
        <ToggleGroup<Format>
          aria-label="Metin Biçimi"
          multiple
          value={format}
          onValueChange={setFormat}
          className="justify-self-start"
          items={[
            { value: "kalin", label: "Kalın", icon: Bold, iconOnly: true, shortcut: ["⌘", "B"] },
            { value: "italik", label: "İtalik", icon: Italic, iconOnly: true, shortcut: ["⌘", "I"] },
            { value: "alti", label: "Altı Çizili", icon: Underline, iconOnly: true, shortcut: ["⌘", "U"] },
          ]}
        />
        <p
          className={cn(
            "rounded-xl bg-overlay px-4 py-3 text-base text-body shadow-raised",
            format.includes("kalin") && "font-semibold text-strong",
            format.includes("italik") && "italic",
            format.includes("alti") && "underline underline-offset-4",
          )}
        >
          Etiket notu: şeftali ve yasemin, açık kavrulma.
        </p>
      </div>
    </Cell>
  );
}

/* --- Form ---------------------------------------------------------------- */

const LABEL_COLORS = [
  { value: "#7c4a2d", label: "Kavrulmuş" },
  { value: "#c8a165", label: "Krema" },
  { value: "#3f6b4f", label: "Zeytin" },
  { value: "#d9663a", label: "Kiremit" },
  { value: "#2f4858", label: "Gece" },
];

export function DateCalendarCell() {
  const [range, setRange] = useState<DateRange | null>({ start: NOV(9), end: NOV(13) });
  return (
    <Cell file="date-calendar" name="Takvim" note="Pazartesi başlayan ay; aralık uçları dolgulu, Pazar günleri kapalı." span={4}>
      <div className="flex flex-wrap items-start justify-center gap-4">
        <div className="w-full max-w-[21rem] rounded-xl bg-overlay p-3 shadow-raised">
          <DateCalendar
            mode="range"
            label="Tadım Atölyesi"
            value={range}
            onValueChange={setRange}
            defaultMonth={NOV(1)}
            isDateDisabled={(d) => d.getDay() === 0}
          />
        </div>
        <div className="flex w-full max-w-[16rem] flex-col gap-2 self-center rounded-xl bg-overlay p-4 shadow-raised">
          <p className="text-small font-medium text-muted">Seçilen Aralık</p>
          <p className="text-title font-semibold text-strong tabular-nums">
            {range?.start && range.end
              ? `${range.start.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} – ${range.end.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}`
              : "Bir aralık seçin"}
          </p>
          <p className="text-small text-body">Her gün 10.00'da iki saatlik tadım; en fazla sekiz kişi.</p>
        </div>
      </div>
    </Cell>
  );
}

export function DatePickerCell() {
  return (
    <Cell file="date-picker" name="Tarih Seçici" note="Alan + açılır takvim; açılınca odak seçili güne gider." span={2}>
      <div className="grid gap-6">
        <DatePicker label="Teslim Tarihi" defaultValue={NOV(6)} defaultMonth={NOV(1)} name="teslim" />
        <DatePicker mode="range" label="Rapor Dönemi" placeholder="Başlangıç – Bitiş" defaultMonth={NOV(1)} />
      </div>
    </Cell>
  );
}

export function SliderCell() {
  return (
    <Cell file="slider" name="Kaydırıcı (Slider)" note="Aralıkta yaklaşık değer; tek tutamak ya da iki uçlu aralık." span={3}>
      <div className="mx-auto grid max-w-sm gap-8">
        <Slider label="Öğütme İnceliği" defaultValue={0.42} format={{ style: "percent" }} min={0} max={1} step={0.01} />
        <Slider
          label="Paket Fiyatı"
          defaultValue={[350, 900]}
          min={0}
          max={1500}
          step={50}
          minStepsBetweenValues={2}
          marks={[0, 500, 1000, 1500]}
          showMarkLabels
          format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }}
          thumbLabels={["En Düşük Fiyat", "En Yüksek Fiyat"]}
        />
      </div>
    </Cell>
  );
}

export function NumberFieldCell() {
  return (
    <Cell file="number-field" name="Sayı Kutusu" note="Kesin küçük sayı; Shift ile on katı, sınırda buton kapanır." span={3}>
      <div className="mx-auto grid max-w-xs gap-6">
        <NumberField label="Paket Adedi" defaultValue={12} min={1} max={60} hint="Toptanda en az 12 paket." />
        <NumberField label="Kilo Fiyatı" defaultValue={680} min={0} step={20} format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }} />
      </div>
    </Cell>
  );
}

export function InputOtpCell() {
  return (
    <Cell file="input-otp" name="Doğrulama Kodu (OTP)" note="Yapıştırınca hanelere dağılır, yazdıkça ilerler." span={2}>
      <InputOTP label="Doğrulama Kodu" defaultValue="5810" hint="0532 *** ** 18 numarasına gönderdik." />
    </Cell>
  );
}

export function TextareaCell() {
  const [note, setNote] = useState("Arka kapıdan teslim; sabah 08.00'den önce gelirseniz zili çalın, kavurucunun başındayız.");
  return (
    <Cell file="textarea" name="Metin Alanı (Textarea)" note="İçeriğe göre büyür; sınıra yaklaşınca sayaç uyarır." span={2}>
      <Textarea label="Teslimat Notu" maxLength={120} minRows={3} value={note} onChange={(e) => setNote(e.target.value)} hint="Kurye yalnızca bunu görür." />
    </Cell>
  );
}

export function TagInputCell() {
  return (
    <Cell file="tag-input" name="Etiket Girişi" note="Enter ya da virgülle ekle, Backspace ile geri al." span={2}>
      <TagInput
        label="Tat Notaları"
        defaultValue={["Bergamot", "Yasemin", "Şeftali"]}
        suggestions={["Bergamot", "Yasemin", "Şeftali", "Çikolata", "Fındık", "Karamel", "Kırmızı Meyve", "Narenciye"]}
        maxTags={6}
        hint="En fazla 6 nota."
      />
    </Cell>
  );
}

export function ColorPickerCell() {
  return (
    <Cell file="color-picker" name="Renk Seçici" note="Kullanıcının kendi rengi: alan, ton şeridi, hex ve hazır renkler." span={2}>
      <div className="mx-auto max-w-xs rounded-xl bg-overlay p-4 shadow-raised">
        <ColorPicker label="Paket Etiketi Rengi" defaultValue="#7c4a2d" presets={LABEL_COLORS} />
      </div>
    </Cell>
  );
}

export function TimeFieldCell() {
  return (
    <Cell file="time-field" name="Saat Seçici" note="SS:DD segmentleri; oklarla artır, rakamla yaz." span={2}>
      <div className="mx-auto grid max-w-xs gap-6">
        <TimeField label="Teslim Saati" defaultValue="08:30" minuteStep={15} />
        <TimeField label="Kavurucu Açılış Saati" defaultValue="06:45" hint="24 saat düzeninde." />
      </div>
    </Cell>
  );
}

export function FileDropzoneCell() {
  return (
    <Cell file="file-dropzone" name="Dosya Yükleme Alanı" note="Klavyeyle açılır; reddedilen dosya nedeniyle okunur." span={2}>
      <FileDropzone label="Yeşil Çekirdek Faturası" />
    </Cell>
  );
}

export function InputCell() {
  return (
    <Cell file="input" name="Metin Kutusu (Input)" note="Alanın içinde ikon, önek, sonek ve temizle; anlamı etiket taşır." span={3}>
      <div className="mx-auto grid max-w-sm gap-5">
        <Input label="Ürün Adı" defaultValue="Etiyopya Guji" clearable hint="Kasım kahvesi, mağazada bu adla görünür." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Paket Fiyatı (₺)" prefix="₺" inputMode="decimal" defaultValue="360" />
          <Input label="Net Ağırlık" suffix="g" inputMode="numeric" defaultValue="250" />
        </div>
      </div>
    </Cell>
  );
}

export function RatingCell() {
  return (
    <Cell file="rating" name="Yıldız Puanı" note="Gösterim tek bir adla okunur; giriş yerel radyo, oklarla gezilir." span={3}>
      <div className="mx-auto grid w-full max-w-sm grid-cols-1 gap-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl bg-overlay px-4 py-3 shadow-raised">
          <span>
            <span className="block text-base font-semibold text-strong">Etiyopya Yirgacheffe</span>
            <span className="block text-small text-muted">Web mağaza yorumları</span>
          </span>
          <Rating value={4.7} count={128} showValue size="sm" className="shrink-0" />
        </div>
        <RatingInput label="Bu Kahveyi Puanla" name="puan" defaultValue={4} labels={["Hiç Beğenmedim", "Beğenmedim", "Fena Değil", "Beğendim", "Bayıldım"]} />
      </div>
    </Cell>
  );
}

export function TickRulerCell() {
  return (
    <Cell file="tick-ruler" name="Cetvel Seçici" note="Sürükle, kaydır ya da oklarla; bırakınca en yakın çentiğe yayla oturur." span={3}>
      <div className="mx-auto w-full max-w-md rounded-2xl bg-overlay p-5 shadow-raised">
        <TickRuler label="Bitiş Sıcaklığı" min={190} max={235} step={1} majorEvery={5} defaultValue={212} unit="°C" spacing={10} />
      </div>
    </Cell>
  );
}

/* --- Katmanlar ----------------------------------------------------------- */

/** Katman hücrelerinde tetikleyicinin bağlamı: buton boşlukta değil, ait olduğu nesnenin karosunda. */
function ContextTile({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-wrap items-center justify-between gap-3 rounded-xl bg-overlay py-3 pr-3 pl-4 shadow-raised">
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold text-strong">{title}</span>
        <span className="block truncate text-small text-muted">{meta}</span>
      </span>
      {children}
    </div>
  );
}

const ROAST_BATCHES = [12.5, 12, 15, 12.5, 9] as const;

function RoastCounter() {
  const [count, setCount] = useState(3);
  const total = ROAST_BATCHES.slice(0, count).reduce((a, b) => a + b, 0);
  return (
    <div className="grid justify-items-center gap-3">
      <span className="text-base font-medium text-strong">Bugün Kavrulan</span>
      <p aria-live="polite" className="flex items-baseline gap-1.5 text-strong">
        <DigitRoll value={total} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} className="text-display font-medium tracking-tight" />
        <span className="text-base text-muted">kg · {count} lot</span>
      </p>
      <Button variant="secondary" size="sm" disabled={count === ROAST_BATCHES.length} onClick={() => setCount((c) => c + 1)}>
        Lot Ekle
      </Button>
    </div>
  );
}

export function DropdownMenuCell() {
  return (
    <Cell file="dropdown-menu" name="Açılır Menü" note="Oklar, Home/End, harfle atlama; yıkıcı öğe ayrı grupta." span={2} size="sm">
      <ContextTile title="KK-3192 · Alsancak Demleme" meta="24 kg Kıyı Harmanı · ₺15.840">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>Eylemler</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>KK-3192</DropdownMenuLabel>
              <DropdownMenuItem icon={<Pencil />} shortcut="E">
                Düzenle
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Printer />} shortcut="P">
                İrsaliye Yazdır
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Share2 />}>Kafeyle Paylaş</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<Trash2 />} tone="danger">
              Siparişi İptal Et
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ContextTile>
    </Cell>
  );
}

export function ContextMenuCell() {
  return (
    <Cell file="context-menu" name="Sağ Tık Menüsü" note="Sağ tık ya da uzun basma; kısayollar ve ayrı yıkıcı grup." span={2} size="sm">
      <ContextMenu>
        <ContextMenuTrigger className="mx-auto block w-full max-w-72 rounded-xl bg-overlay p-3 shadow-raised outline-none select-none focus-visible:outline-2 focus-visible:outline-line-focus">
          <div className="grid h-20 place-items-center rounded-xl bg-chart-1/25">
            <FileText aria-hidden className="size-7 text-strong" strokeWidth={1.5} />
          </div>
          <p className="mt-3 truncate text-base font-semibold text-strong">Kıyı Harmanı etiketi.pdf</p>
          <p className="text-small text-muted">Sağ tıklayın ya da basılı tutun</p>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem icon={<Eye />} shortcut={["⌘", "O"]}>
            Aç
          </ContextMenuItem>
          <ContextMenuItem icon={<Copy />} shortcut={["⌘", "D"]}>
            Kopyasını Oluştur
          </ContextMenuItem>
          <ContextMenuItem icon={<Printer />}>Matbaaya Gönder</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger" icon={<Trash2 />}>
            Çöp Kutusuna Taşı
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </Cell>
  );
}

export function HoverCardCell() {
  return (
    <Cell file="hover-card" name="Önizleme Kartı (Hover Card)" note="Bağlantının ardındaki kişi, gitmeden; üzerine gel ya da odaklan." span={2} size="sm">
      <p className="mx-auto max-w-64 text-base text-body">
        Alsancak Demleme siparişini{" "}
        <HoverCard href="#b-avatar" trigger={TEAM[2].name} side="bottom" align="start">
          <ProfilePreview
            name={TEAM[2].name}
            role={TEAM[2].role}
            handle={`selin@${BRAND.domain}`}
            bio="Sekiz kafenin haftalık siparişini ve tadım günlerini o planlar."
            stats={[
              { label: "Kafe", value: CAFES.length },
              { label: "Açık Sipariş", value: ORDERS.filter((o) => o.channel === "Toptan" && o.status !== "Teslim Edildi").length },
            ]}
            meta={`${BRAND.city} · Katılım Mart 2024`}
          />
        </HoverCard>{" "}
        bu sabah onayladı.
      </p>
    </Cell>
  );
}

export function DialogCell() {
  const [dialog, setDialog] = useState(false);
  return (
    <Cell file="dialog" name="Modal Pencere (Dialog)" note="Yerel dialog: odak tuzağı, Escape ve odak dönüşü tarayıcıdan." span={2} size="sm">
      <ContextTile title="KK-3192" meta="Hazırlanıyor · Bugün Kargoda">
        <Button variant="danger" size="sm" onClick={() => setDialog(true)}>
          Siparişi İptal Et
        </Button>
      </ContextTile>
      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        size="sm"
        title="Siparişi İptal Et"
        description="KK-3192 iptal edilir ve Alsancak Demleme'e bildirim gider. Bu işlem geri alınamaz."
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setDialog(false)}>
              Vazgeç
            </Button>
            <Button variant="danger" onClick={() => setDialog(false)}>
              Siparişi İptal Et
            </Button>
          </>
        }
      />
    </Cell>
  );
}

export function SheetCell() {
  const [sheet, setSheet] = useState(false);
  return (
    <Cell file="sheet" name="Yan Panel (Sheet)" note="Telefonda alttan çekmece, masaüstünde sağdan panel." span={2} size="sm">
      <ContextTile title="Siparişler" meta="14 Açık · 3 Kanal">
        <Button variant="secondary" size="sm" onClick={() => setSheet(true)}>
          Filtreler
        </Button>
      </ContextTile>
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="Filtreler"
        description="Sipariş listesini daralt."
        footer={<Button onClick={() => setSheet(false)}>Filtreleri Uygula</Button>}
      >
        <RadioGroup
          name="kanal-filtre"
          legend="Kanal"
          defaultValue="hepsi"
          options={[
            { value: "hepsi", label: "Hepsi" },
            { value: "web", label: "Web Mağaza" },
            { value: "toptan", label: "Kafelere Toptan" },
            { value: "abone", label: "Abonelik" },
          ]}
        />
      </Sheet>
    </Cell>
  );
}

export function PopoverCell() {
  return (
    <Cell file="popover" name="Açılır Kart (Popover)" note="Sayfayı kilitlemez; dış tıklama ve Escape kapatır." span={2} size="sm">
      <ContextTile title="Toptan Fiyat Listesi" meta="Kasım 2026 · 8 Kafe">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>Paylaş</PopoverTrigger>
          <PopoverContent title="Toptan Fiyat Listesi" description="Bağlantıya sahip olan her kafe listeyi görür.">
            <div className="flex items-center gap-2 rounded-md bg-surface px-3 py-2 text-small text-body">
              <span className="min-w-0 flex-1 truncate">kiyikahve.com.tr/toptan</span>
              <CopyButton value="https://kiyikahve.com.tr/toptan" />
            </div>
          </PopoverContent>
        </Popover>
      </ContextTile>
    </Cell>
  );
}

export function TooltipCell() {
  return (
    <Cell file="tooltip" name="İpucu (Tooltip)" note="Görsel etiket üzerine gelince; açıklama InfoTip'le tıklanınca." span={2} size="sm">
      <div className="flex items-center justify-center gap-4">
        <Tooltip label="Kavurucu Ayarları">
          <IconButton icon={Flame} aria-label="Kavurucu Ayarları" variant="secondary" showTitle={false} />
        </Tooltip>
        <span className="inline-flex items-center gap-2 text-base text-body">
          Kavrulma Firesi
          <InfoTip label="Kavrulma Firesi Nedir">Kavrulurken çekirdeğin yitirdiği su; orta kavrulmada yüzde 14 civarı.</InfoTip>
        </span>
      </div>
    </Cell>
  );
}

export function CommandPaletteCell() {
  return (
    <Cell file="command-palette" name="Komut Paleti (⌘K)" note="⌘K ile her yerden; Türkçe arama, ok tuşları, Enter." span={2} size="sm">
      <button
        type="button"
        onClick={openCommandPalette}
        className="mx-auto flex min-h-11 w-full max-w-72 items-center gap-2.5 rounded-xl border border-line bg-overlay px-3 text-base text-muted shadow-raised transition-colors hover:border-line-strong"
      >
        <Coffee aria-hidden className="size-4" strokeWidth={1.75} />
        <span className="flex-1 text-start">Bölüm ya da Palet Ara</span>
        <KbdCombo keys={["⌘", "K"]} label="Command K" className="hidden pointer-fine:inline-flex" />
      </button>
    </Cell>
  );
}

export function NotificationCenterCell() {
  const [items, setItems] = useState<NotificationItem[]>(() => NOTIFICATIONS.map((n) => ({ ...n })));
  return (
    <Cell file="notification-center" name="Bildirim Merkezi" note="Zil okunmamış sayısını söyler; güne göre gruplar." span={2} size="sm">
      <div className="mx-auto flex max-w-xs items-center justify-between rounded-xl bg-overlay py-1.5 pr-2 pl-4 shadow-raised">
        <span className="text-base font-semibold text-strong">Atölye</span>
        <NotificationCenter items={items} onMarkRead={(ids) => setItems((list) => list.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)))} />
      </div>
    </Cell>
  );
}

/* --- Veri ---------------------------------------------------------------- */

const STATUS_TONE: Record<OrderStatus, "success" | "warning" | "danger" | "neutral"> = {
  "Teslim Edildi": "success",
  Yolda: "warning",
  Gecikti: "danger",
  Hazırlanıyor: "neutral",
};

const COLUMNS: Column<Order>[] = [
  { key: "id", header: "Sipariş", render: (r) => <span className="font-mono text-small text-strong">{r.id}</span> },
  { key: "customer", header: "Müşteri", sortable: true, sortValue: (r) => r.customer },
  {
    key: "status",
    header: "Durum",
    render: (r) => (
      <Badge tone={STATUS_TONE[r.status]} dot>
        {r.status}
      </Badge>
    ),
  },
  { key: "total", header: "Tutar", numeric: true, sortable: true, sortValue: (r) => r.total, render: (r) => tl.format(r.total), bar: { value: (r) => r.total } },
];

const SPARK = [
  { name: "Kıyı Harmanı", values: [31, 34, 33, 38, 41, 40, 44, 47, 46, 52, 55, 58] },
  { name: "Etiyopya Yirgacheffe", values: [22, 25, 24, 28, 27, 31, 30, 34, 36, 35, 39, 42] },
  { name: "Brezilya Cerrado", values: [40, 38, 39, 36, 37, 35, 36, 34, 33, 34, 32, 31] },
] as const;

/** Atölyenin bu haftası: kavurucu, teslimat ve tadım. Urla teslimatı gecikme uyarısındaki yeni tahmin. */
const WEEK: readonly CalendarEvent[] = [
  { id: "w1", title: "Haftalık Plan", start: "2026-11-02T09:00", end: "2026-11-02T09:30", location: "Atölye", series: 4 },
  { id: "w2", title: "Kavurucu · Lot 45", start: "2026-11-02T10:00", end: "2026-11-02T12:00", location: "Atölye", series: 3 },
  { id: "w3", title: "Alsancak Kargosu", start: "2026-11-02T15:00", end: "2026-11-02T15:30", location: "Yurtiçi Şubesi", series: 2 },
  { id: "w4", title: "Urla Teslimatı", start: "2026-11-03T10:30", end: "2026-11-03T11:30", location: "Urla", series: 2 },
  { id: "w5", title: "Kavurucu · Lot 46", start: "2026-11-03T13:00", end: "2026-11-03T15:00", location: "Atölye", series: 3 },
  { id: "w6", title: "Tadım", start: "2026-11-04T10:00", end: "2026-11-04T11:00", location: "Tadım Masası", series: 5 },
  { id: "w7", title: "Matbaa", start: "2026-11-04T13:00", end: "2026-11-04T14:00", location: "Görüntülü", series: 4 },
  { id: "w8", title: "Kavurucu · Lot 47", start: "2026-11-05T09:30", end: "2026-11-05T12:30", location: "Atölye", series: 3 },
  { id: "w9", title: "Bornova Teslimatı", start: "2026-11-05T14:00", end: "2026-11-05T14:45", location: "Bornova", series: 2 },
  { id: "w10", title: "Ekim Kapanışı", start: "2026-11-06T11:00", end: "2026-11-06T12:00", location: "Atölye", series: 4 },
  { id: "w11", title: "Açık Atölye Günü", start: "2026-11-07T11:00", end: "2026-11-07T14:00", location: "Atölye", series: 5 },
];

const BOARD: readonly KanbanColumn[] = [
  {
    id: "yapilacak",
    title: "Yapılacak",
    cards: [
      { id: "k1", title: "Guji etiketini matbaaya gönder", tags: [{ label: "Ambalaj", tone: "chart-4" }], assignee: { name: TEAM[0].name }, due: "2026-11-04" },
      { id: "k2", title: "Kenya Nyeri yeşil çekirdek siparişi", tags: [{ label: "Tedarik", tone: "chart-2" }], assignee: { name: TEAM[3].name }, due: "2026-11-06" },
      { id: "k3", title: "Kasım abonelik kutularını hazırla", tags: [{ label: "Abonelik", tone: "chart-1" }], assignee: { name: TEAM[4].name }, due: "2026-11-09" },
    ],
  },
  {
    id: "suruyor",
    title: "Sürüyor",
    limit: 3,
    cards: [
      { id: "k4", title: "Alsancak Demleme · 24 kg Kıyı Harmanı", tags: [{ label: "Toptan", tone: "chart-3" }], assignee: { name: TEAM[1].name }, due: "2026-11-02" },
      { id: "k5", title: "Urla Bağ Evi gecikmesi için kafeyi ara", tags: [{ label: "Toptan", tone: "chart-3" }, { label: "Kargo", tone: "neutral" }], assignee: { name: TEAM[2].name }, due: "2026-11-01" },
    ],
  },
  {
    id: "kontrol",
    title: "Kontrolde",
    cards: [{ id: "k6", title: "Ekim faturalarının eşleşmesi", tags: [{ label: "Muhasebe", tone: "chart-5" }], assignee: { name: TEAM[5].name }, due: "2026-11-03" }],
  },
  {
    id: "bitti",
    title: "Bitti",
    done: true,
    cards: [
      { id: "k7", title: "Lot 44 · Brezilya Cerrado", tags: [{ label: "Kavurucu", tone: "chart-6" }], assignee: { name: TEAM[1].name }, due: "2026-10-31" },
      { id: "k8", title: "Kargo anlaşmasını yenile", tags: [{ label: "Kargo", tone: "neutral" }], assignee: { name: TEAM[3].name }, due: "2026-11-01" },
    ],
  },
];

const TODAY_TASKS: readonly Task[] = [
  { id: "t1", title: "Urla Bağ Evi'ne yeni teslim saatini yaz", done: false, priority: "high", due: "2026-11-02" },
  {
    id: "t2",
    title: "Kasım kahvesi etiketini onayla",
    done: false,
    priority: "medium",
    due: "2026-11-04",
    subtasks: [
      { id: "t2a", title: "Tat notalarını son kez oku", done: true },
      { id: "t2b", title: "Barkodu kontrol et", done: false },
      { id: "t2c", title: "Matbaaya PDF gönder", done: false },
    ],
  },
  { id: "t3", title: "Ekim kapanışını Barış'la imzala", done: false, priority: "medium", due: "2026-11-06" },
  { id: "t4", title: "Açık atölye günü duyurusu", done: false, priority: "low", due: "2026-11-05" },
];

const MENU = ["Filtre Kahve", "Latte", "Flat White", "Soğuk Demleme"] as const;

function PriceList({ prices, tone }: { prices: readonly number[]; tone: "muted" | "strong" }) {
  return (
    <ul className={cn("grid gap-1.5 p-4 pt-12", tone === "muted" ? "bg-surface-sunken" : "bg-overlay")}>
      {MENU.map((item, index) => (
        <li key={item} className="flex items-center justify-between gap-4 rounded-lg px-3 py-4">
          <span className="text-base font-medium text-strong">{item}</span>
          <span className={cn("text-base font-semibold tabular-nums", tone === "muted" ? "text-muted" : "text-strong")}>₺{prices[index]}</span>
        </li>
      ))}
    </ul>
  );
}

export function DataTableCell() {
  return (
    <Cell file="data-table" name="Veri Tablosu" note="Sıralanır; tutarın arkasında karşılaştırma çubuğu, dar ekranda kayar." align="stretch" span={4}>
      <DataTable caption="Son Siparişler" columns={COLUMNS} rows={ORDERS} rowKey={(r) => r.id} sort={{ key: "total", dir: "desc" }} sortHref={(k, d) => `?sort=${k}&dir=${d}`} minWidth="32rem" on="surface" density="compact" />
    </Cell>
  );
}

export function StatCell() {
  const lastMonth = REVENUE_NOW[REVENUE_NOW.length - 1];
  const prevMonth = REVENUE_NOW[REVENUE_NOW.length - 2];
  return (
    <Cell file="stat" name="İstatistik" note="Değişim işaret, ok ve sözle; renk tek işaret değil." align="stretch" span={2}>
      <StatGrid className="grid-cols-1 sm:grid-cols-1">
        <Stat label="Ekim Cirosu" value={fromK(lastMonth)} change={change(lastMonth, prevMonth)} changeLabel="Eylül'e göre" />
        <Stat label="Web Siparişi" value={num.format(OCTOBER_ORDERS)} change={ORDER_CHANGE} changeLabel="Eylül'e göre" />
        <Stat label="Aktif Abone" value={num.format(SUBSCRIBERS)} />
      </StatGrid>
    </Cell>
  );
}

export function DigitRollCell() {
  return (
    <Cell file="digit-roll" name="Dönen Rakamlar" note="Yalnız değişen rakam döner; ara sayı yok, genişlik sıçramaz." span={2} align="hug">
      <RoastCounter />
    </Cell>
  );
}

export function TreeTableCell() {
  return (
    <Cell file="tree-table" name="Ağaç Tablo" note="Açılır satırlar; alt kalemler girintiyle geri çekilir." align="stretch" span={4}>
      <TreeTable
        caption="Ekim Giderleri"
        defaultExpanded={["cekirdek"]}
        columns={[
          { key: "kalem", header: "Kalem" },
          { key: "plan", header: "Bütçe", numeric: true },
          { key: "gercek", header: "Gerçekleşen", numeric: true },
        ]}
        rows={[
          {
            id: "cekirdek",
            cells: { kalem: "Yeşil Çekirdek", plan: "₺142.000", gercek: "₺138.600" },
            children: [
              { id: "etiyopya", cells: { kalem: "Etiyopya", plan: "₺58.000", gercek: "₺61.200" } },
              { id: "brezilya", cells: { kalem: "Brezilya", plan: "₺52.000", gercek: "₺47.900" } },
              { id: "kolombiya", cells: { kalem: "Kolombiya", plan: "₺32.000", gercek: "₺29.500" } },
            ],
          },
          { id: "ambalaj", cells: { kalem: "Ambalaj", plan: "₺18.000", gercek: "₺19.400" }, children: [{ id: "valf", cells: { kalem: "Valfli Paket", plan: "₺18.000", gercek: "₺19.400" } }] },
          { id: "kargo", cells: { kalem: "Kargo", plan: "₺24.000", gercek: "₺22.150" } },
        ]}
      />
    </Cell>
  );
}

export function TreeViewCell() {
  return (
    <Cell file="tree-view" name="Ağaç Görünümü" note="Klasör ağacı; oklar, Home/End ve yazarak arama." align="stretch" span={2}>
      <TreeView
        aria-label="Kavurma Profilleri"
        defaultExpanded={["espresso"]}
        selectedId="kiyi"
        nodes={[
          {
            id: "espresso",
            label: "Espresso",
            icon: <FolderOpen />,
            children: [
              { id: "kiyi", label: "Kıyı Harmanı", icon: <FileText /> },
              { id: "gece", label: "Gece Harmanı", icon: <FileText /> },
            ],
          },
          { id: "filtre", label: "Filtre", icon: <Folder />, children: [{ id: "yirga", label: "Yirgacheffe Açık", icon: <FileText /> }] },
          { id: "arsiv", label: "Arşiv", icon: <Folder />, children: [{ id: "eski", label: "Yaz 2025", icon: <FileText /> }] },
        ]}
      />
    </Cell>
  );
}

export function TimelineCell() {
  return (
    <Cell file="timeline" name="Zaman Çizelgesi" note="Tarihli olaylar; nokta kendi tonunun açık zemininde." align="stretch" span={2}>
      <Timeline events={ORDER_TIMELINE} />
    </Cell>
  );
}

export function SparklineCell() {
  return (
    <Cell file="sparkline" name="Mini Grafik (Sparkline)" note="Eksensiz eğilim; tablo satırında yer kaplamaz." align="stretch" span={2}>
      <ul className="grid gap-1.5">
        {SPARK.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-4 rounded-xl bg-overlay px-4 py-3 shadow-raised">
            <span className="min-w-0">
              <span className="block truncate text-base font-medium text-strong">{s.name}</span>
              <span className="text-small text-muted tabular-nums">{s.values[s.values.length - 1]} paket / hafta</span>
            </span>
            <Sparkline title={`${s.name}, son 12 hafta`} values={s.values} tone="auto" />
          </li>
        ))}
      </ul>
    </Cell>
  );
}

export function TaskListCell() {
  return (
    <Cell file="task-list" name="Görev Listesi" note="Alt görevler sayaçla açılır; biten satır üstü çizilerek söner." align="stretch" className="p-3 sm:p-3" span={3}>
      <TaskList title={`${ME.name.split(" ")[0]} · Bugün`} defaultTasks={TODAY_TASKS} today="2026-11-02" />
    </Cell>
  );
}

export function CompareSliderCell() {
  return (
    <Cell file="compare-slider" name="Önce-Sonra Karşılaştırma" note="Yerel kaydırıcı: oklar, dokunma ve ekran okuyucu bedava; kırpma clip-path ile." align="stretch" span={3}>
      <CompareSlider
        label="Menü fiyatları, ekim ve kasım"
        beforeLabel="Ekim"
        afterLabel="Kasım"
        defaultValue={55}
        before={<PriceList tone="muted" prices={[95, 110, 120, 135]} />}
        after={<PriceList tone="strong" prices={[105, 120, 125, 150]} />}
      />
    </Cell>
  );
}

export function KanbanBoardCell() {
  return (
    <Cell file="kanban-board" name="Kanban Panosu" note="Fare, dokunma tutamağı ya da klavye (Boşluk, oklar) ile taşınır; WIP sınırı sayılır." align="stretch" span={6}>
      <KanbanBoard label="Atölye İşleri" defaultColumns={BOARD} today="2026-11-02" />
    </Cell>
  );
}

export function WeekCalendarCell() {
  return (
    <Cell file="week-calendar" name="Haftalık Takvim" note="Etkinlik saatine oturur, şu an çizgisi bugünde. Telefonda gün gün liste." align="stretch" span={6}>
      <div className="rounded-xl bg-overlay p-2 shadow-raised">
        <WeekCalendar label="Atölyenin Bu Haftası" week="2026-11-02" events={WEEK} now="2026-11-02T09:40" startHour={8} endHour={16} hourHeight={56} />
      </div>
    </Cell>
  );
}

/* --- Geri Bildirim ------------------------------------------------------- */

export function BannerAlertCell() {
  return (
    <Cell file="banner-alert" name="Uyarı Bandı (Banner)" note="Dört ton, açık zeminde; ikon, başlık, eylem. Tek kenar şeridi yok." align="stretch" span={3}>
      <div className="grid gap-3">
        <BannerAlert
          tone="warning"
          title="Urla Bağ Evi Teslimatı Bir Gün Gecikti"
          description="Çiğli aktarma merkezinde bekledi; yeni tahmin 3 Kasım öğleden önce."
          actions={
            <Button variant="secondary" size="sm">
              Kafeye Haber Ver
            </Button>
          }
        />
        <BannerAlert tone="info" title="Ekim Kapanışı Cuma 11.00’de" description="Faturaların eşleşmesi kontrolde; şu ana kadar fark yok." />
        <BannerAlert tone="info" title="Yeşil Çekirdek Fiyatları Her Gün 15.30'da Güncellenir" />
      </div>
    </Cell>
  );
}

export function MeterCell() {
  return (
    <Cell file="meter" name="Ölçer (Meter)" note="Doluluk; eşikte ton ve durum metni birlikte değişir." align="stretch" span={3}>
      <div className="grid gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Meter label="Çekirdek" value={3.4} max={4} valueText="3,4 / 4 ton" />
          <Meter label="Kavurucu" value={1147} max={1600} valueText="1.147 / 1.600 kg" />
        </div>
        <SegmentedMeter
          size="lg"
          label="Depo Dağılımı"
          className="rounded-xl bg-overlay p-4 shadow-raised"
          max={4}
          format={(n) => `${n.toLocaleString("tr-TR")} ton`}
          segments={[
            { label: "Etiyopya", value: 1.4, series: 2 },
            { label: "Brezilya", value: 1.3, series: 5 },
            { label: "Kolombiya", value: 0.7, series: 3 },
          ]}
        />
      </div>
    </Cell>
  );
}

export function ProgressCell() {
  const [upload, setUpload] = useState(64);
  return (
    <Cell file="progress" name="İlerleme Çubuğu" note="Belirli ve belirsiz; bitince “Tamamlandı” der." align="stretch" span={3}>
      <div className="grid gap-5">
        <Progress label="Etiket Baskısı" value={upload} hint="240 etiketten sırada olanlar" />
        <Progress label="Kafe Listesi Eşitleniyor" value={null} />
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setUpload((v) => Math.max(0, v - 18))}>
            Baskıyı Geri Al
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setUpload((v) => Math.min(100, v + 18))}>
            Baskıyı İlerlet
          </Button>
        </div>
      </div>
    </Cell>
  );
}

export function ToastCell() {
  const [deleted, setDeleted] = useState(false);
  return (
    <Cell file="toast" name="Anlık Bildirim (Toast)" note="Eylemin sonucu sağ altta; hata kendiliğinden kapanmaz, silmede Geri Al." span={3}>
      <div className="grid justify-items-center gap-3">
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => toast.success("KK-3193 Kaydedildi", { description: "Çeşme Liman Kafe · 12 kg Gece Harmanı" })}>
            Siparişi Kaydet
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={deleted}
            onClick={() => {
              setDeleted(true);
              toast.undo("KK-3188 Taslağı Silindi", () => {
                setDeleted(false);
                toast.info("KK-3188 Taslağı Geri Geldi");
              });
            }}
          >
            Taslağı Sil
          </Button>
          <Button variant="secondary" size="sm" onClick={() => toast.error("Kargo Etiketi Basılamadı", { description: "Yazıcıda etiket rulosu bitti." })}>
            Etiket Bas
          </Button>
        </div>
        <p className="text-center text-small text-muted">Bildirimler ekranın sağ altında yığılır.</p>
        <Toaster />
      </div>
    </Cell>
  );
}

export function SpotArtCell() {
  return (
    <Cell file="spot-art" name="Kalem Çizimi" note="Sayfa düzeyi boşluk ve adım kartı için tek kalem izometrik çizim; draw ile kendini çizer." span={3}>
      <div className="grid grid-cols-3 gap-4 text-muted">
        <SpotArt name="step-plan" className="mx-auto w-24" />
        <SpotArt name="step-build" className="mx-auto w-24" />
        <SpotArt name="step-launch" className="mx-auto w-24" />
      </div>
    </Cell>
  );
}

export function EmptyStateCell() {
  return (
    <Cell file="empty-state" name="Boş Durum" note="İkon beyaz karoda, tek cümle, tek eylem." span={3}>
      <EmptyState
        className="bg-overlay shadow-raised"
        icon={<Store />}
        title="Bekleyen İade Yok"
        hint="Bir müşteri iade açınca burada görünür."
        action={
          <Button variant="secondary" size="sm">
            İade Kurallarını Aç
          </Button>
        }
      />
    </Cell>
  );
}

export function AnnouncementCell() {
  return (
    <Cell file="announcement" name="Duyuru" note="Kahramanın üstünde tek satırlık haber; hap tek bağlantı." span={2} size="sm">
      <div className="grid justify-items-center gap-3">
        <Announcement href="#grafikler" tag="Yeni">
          Kavurucu Raporu Panoda
        </Announcement>
        <Announcement href="#tema" tag="Sürüm 3.0">
          On Palet, İki Tema
        </Announcement>
      </div>
    </Cell>
  );
}

/* --- Gezinme ------------------------------------------------------------- */

const SLIDES = [
  { tag: "Kasım Kahvesi", title: "Etiyopya Guji", body: "Şeftali, yasemin, bal. Açık kavrulma, filtre için.", series: "bg-chart-2/30" },
  { tag: "Harman", title: "Kıyı Harmanı", body: "Fındık ve sütlü çikolata; espressoda kremalı.", series: "bg-chart-3/30" },
  { tag: "Sınırlı Lot", title: "Kenya Nyeri AA", body: "Frenk üzümü ve greyfurt; yalnızca 60 paket.", series: "bg-chart-4/30" },
  { tag: "Kafeler İçin", title: "Gece Harmanı", body: "Koyu kavrulma, sütle güçlü; 5 kg toptan torba.", series: "bg-chart-1/30" },
];

const PEAK = ROAST_WEEK.reduce((a, d) => (d.value > a.value ? d : a));
/** Gün adı veriden: elle "Perşembe" yazılıydı, veri değişince yalan söylerdi. */
const DAY_NAME: Record<string, string> = { Pzt: "Pazartesi", Sal: "Salı", Çar: "Çarşamba", Per: "Perşembe", Cum: "Cuma", Cmt: "Cumartesi", Paz: "Pazar" };

/** Sekme paneli: üç küçük karo. */
function Facts({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <dl className="mt-4 grid grid-cols-3 gap-1.5">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0 rounded-xl bg-overlay px-2.5 py-3 shadow-raised sm:px-3">
          <dt className="truncate text-small text-muted">{k}</dt>
          {/* Birim sayıdan kopup alt satıra düşmesin: telefonda karo 75 piksel. */}
          <dd className="mt-1 text-read font-semibold whitespace-nowrap text-strong tabular-nums sm:text-title">
            {v.endsWith(" kg") ? (
              <>
                {v.slice(0, -3)}
                <span className="ml-0.5 text-micro font-medium text-muted">kg</span>
              </>
            ) : (
              v
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function TabsCell() {
  return (
    <Cell file="tabs" name="Sekmeler" note="Kuyu görünüşü varsayılan; oklarla sekme, panel aynı sayfada." align="stretch" span={3}>
      <Tabs
        aria-label="Atölye Bölümleri"
        items={[
            { value: "genel", label: "Genel", panel: <Facts items={[["Kavrulan", `${num.format(ROAST_TOTAL)} kg`], ["Web Siparişi", num.format(OCTOBER_ORDERS)], ["Abone", num.format(SUBSCRIBERS)]]} /> },
          { value: "kavrum", label: "Kavurucu", panel: <Facts items={[["En Yoğun Gün", DAY_NAME[PEAK.label]], ["O Gün", `${num.format(PEAK.value)} kg`], ["Son Lot", "44 · Cerrado"]]} /> },
          { value: "toptan", label: "Toptan", panel: <Facts items={[["Kafe", num.format(CAFES.length)], ["Ort. Sipariş", "18 kg"], ["Geciken", "1"]]} /> },
        ]}
      />
    </Cell>
  );
}

export function StepperCell() {
  return (
    <Cell file="stepper" name="Adım Göstergesi (Stepper)" note="Tamamlanan dolu, bulunulan halkalı; gizli “Tamamlandı” metni." span={3}>
      <Stepper
        current={2}
        steps={[
          { label: "Sepet", description: "3 paket" },
          { label: "Öğütme", description: "Filtre" },
          { label: "Teslimat", description: "Adres ve saat" },
          { label: "Ödeme" },
        ]}
      />
    </Cell>
  );
}

export function CarouselCell() {
  return (
    <Cell file="carousel" name="Kart Kaydırıcı (Carousel)" note="Kaydırma yakalamalı; oklar, uzayan hap nokta, klavye. Otomatik oynamaz." align="stretch" span={4}>
      <Carousel
        label="Bu Ayın Kahveleri"
        slides={SLIDES.map((s) => (
          <article key={s.title} className="h-full rounded-xl bg-overlay p-4 shadow-raised">
            <div aria-hidden className={`mb-5 grid h-20 place-items-center rounded-xl ${s.series}`}>
              <Coffee className="size-6 text-strong" strokeWidth={1.5} />
            </div>
            <p className="text-micro font-semibold text-muted">{s.tag}</p>
            <h4 className="mt-1 text-title font-semibold text-strong">{s.title}</h4>
            <p className="mt-1 text-base text-body">{s.body}</p>
          </article>
        ))}
      />
    </Cell>
  );
}

export function AccordionCell() {
  return (
    <Cell file="accordion" name="Açılır Bölümler (Accordion)" note="Yerel details; Ctrl+F kapalı içeriği de bulur." align="stretch" span={2}>
      <Accordion variant="well" className="bg-transparent p-0">
        <AccordionItem title="Kahve Ne Kadar Taze?" defaultOpen exclusive="sss">
          Sipariş gelince kavrulur; paket kavrulduktan en geç iki gün sonra yola çıkar.
        </AccordionItem>
        <AccordionItem title="Toptan En Az Ne Kadar?" exclusive="sss">
          Kafeler için en az 12 paket ya da 5 kg torba.
        </AccordionItem>
        <AccordionItem title="Abonelik Nasıl Durur?" exclusive="sss">
          Hesabından tek dokunuşla; ceza yok.
        </AccordionItem>
      </Accordion>
    </Cell>
  );
}

export function BreadcrumbCell() {
  return (
    <Cell file="breadcrumb" name="Gezinti Yolu (Breadcrumb)" note="Son öğe bulunulan sayfa; telefonda tek geri bağlantısı." span={3} align="hug" size="sm">
      <Breadcrumb
        items={[
          { label: "Mağaza", href: "#bilesenler", icon: <Store /> },
          { label: "Tek Köken", href: "#bilesenler", icon: <Bean /> },
          { label: "Etiyopya Yirgacheffe", icon: <Tag /> },
        ]}
      />
    </Cell>
  );
}

export function PaginationCell() {
  return (
    <Cell file="pagination" name="Sayfalama" note="Geçerli sayfa beyaz karo; telefonda “3 / 12”." span={3} size="sm">
      <Pagination page={3} pageCount={12} hrefFor={(n) => `?sayfa=${n}`} scroll={false} />
    </Cell>
  );
}

/* --- Yükleme ------------------------------------------------------------- */

export function SpinnerCell() {
  return (
    <Cell file="spinner" name="Yükleniyor Simgesi (Spinner)" note="Satır içi ve buton içi kısa bekleme." size="sm" span={2}>
      <div className="grid justify-items-center gap-4">
        <div className="flex items-center gap-4">
          <Spinner size="sm" />
          <Spinner />
        </div>
        {/* Bekleme `disabled` değil `aria-busy`: soluk butonda beyaz metin 2,2:1'e düşüyordu; basılmasın diye yalnız işaretçi kapalı. */}
        <Button aria-busy="true" size="sm" className="pointer-events-none">
          <Spinner size="sm" tone="current" label={null} />
          Kaydediliyor
        </Button>
      </div>
    </Cell>
  );
}

export function LoadingMarkCell() {
  return (
    <Cell file="loading-mark" name="Marka Halkası" note="Sayfa ya da kart düzeyinde bekleme." size="sm" span={2}>
      <div className="grid justify-items-center">
        <LoadingMark showLabel label="Rapor hazırlanıyor" />
      </div>
    </Cell>
  );
}

export function SkeletonCell() {
  return (
    <Cell file="skeleton" name="İskelet" note="Gelecek içeriğin şeklinde; kap aria-busy taşır." size="sm" span={2}>
      <div aria-busy="true" className="grid gap-2 rounded-xl bg-overlay p-4 shadow-raised">
        <SkeletonRow />
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </Cell>
  );
}

export function TextShimmerCell() {
  return (
    <Cell file="text-shimmer" name="Parıltılı Metin" note="Süren işin etiketi; renk değil alfa maskesi kayar, metin AA'da kalır." size="sm" span={2}>
      <div className="grid justify-items-center gap-2 text-center">
        <TextShimmer live>Asistan menüyü yazıyor…</TextShimmer>
        <TextShimmer className="text-small">Tedarikçiler taranıyor…</TextShimmer>
      </div>
    </Cell>
  );
}

export function RouteProgressCell() {
  const [running, setRunning] = useState(false);
  // Butondaki spinner çubukla aynı kuralla: 300 ms sonra, en az 500 ms.
  const spinning = useDelayedFlag(running, 300, 500);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
      stopRouteProgress();
    },
    [],
  );
  function navigate() {
    setRunning(true);
    startRouteProgress();
    timer.current = window.setTimeout(() => {
      stopRouteProgress();
      setRunning(false);
    }, 1600);
  }
  return (
    <Cell file="route-progress" name="Gezinme Çubuğu" note="Sayfanın üstünde ince çubuk; 300 ms'den kısa gezinmede yanmaz (useDelayedFlag)." size="sm" span={2}>
      <div className="grid justify-items-center gap-2">
        <Button variant="secondary" size="sm" onClick={navigate} aria-busy={running || undefined} disabled={running}>
          {spinning ? <Spinner size="sm" tone="current" label={null} /> : null}
          {running ? "Gidiliyor" : "Gezinmeyi Canlandır"}
        </Button>
        <p className="text-center text-small text-muted">Çubuk sayfanın en üstünde belirir.</p>
      </div>
    </Cell>
  );
}

