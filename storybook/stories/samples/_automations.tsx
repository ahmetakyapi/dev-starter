"use client";

import { BarChart3, Home, Inbox, Plus, Users, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { StatusText } from "@/components/ui/status-icon";
import { DataTable, type Column } from "@/components/ui/data-table";
import { RecordList } from "@/components/ui/record-list";
import { ScheduleList, type ScheduleItem } from "@/components/ui/schedule-list";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SegmentedMeter } from "@/components/ui/meter";
import { Sparkline } from "@/components/ui/sparkline";
import { StackedBarChart, type StackedPoint } from "@/components/ui/stacked-bar-chart";
import { TickMeter } from "@/components/ui/tick-meter";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toaster, toast } from "@/components/ui/toast";
import type { Series } from "@/components/ui/chart-card";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Dot, Page, PageHead, Panel, SampleStamp, Shell } from "./_dashboards";
import type { SideRow, SideView } from "./_live-shell";

/**
 * Otomasyonlar panosu (metin ve veri kurgusal):
 * ölçü şeridi, gün başına kredi (yığılı sütun), sıradaki çalışmalar, tüm
 * otomasyonların tablosu. Dönem değişince şerit, grafik ve tablo birlikte döner.
 * Telefonda tablo kayıt listesine dönüşür (`record-list`).
 */

type Period = "7" | "30" | "90";
const PERIODS: readonly { value: Period; label: string }[] = [
  { value: "7", label: "7 Gün" },
  { value: "30", label: "30 Gün" },
  { value: "90", label: "90 Gün" },
];

type Automation = {
  id: string;
  name: string;
  desc: string;
  /** Grafik seri rengi; duraklatılmışta yok. */
  color?: Series;
  schedule: string;
  apps: readonly string[];
  last: string;
  /** 7 günlük çalışma ve kredi; öteki dönemler bunlardan türer. */
  runs: number;
  credits: number;
  status: "active" | "paused";
};

const AUTOMATIONS: readonly Automation[] = [
  { id: "triyaj", name: "Destek Triyajı", desc: "Yeni konuşmaları etiketler ve yönlendirir", color: 4, schedule: "Hafta içi 08:00–20:00, saatlik", apps: ["Gelen", "Takip"], last: "Bugün 11:00", runs: 56, credits: 112, status: "active" },
  { id: "kayip", name: "Kayıp Riski Özeti", desc: "Sessizleşen hesapları işaretler", color: 3, schedule: "Her gün 08:00", apps: ["Gelen", "Kanal"], last: "Bugün 08:00", runs: 7, credits: 84, status: "active" },
  { id: "geri-bildirim", name: "Haftalık Geri Bildirim Özeti", desc: "Geri bildirimi konulara ayırır", color: 2, schedule: "Pazartesi 09:00", apps: ["Gelen", "Form", "Kanal"], last: "Pzt 16, 09:00", runs: 1, credits: 38, status: "active" },
  { id: "rakip", name: "Rakip İzleme", desc: "6 rakibin fiyat sayfasını okur", color: 6, schedule: "Çarşamba 07:30", apps: ["Web", "Kanal"], last: "Çar 18, 07:30", runs: 1, credits: 24, status: "active" },
  { id: "surum", name: "Sürüm Notu Taslağı", desc: "Birleşen değişikliklerden taslak çıkarır", color: 5, schedule: "Cuma 16:00", apps: ["Kod", "Not"], last: "Cum 20, 16:04", runs: 1, credits: 18, status: "active" },
  { id: "fatura", name: "Fatura Hatırlatıcı", desc: "Gecikmiş faturalar için taslak yazar", schedule: "Duraklatıldı", apps: ["Muhasebe"], last: "3 Kas", runs: 0, credits: 0, status: "paused" },
  { id: "ise-alim", name: "İşe Alım Özeti", desc: "Başvuruları haftalık özetler", schedule: "Duraklatıldı", apps: ["Form"], last: "27 Eki", runs: 0, credits: 0, status: "paused" },
];

const SERIES = AUTOMATIONS.filter((a) => a.color).map((a) => ({ name: a.name, color: a.color! }));

/** 7 gün sabit; 30 ve 90 günde sütunlar türetilir (tamsayı, belirleyici: sunucuda da aynı çıkar). */
const WEEK: readonly (readonly number[])[] = [
  [26, 12, 8, 0, 0],
  [24, 12, 0, 6, 10],
  [0, 12, 0, 0, 0],
  [0, 12, 0, 0, 0],
  [26, 12, 24, 10, 0],
  [26, 12, 0, 0, 0],
  [10, 12, 6, 8, 8],
];
const WEEK_LABELS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Bugün"];
/** The sample's "today" (a Saturday). */
const TODAY = Date.parse("2026-11-21");
const DAY = 86_400_000;
const dayMonth = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });

/** Toplamı `total` olan tamsayıyı ağırlıklara göre paylaştırır (kalan en büyük paya eklenir). */
function distribute(total: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => Math.floor((total * w) / sum));
  parts[weights.indexOf(Math.max(...weights))] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

/**
 * Çizelgenin toplamı tabloyla AYNI olmalı: her otomasyonun sütunlarının toplamı
 * tablodaki kredisine eşittir (7 günde `WEEK` zaten öyle; 30 ve 90 günde
 * 7 günlük kredi gün sayısıyla ölçeklenir ve sütunlara paylaştırılır).
 */
function chartFor(period: Period): { data: StackedPoint[]; unit: string; title: string; scale: number } {
  if (period === "7") return { data: WEEK.map((values, i) => ({ label: WEEK_LABELS[i], values })), unit: "/gün", title: "Gün Başına Kredi", scale: 1 };
  const count = period === "30" ? 6 : 13;
  const scale = Number(period) / 7;
  const perSeries = SERIES.map((s, si) => {
    const total = Math.round(AUTOMATIONS.find((a) => a.color === s.color)!.credits * scale);
    return distribute(total, Array.from({ length: count }, (_, i) => 0.6 + ((((i + 1) * (si + 3) * 7) % 10) / 12)));
  });
  // A column is named by the first day it covers; the last one ends today.
  const span = period === "30" ? 5 : 7;
  const data = Array.from({ length: count }, (_, i) => ({
    label: dayMonth.format(TODAY - ((count - i) * span - 1) * DAY),
    values: perSeries.map((s) => s[i]),
  }));
  return { data, unit: period === "30" ? "/5 gün" : "/hafta", title: period === "30" ? "5 Günlük Kredi" : "Haftalık Kredi", scale };
}

const SPARK: Record<string, readonly number[]> = {
  runs: [4, 9, 6, 11, 8, 12, 7, 14],
  credits: [30, 44, 28, 52, 40, 66, 38, 44],
  tagged: [20, 28, 24, 36, 30, 44, 32, 50],
};

const SCHEDULE: readonly ScheduleItem[] = [
  { id: "s2", at: "2026-11-22T08:00", time: "08:00", day: "Paz 22", title: "Kayıp Riski Özeti", detail: "#basari kanalına gönderir", color: 3, apps: <AppChips names={["Kanal"]} /> },
  { id: "s1", at: "2026-11-23T08:00", time: "08:00", day: "Pzt 23", title: "Destek Triyajı", detail: "Sonra saatlik, 20:00'ye kadar", color: 4, apps: <AppChips names={["Gelen"]} /> },
  { id: "s3", at: "2026-11-23T09:00", time: "09:00", day: "Pzt 23", title: "Haftalık Geri Bildirim Özeti", detail: "#urun kanalına gönderir", color: 2, apps: <AppChips names={["Gelen", "Kanal"]} /> },
  { id: "s4", at: "2026-11-25T07:30", time: "07:30", day: "Çar 25", title: "Rakip İzleme", detail: "#urun kanalına gönderir", color: 6, apps: <AppChips names={["Kanal"]} /> },
  { id: "s5", at: "2026-11-27T16:00", time: "16:00", day: "Cum 27", title: "Sürüm Notu Taslağı", detail: "Birleşen değişikliklerden Not'a taslak", color: 5, apps: <AppChips names={["Kod", "Not"]} /> },
];

/** When each choice in the dialog runs next, seen from the sample's today. */
const NEXT_RUN: Record<string, { date: string; time: string; day: string }> = {
  "Her gün 08:00": { date: "2026-11-22", time: "08:00", day: "Paz 22" },
  "Hafta içi 09:00": { date: "2026-11-23", time: "09:00", day: "Pzt 23" },
  "Pazartesi 09:00": { date: "2026-11-23", time: "09:00", day: "Pzt 23" },
  "Cuma 16:00": { date: "2026-11-27", time: "16:00", day: "Cum 27" },
};

/** The fixed week plus whatever was created here, in the order they run. */
function scheduleOf(list: readonly Automation[]): ScheduleItem[] {
  const created = list
    .filter((a) => a.id.startsWith("yeni"))
    .map((a) => {
      const { date, time, day } = NEXT_RUN[a.schedule];
      return { id: a.id, at: `${date}T${time}`, time, day, title: a.name, detail: `İlk çalışma · sonuç ${a.apps[0]} uygulamasına`, apps: <AppChips names={a.apps} /> };
    });
  return [...SCHEDULE, ...created].sort((x, y) => x.at.localeCompare(y.at));
}

function AppChips({ names }: { names: readonly string[] }) {
  return (
    <span className="inline-flex -space-x-1.5">
      {names.map((name) => (
        <span key={name} title={name} aria-hidden className="inline-grid size-6 place-items-center rounded-md bg-overlay text-micro font-semibold text-body shadow-raised ring-1 ring-line">
          {name[0]}
        </span>
      ))}
    </span>
  );
}

const nf = new Intl.NumberFormat("tr-TR");

function Metric({ label, value, note, spark, title }: { label: string; value: string; note: string; spark?: readonly number[]; title?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 p-4 sm:p-5">
      <span className="text-small text-muted">{label}</span>
      <div className="flex items-end justify-between gap-3">
        <span className="text-heading font-semibold tracking-tight text-strong tabular-nums">{value}</span>
        {spark ? <Sparkline values={spark} title={title ?? label} width={64} height={28} className="max-sm:hidden" /> : null}
      </div>
      <span className="text-small text-muted">{note}</span>
    </div>
  );
}

const navFor = (list: readonly Automation[]) => [
  {
    items: [
      { href: "#ana", label: "Ana Sayfa", icon: <Home /> },
      { href: "#gelen", label: "Gelen Kutusu", icon: <Inbox /> },
      { href: "#otomasyonlar", label: "Otomasyonlar", icon: <Zap /> },
      { href: "#icgoruler", label: "İçgörüler", icon: <BarChart3 /> },
      { href: "#musteriler", label: "Müşteriler", icon: <Users /> },
    ],
  },
  {
    label: "Otomasyonlarım",
    items: list.map((a) => ({
      href: `#${a.id}`,
      label: a.name,
      icon: <Dot className={a.color ? `bg-chart-${a.color}` : "bg-line-strong"} />,
    })),
  },
];

const row = (id: string, title: string, detail: string, value: string, status: string, facts: SideRow["facts"], tone: SideRow["tone"] = "success", open = false): SideRow => ({ id, title, detail, value, status, tone, open, facts });

const PLACES: Record<string, SideView> = {
  "#ana": {
    title: "Ana Sayfa",
    note: "Bugün senin bakmanı bekleyen ve arka planda bitenler.",
    action: { label: "Gördüm", done: "Görüldü" },
    rows: [
      row("a-hesap", "3 Hesap Sessizleşti", "Kayıp Riski Özeti", "Bugün 08:00", "Yeni", [["Hesap", "Mavi Fidan, Kuzey Fırın, Ada Kırtasiye"], ["Sessizlik", "14 gün"]], "warning", true),
      row("a-destek", "Destek Kuyruğu Temiz", "Destek Triyajı", "Bugün 11:00", "Bitti", [["Etiketlenen", "12 konuşma"], ["Kredi", "4"]]),
      row("a-fiyat", "Rakip Fiyatı Değişmedi", "Rakip İzleme", "Çar 07:30", "Bitti", [["Okunan Sayfa", "6"], ["Değişiklik", "Yok"]]),
    ],
  },
  "#gelen": {
    title: "Gelen Kutusu",
    note: "Otomasyonların sana yazdığı notlar. Okuyunca kapanır.",
    action: { label: "Okundu Olarak İşaretle", done: "Okundu" },
    rows: [
      row("g-surum", "Sürüm Notu Taslağı Hazır", "Sürüm Notu Taslağı", "Cum 16:04", "Yeni", [["Değişiklik", "14 birleşme"], ["Sürüm", "4.8"]], "primary", true),
      row("g-rapor", "Haftalık Özet Gönderildi", "Haftalık Geri Bildirim Özeti", "Pzt 09:00", "Okundu", [["Alıcı", "#urun"], ["Konu", "5"]]),
      row("g-fatura", "Fatura Hatırlatıcı Duraklatıldı", "Sistem", "3 Kas", "Okundu", [["Neden", "Muhasebe bağlantısı koptu"]], "neutral"),
    ],
  },
  "#icgoruler": {
    title: "İçgörüler",
    note: "Otomasyonlardan çıkan, haftalık bakmaya değer sayılar.",
    rows: [
      row("i-sure", "Ortalama Yanıt Süresi Kısaldı", "Destek Triyajı", "−%22", "İyi", [["Önceki", "3 sa 10 dk"], ["Şimdi", "2 sa 28 dk"]]),
      row("i-konu", "En Sık Konu: Ödeme Hataları", "Haftalık Geri Bildirim Özeti", "38 bildirim", "Dikkat", [["Geçen Hafta", "24"], ["Öneri", "Ürün ekibine aç"]], "warning"),
      row("i-kayip", "Kayıp Riski Azaldı", "Kayıp Riski Özeti", "3 hesap", "İyi", [["Önceki Hafta", "5"]]),
    ],
  },
  "#musteriler": {
    title: "Müşteriler",
    note: "Otomasyonların izlediği hesaplar. Riskli olanlar ilgini bekler.",
    action: { label: "Arandı Olarak İşaretle", done: "Arandı" },
    rows: [
      row("m-mavi", "Mavi Fidan", "Son konuşma 9 Kas", "₺4.800/ay", "Riskli", [["Sessizlik", "14 gün"], ["Sorumlu", "Deniz Aksoy"]], "danger", true),
      row("m-kuzey", "Kuzey Fırın", "Son konuşma 11 Kas", "₺2.100/ay", "Riskli", [["Sessizlik", "12 gün"], ["Sorumlu", "Seda Kaya"]], "danger", true),
      row("m-ada", "Ada Kırtasiye", "Son konuşma 20 Kas", "₺900/ay", "Sağlıklı", [["Sorumlu", "Deniz Aksoy"]]),
      row("m-isik", "Işık Diş Kliniği", "Son konuşma 22 Kas", "₺6.300/ay", "Sağlıklı", [["Sorumlu", "Seda Kaya"]]),
    ],
  },
};

/** Run history of one automation: what the sidebar entry opens. */
function historyOf(a: Automation): SideView {
  const id = (n: number) => `${a.id}-${n}`;
  const rows: SideRow[] =
    a.status === "paused"
      ? [row(id(1), "Son Çalışma", a.name, a.last, "Duraklatıldı", [["Zamanlama", "Kapalı"], ["Bağlı", a.apps.join(", ")]], "neutral")]
      : a.id.startsWith("yeni")
        ? []
        : [
            row(id(1), a.last, a.desc, `${Math.max(1, Math.round(a.credits / Math.max(a.runs, 1)))} kredi`, "Başarılı", [["Zamanlama", a.schedule], ["Süre", "42 sn"]]),
            row(id(2), "Bir Önceki Çalışma", a.desc, "1 kredi", "Başarılı", [["Süre", "39 sn"]]),
            row(id(3), "Yeniden Denenen Çalışma", "Bağlantı bir kez koptu", "2 kredi", "Yeniden Denendi", [["Deneme", "2"], ["Süre", "1 dk 12 sn"]], "warning"),
          ];
  if (a.id === "surum") {
    rows.unshift(row("surum-taslak", "Sürüm 4.8 Notu Onayını Bekliyor", "14 birleşen değişiklik", "Cum 16:04", "Onay Bekliyor", [["Alıcı", "Kod, Not"], ["Kredi", "18"]], "warning", true));
  }
  return { title: a.name, note: `${a.desc}. ${a.schedule}.`, rows, action: a.id === "surum" ? { label: "Onayla ve Yayınla", done: "Yayınlandı" } : undefined, empty: { title: "İlk Çalışma Henüz Yapılmadı", hint: "Zamanı gelince sonuç burada görünür." } };
}

const SCHEDULES = Object.keys(NEXT_RUN);
const APPS = ["Gelen", "Kanal", "Form", "Kod", "Not", "Muhasebe"];

function NewAutomation({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (a: Automation) => void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [schedule, setSchedule] = useState(SCHEDULES[0]);
  const [app, setApp] = useState(APPS[0]);
  const [error, setError] = useState<string>();

  function submit() {
    if (name.trim().length < 3) return setError("En az 3 harflik bir ad yaz.");
    onCreate({ id: `yeni-${Date.now()}`, name: name.trim(), desc: desc.trim() || "Henüz açıklama yok", schedule, apps: [app], last: "Henüz çalışmadı", runs: 0, credits: 0, status: "active" });
    setName("");
    setDesc("");
    setError(undefined);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Yeni Otomasyon"
      description="Ne zaman çalışacağını seç; ilk sonuç o saatte burada görünür."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={submit}>Oluştur</Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Input label="Otomasyon Adı" value={name} onChange={(e) => setName(e.target.value)} error={error} placeholder="Örnek: Haftalık Satış Özeti" />
        <Input label="Ne Yapsın?" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Tek cümleyle anlat" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Zamanlama" value={schedule} onValueChange={(v) => v && setSchedule(v)} items={SCHEDULES.map((v) => ({ value: v, label: v }))} />
          <Select label="Sonucu Gönder" value={app} onValueChange={(v) => v && setApp(v)} items={APPS.map((v) => ({ value: v, label: v }))} />
        </div>
      </div>
    </Dialog>
  );
}

type StatusFilter = "all" | "active" | "paused";

export function OtomasyonlarPage({ initialPeriod = "7", initialFilter = "all" }: { initialPeriod?: Period; initialFilter?: StatusFilter }) {
  const [period, setPeriod] = useState<Period>(initialPeriod);
  const [filter, setFilter] = useState<StatusFilter>(initialFilter);

  const [list, setList] = useState(AUTOMATIONS);
  const [creating, setCreating] = useState(false);
  const [waiting, setWaiting] = useState(true);

  const chart = useMemo(() => chartFor(period), [period]);
  const top = Math.max(20, Math.ceil(Math.max(...chart.data.map((p) => p.values.reduce((a, b) => a + b, 0))) / 20) * 20);
  const rows = list.filter((a) => filter === "all" || a.status === filter).map((a) => ({
    ...a,
    runs: Math.round(a.runs * chart.scale),
    credits: Math.round(a.credits * chart.scale),
  }));
  const max = Math.max(...AUTOMATIONS.map((a) => Math.round(a.credits * chart.scale)), 1);
  const total = (key: "runs" | "credits") => AUTOMATIONS.reduce((n, a) => n + Math.round(a[key] * chart.scale), 0);
  const active = list.filter((a) => a.status === "active").length;
  const paused = list.length - active;
  const views: Record<string, SideView> = { ...PLACES, ...Object.fromEntries(list.map((a) => [`#${a.id}`, historyOf(a)])) };
  const create = (a: Automation) => {
    setList((l) => [a, ...l]);
    setFilter("all");
    toast.success("Otomasyon Oluşturuldu", { description: `${a.name}: ${a.schedule}.` });
  };

  const columns: Column<(typeof rows)[number]>[] = [
    {
      key: "name",
      header: "Otomasyon",
      render: (a) => (
        <div className="flex items-stretch gap-3">
          <span aria-hidden className={cn("w-1 shrink-0 rounded-full", a.color ? `bg-chart-${a.color}` : "bg-line-strong")} />
          <div className="min-w-0">
            <p className="font-medium text-strong">{a.name}</p>
            <p className="text-small text-muted">{a.desc}</p>
          </div>
        </div>
      ),
    },
    { key: "schedule", header: "Zamanlama", render: (a) => a.schedule },
    { key: "apps", header: "Uygulamalar", render: (a) => <AppChips names={a.apps} /> },
    { key: "last", header: "Son Çalışma", render: (a) => a.last },
    { key: "runs", header: "Çalışma", numeric: true, render: (a) => nf.format(a.runs) },
    {
      key: "credits",
      header: "Kredi",
      width: "11rem",
      render: (a) => <TickMeter label={`${a.name} kredisi`} value={a.credits} max={max} ticks={14} text={nf.format(a.credits)} size="sm" />,
    },
    {
      key: "status",
      header: "Durum",
      render: (a) => (
        <StatusText tone={a.status === "active" ? "success" : "neutral"}>
          {a.status === "active" ? "Etkin" : "Duraklatıldı"}
        </StatusText>
      ),
    },
  ];

  return (
    <>
    <Shell
      brand={{ name: "Kalfa", href: "#ana", logo: <BrandMark><Zap /></BrandMark> }}
      groups={navFor(list)}
      current="#otomasyonlar"
      views={views}
      onSettle={(id) => id === "surum-taslak" && setWaiting(false)}
      commands={[{ id: "yeni", label: "Yeni Otomasyon", group: "İşlemler", icon: <Plus />, onSelect: () => setCreating(true) }]}
      user={{ name: "Deniz Aksoy", detail: "Sahip" }}
    >
      <Page>
        <PageHead
          title="Otomasyonlar"
          badge={<SampleStamp />}
          description={`${active} etkin, ${paused} duraklatılmış`}
          actions={
            <>
              <SegmentedControl<Period> aria-label="Dönem" options={PERIODS} value={period} onValueChange={setPeriod} size="sm" />
            </>
          }
          primary={
            <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
              <Plus aria-hidden /> Yeni Otomasyon
            </Button>
          }
        />

        <section aria-label="Özet Ölçüler" className={cn(CARD, "grid grid-cols-2 lg:grid-cols-4 [&>*]:border-line-soft max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(2n)]:border-l lg:[&>*+*]:border-l")}>
          <Metric label="Çalışma" value={nf.format(total("runs"))} note={`Son ${period} gün · 1 yeniden denendi`} spark={SPARK.runs} />
          <Metric label="Kullanılan Kredi" value={nf.format(total("credits"))} note={`Son ${period} gün`} spark={SPARK.credits} />
          <Metric label="Etiketlenen Konuşma" value={nf.format(Math.round(294 * chart.scale))} note="Destek triyajı tarafından" spark={SPARK.tagged} />
          <div className="flex min-w-0 flex-col gap-1 p-4 sm:p-5">
            <span className="text-small text-muted">Sana İhtiyaç Var</span>
            <span className="text-heading font-semibold tracking-tight text-strong tabular-nums">{waiting ? 1 : 0}</span>
            {waiting ? (
              <a data-go href="#surum" className="inline-flex min-h-11 items-center self-start text-small font-medium text-primary-ink underline-offset-2 hover:underline pointer-fine:min-h-6">
                Notu Onayla
              </a>
            ) : (
              <span className="text-small text-muted">Bekleyen iş yok</span>
            )}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Panel id="kredi-gun" title={chart.title} note={`Son ${period} gün, otomasyona göre`}>
            <StackedBarChart title={chart.title} series={SERIES} data={chart.data} ticks={[0, top / 2, top]} highlight={chart.data.length - 1} unit={chart.unit} height="h-64 lg:h-96" />
          </Panel>
          <div className="flex min-w-0 flex-col gap-5">
            <Panel id="kredi-ay" title="Aylık Kredi Kotası" note="Kasım, 21 Kas'a kadar: 788 / 2.000">
              <SegmentedMeter
                label="Aylık Kredi"
                max={2000}
                format={(n) => nf.format(n)}
                segments={[
                  { label: "Destek Triyajı", value: 320, series: 4 },
                  { label: "Kayıp Riski", value: 240, series: 3 },
                  { label: "Geri Bildirim", value: 108, series: 2 },
                  { label: "Rakip İzleme", value: 69, series: 6 },
                  { label: "Sürüm Notu", value: 51, series: 5 },
                ]}
              />
            </Panel>
            <Panel id="siradakiler" title="Sıradakiler" note="Önümüzdeki 7 gün" className="flex-1">
              <ScheduleList label="Sıradaki Çalışmalar" items={scheduleOf(list)} />
            </Panel>
          </div>
        </div>

        <Panel
          id="tum-otomasyonlar"
          title="Bütün Otomasyonlar"
          actions={
            <SegmentedControl<StatusFilter>
              aria-label="Duruma Göre Süz"
              size="sm"
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: "all", label: "Hepsi" },
                { value: "active", label: "Etkin" },
                { value: "paused", label: "Duraklatılmış" },
              ]}
            />
          }
          bodyClassName="px-0 sm:px-0 pt-2 pb-0"
        >
          <DataTable caption="Bütün Otomasyonlar" columns={columns} rows={rows} rowKey={(a) => a.id} on="page" stickyFirst={false} minWidth="60rem" className="max-xl:hidden" />
          <RecordList
            className="xl:hidden"
            label="Bütün Otomasyonlar"
            items={rows.map((a) => ({
              id: a.id,
              title: a.name,
              subtitle: a.schedule,
              value: `${nf.format(a.credits)} kredi`,
              meta: a.last,
              status: (
                <StatusText tone={a.status === "active" ? "success" : "neutral"}>
                  {a.status === "active" ? "Etkin" : "Duraklatıldı"}
                </StatusText>
              ),
            }))}
          />
        </Panel>
      </Page>
    </Shell>
    <NewAutomation open={creating} onOpenChange={setCreating} onCreate={create} />
    <Toaster />
    </>
  );
}
