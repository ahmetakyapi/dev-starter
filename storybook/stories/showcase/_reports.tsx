"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Download, FileSpreadsheet, FileText, Globe, Share2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { SharePanel } from "@/components/ui/share-panel";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Carousel } from "@/components/ui/carousel";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { LineChart } from "@/components/ui/line-chart";
import { LoadingMark } from "@/components/ui/loading-mark";
import { Meter, SegmentedMeter } from "@/components/ui/meter";
import { cn } from "@/lib/utils";
import { PixelLoader } from "@/components/ui/pixel-loader";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { ScatterChart } from "@/components/ui/scatter-chart";
import { ScrollHideBar } from "@/components/ui/scroll-hide-bar";
import { Select } from "@/components/ui/select";
import { Skeleton, SkeletonRow, SkeletonText } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/ui/sparkline";
import { StageFlow } from "@/components/ui/stage-flow";
import { Spinner } from "@/components/ui/spinner";
import { SplitButton } from "@/components/ui/split-button";
import { Tabs } from "@/components/ui/tabs";
import { useDelayedFlag } from "@/components/ui/use-delayed-flag";
import { Button } from "@/components/ui/Button";
import {
  CHANNELS,
  CHANNEL_SERIES,
  CUSTOMERS,
  MONTHLY_TARGET,
  PERIODS,
  REPORT_FAQ,
  SAVED_REPORTS,
  TEAM,
  WORKSPACE,
  customer,
  dayKey,
  delayOf,
  num,
  pct,
  periodStats,
  survey,
  tl,
  type Customer,
  type Order,
  type Period,
  type PeriodStats,
} from "./_data";
import { RevenueScenarioWell } from "./_extra-n";
import { CarrierBudget, RevenueBridge, SalesMetrics, ShareNote } from "./_extra-y";
import { CARD, downloadCsv, PageBar, SectionTitle, Well, WellTitle, useApp } from "./_ui";

type Row = { customer: Customer; orders: number; revenue: number };

/** Grafik ekseni "400 bin" yazar: para biçiminde tarayıcı "₺400 B" basıyor, milyar okunuyordu. ₺ adda durur. */
const TL_AXIS: Intl.NumberFormatOptions = { compactDisplay: "long", maximumFractionDigits: 0 };

const PERIOD_NAMES: Record<Period, string> = { hafta: "Son 7 Gün", ay: "Son 30 Gün", yil: "Son 12 Ay" };

/** Destek sekmesinin notları: ciro sorusu satış tablosunun altında "KDV dahil" diye yanıtlı, burada ilk yanıt var. */
const SUPPORT_NOTES = [
  { q: "İlk Yanıt Nasıl Ölçülür?", a: "Talebin geldiği an ile ekipten giden ilk yanıt arasındaki dakika. Yanıtlanmamış talep ortalamaya girmez." },
  ...REPORT_FAQ.slice(1),
];

function SalesTable({ rows, total }: { rows: readonly Row[]; total: number }) {
  const columns: Column<Row>[] = [
    {
      key: "musteri",
      header: "Müşteri",
      render: (r) => (
        <span className="inline-flex items-center gap-2">
          <Avatar name={r.customer.name} size="sm" />
          <span className="grid grid-cols-1">
            <span className="font-medium text-strong">{r.customer.name}</span>
            <span className="text-small text-muted max-sm:hidden">{r.customer.city}</span>
            <span className="text-small text-muted tabular-nums sm:hidden">
              {num.format(r.orders)} sipariş · %{pct(r.revenue, total).toLocaleString("tr-TR")} pay
            </span>
          </span>
        </span>
      ),
    },
    { key: "siparis", header: "Sipariş", numeric: true, render: (r) => num.format(r.orders) },
    { key: "sepet", header: "Ort. Sepet", numeric: true, render: (r) => tl.format(Math.round(r.revenue / r.orders)) },
    { key: "pay", header: "Pay", numeric: true, render: (r) => `%${pct(r.revenue, total).toLocaleString("tr-TR")}` },
    { key: "ciro", header: "Ciro", numeric: true, render: (r) => tl.format(r.revenue), bar: { value: (r) => r.revenue } },
  ];
  return <DataTable caption="Müşteri Bazında Ciro" columns={columns} rows={rows} rowKey={(r) => r.customer.id} minWidth="var(--sales-min)" density="compact" stickyFirst={false} />;
}

/**
 * Hazır rapor kartının ölçüsü raporun KENDİ konusudur: talep raporunda ortalama
 * ilk yanıt, kargo raporunda yoldaki sipariş, satışta ciro. Hepsi `periodStats`ten:
 * dönem özeti, Destek sekmesi ve pano aynı sayıyı yazar.
 */
function reportFigure(tag: (typeof SAVED_REPORTS)[number]["tag"], s: PeriodStats): { label: string; value: string; series: readonly number[] } {
  if (tag === "Destek") {
    const daily = s.window.buckets.flatMap((b) => {
      const list = s.tickets.flatMap((t) => (t.firstResponseMin !== null && t.date >= b.start && t.date < b.end ? [t.firstResponseMin] : []));
      // Yanıtlanan talebi olmayan gün çizgiyi sıfıra düşürmesin.
      return list.length ? [list.reduce((a, n) => a + n, 0) / list.length] : [];
    });
    return { label: "Ortalama İlk Yanıt", value: `${num.format(s.quality.avgFirst)} dk`, series: daily };
  }
  if (tag === "Operasyon") {
    const onWay = s.orders.filter((o) => o.status === "Yolda");
    return { label: "Yolda", value: `${num.format(onWay.length)} sipariş`, series: s.window.buckets.map((b) => onWay.filter((o) => o.date >= b.start && o.date < b.end).length) };
  }
  return { label: "Ciro", value: tl.format(s.revenue), series: s.revenueSeries };
}

/**
 * Özet kartının görseli: büyük sayı yumuşak vurgu zemininde, altında kıl
 * çizgili ölçek (noktalı çubuk). Önceki ızgara deseni sayıyı
 * süslüyordu ama bir şey söylemiyordu; ölçek payı gösterir.
 */
function FigureMedia({ figure, share, caption }: { figure: string; share: number; caption: string }) {
  const ticks = 24;
  const on = Math.round((Math.min(Math.max(share, 0), 100) / 100) * ticks);
  return (
    <span className="flex size-full flex-col justify-center gap-3 bg-surface p-5">
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-overlay px-2.5 py-1 text-small font-medium text-body ring-1 ring-line-soft">
        <span aria-hidden className="size-1.5 rounded-full bg-primary" />
        {caption}
      </span>
      <span className="mt-1 text-display font-medium tracking-[-0.03em] text-strong tabular-nums">{figure}</span>
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i} className={cn("h-3 flex-1 rounded-full", i < on ? "bg-primary" : "bg-chart-track")} />
        ))}
      </span>
    </span>
  );
}

/** "Son 30 Gün" → "Son 30 gün": cümle içinde dönem adı küçük harfle sürer. */
const sentence = (label: string) => label.charAt(0) + label.slice(1).toLocaleLowerCase("tr-TR");

/** Asistanın dönem özeti: cümleler ve kartlar aynı `periodStats`ten, uydurma sayı yok. */
function PeriodDigest({ s, label, loading }: { s: PeriodStats; label: string; loading: boolean }) {
  if (loading) {
    return (
      <div aria-busy="true" className="grid min-h-48 content-center justify-items-center gap-4 rounded-2xl bg-overlay p-6 ring-1 ring-line-soft">
        <PixelLoader pattern="spiral" grid={5} dot={6} glow label="Asistan Özeti Yazıyor" />
        <p className="text-small text-muted">Asistan {label.toLocaleLowerCase("tr-TR")} verisini okuyor…</p>
      </div>
    );
  }
  const lead = s.byCustomer[0];
  const topChannel = s.channels.reduce((a, c) => (c.orders > a.orders ? c : a), s.channels[0]);
  const channelTotal = s.channels.reduce((a, c) => a + c.orders, 0);
  const resolvedPct = pct(s.quality.resolved, s.ticketCount, 0);
  const change = s.revenueChange;
  const trend = change === null ? "" : change === 0 ? "; önceki dönemle aynı" : `; önceki döneme göre %${Math.abs(change).toLocaleString("tr-TR")} ${change > 0 ? "arttı" : "azaldı"}`;
  // Görsel alanı 4:3 değil, içeriği kadar: sayının üstünde boş gri kuyu kalmaz.
  const card = "h-full content-start [&>span:first-child]:aspect-auto";
  return (
    <div className="grid grid-cols-1 gap-4">
      <p className="max-w-3xl text-base text-body">
        {sentence(label)} içinde {num.format(s.orderCount)} sipariş ve {tl.format(s.revenue)} ciro var{trend}.
        {lead ? ` En çok alan ${lead.customer.name}; cirodaki payı %${pct(lead.revenue, s.revenue).toLocaleString("tr-TR")}.` : ""} Çözülen talep oranı %
        {resolvedPct.toLocaleString("tr-TR")}.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {lead ? (
          <ExpandableCard className={card} title="En Çok Alan Müşteri" summary={`${lead.customer.name} · ${num.format(lead.orders)} sipariş`} media={<FigureMedia figure={tl.format(lead.revenue)} share={pct(lead.revenue, s.revenue)} caption={`Cirodaki Payı %${pct(lead.revenue, s.revenue, 0)}`} />}>
            {lead.customer.name} ({lead.customer.city}) bu dönemde {num.format(lead.orders)} sipariş verdi; ortalama sepet{" "}
            {tl.format(Math.round(lead.revenue / lead.orders))}. Yetkili: {lead.customer.contact}.
          </ExpandableCard>
        ) : null}
        <ExpandableCard
          className={card}
          title="Kanal Dağılımı"
          summary={`En çok ${topChannel.channel} · ${num.format(topChannel.orders)} sipariş`}
          media={<FigureMedia figure={`%${pct(topChannel.orders, channelTotal, 0).toLocaleString("tr-TR")}`} share={pct(topChannel.orders, channelTotal)} caption={`${topChannel.channel} Payı`} />}
        >
          {s.channels.map((c) => `${c.channel}: ${num.format(c.orders)} sipariş`).join(" · ")}. Toplam {num.format(channelTotal)} sipariş.
        </ExpandableCard>
        <ExpandableCard
          className={card}
          title="Destek Kalitesi"
          summary={`${num.format(s.ticketCount)} talep · ilk yanıt ortalama ${num.format(s.quality.avgFirst)} dk`}
          media={<FigureMedia figure={`%${resolvedPct.toLocaleString("tr-TR")}`} share={resolvedPct} caption="Çözülen Talep Payı" />}
        >
          İlk yanıt ortalaması {num.format(s.quality.avgFirst)} dakika. {num.format(s.quality.answered)} talep yanıtlandı, {num.format(s.quality.resolved)} talep
          çözüldü; çözülenlerin {num.format(s.quality.satisfied)} tanesinde müşteri memnun.
        </ExpandableCard>
      </div>
    </div>
  );
}

/** Teslimat sekmesi: dönemin siparişleri durumuna göre ve takip isteyenler. Üç sayı aynı sipariş listesinden. */
function DeliveryPanel({ s }: { s: PeriodStats }) {
  const total = s.orders.length;
  const statuses = ["Hazırlanıyor", "Yolda", "Gecikti", "Teslim Edildi", "İade"] as const;
  const watch = s.orders.filter((o) => o.status === "Gecikti" || o.status === "Yolda" || o.status === "İade").sort((a, b) => Number(b.status === "Gecikti") - Number(a.status === "Gecikti") || a.date.getTime() - b.date.getTime());
  const columns: Column<Order>[] = [
    {
      key: "siparis",
      header: "Sipariş",
      render: (o) => (
        <span className="grid grid-cols-1">
          <span className="font-medium text-strong">{customer(o.customerId).name}</span>
          <span className="font-mono text-micro text-muted">{o.id}</span>
        </span>
      ),
    },
    {
      key: "durum",
      header: "Durum",
      render: (o) => <Badge tone={o.status === "Gecikti" ? "danger" : o.status === "İade" ? "neutral" : "warning"}>{o.status === "Gecikti" ? `${delayOf(o).days} Gün Gecikti` : o.status}</Badge>,
    },
    { key: "tutar", header: "Tutar", numeric: true, render: (o) => tl.format(o.total) },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-3">
      <Well labelledBy="rapor-durum">
        <WellTitle id="rapor-durum" hint={`${num.format(total)} sipariş · ${s.window.caption}`}>
          Sipariş Durumu
        </WellTitle>
        <div className="grid grid-cols-1 gap-5">
          {statuses.map((st) => {
            const n = s.orders.filter((o) => o.status === st).length;
            return <Progress key={st} label={st} value={pct(n, total, 0)} hint={`${num.format(n)} sipariş`} size="sm" />;
          })}
        </div>
      </Well>
      <Well labelledBy="rapor-takip" className="min-w-0 max-sm:px-2 max-sm:[&>div:first-child]:px-2 @4xl:col-span-2">
        <WellTitle id="rapor-takip" hint="Geciken önce; ardından yoldaki ve iade edilenler, eskiden yeniye.">
          Takip İsteyen Siparişler
        </WellTitle>
        {watch.length ? (
          <DataTable caption="Takip İsteyen Siparişler" columns={columns} rows={watch.slice(0, 8)} rowKey={(o) => o.id} minWidth="0px" density="compact" stickyFirst={false} />
        ) : (
          <p className="text-base text-body">Bu dönemde yolda, geciken ya da iade edilen sipariş yok.</p>
        )}
        {watch.length > 8 ? <p className="mt-auto px-3 pt-4 text-small text-muted">{num.format(watch.length)} siparişten ilk 8 tanesi.</p> : null}
      </Well>
      <Well labelledBy="rapor-kargo-butce" className="@4xl:col-span-3">
        <WellTitle id="rapor-kargo-butce" hint="Bu ayın gideri, ay başında ayrılanla.">
          Kargo Bütçesi
        </WellTitle>
        <CarrierBudget />
      </Well>
    </div>
  );
}

/** Grafik kartının iskeleti: tablo yüklenirken yanındaki grafik dolu durmaz, kart boyu aynı kalır. */
function ChartSkeleton() {
  return (
    <div aria-hidden className={cn(CARD, "grid h-[32rem] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-6")}>
      <SkeletonText lines={2} className="max-w-48 px-3 pt-3" />
      <Skeleton className="mx-3 mb-3 h-auto" />
    </div>
  );
}

function SalesSkeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-3">
      <p className="sr-only">Rapor yükleniyor</p>
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: 7 }, (_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function RaporlarPage() {
  const { period, setPeriod, params, notify, tickets } = useApp();
  const s = useMemo(() => periodStats(period, tickets), [period, tickets]);
  const month = useMemo(() => periodStats("ay", tickets), [tickets]);
  const [tab, setTab] = useState(params.tab ?? "sales");
  // Paylaşım: hangi raporun penceresi açık, rapor başına erişim (ekip açık, bağlantı kapalı başlar).
  const [sharing, setSharing] = useState<string | null>(null);
  const [shareState, setShareState] = useState<Record<string, { team: boolean; link: boolean }>>({});
  const forceLoading = params.preview === "loading";
  const [loading, setLoading] = useState(false);
  const first = useRef(true);
  const [exporting, setExporting] = useState<"idle" | "pending" | "running" | "done">("idle");
  // Buton içi spinner 100 ms sonra, çıktıysa en az 500 ms: hızlı başlayan dışa aktarımda yanıp sönmez.
  const exportSpinner = useDelayedFlag(exporting === "pending", 100, 500);
  const [format, setFormat] = useState<"csv" | "xlsx" | "pdf">("csv");
  const fileName = `siparisler-${period}.${format}`;
  const [upload, setUpload] = useState<{ name: string; value: number } | null>(null);

  // Dönem değişince tablo kısa bir süre iskelet gösterir (sunucudan geliyormuş gibi).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Hazır dosya önceki dönemindir; yeni dönem yeniden oluşturulur.
    setExporting("idle");
    setLoading(true);
    const id = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(id);
  }, [period]);

  useEffect(() => {
    if (exporting === "pending") {
      const id = window.setTimeout(() => setExporting("running"), 700);
      return () => window.clearTimeout(id);
    }
    if (exporting === "running") {
      const id = window.setTimeout(() => {
        setExporting("done");
        notify({ tone: "success", title: "Dışa Aktarma Hazır", body: `${num.format(s.orderCount)} sipariş · ${fileName}` });
      }, 1400);
      return () => window.clearTimeout(id);
    }
  }, [exporting, notify, fileName, s.orderCount]);

  useEffect(() => {
    if (!upload || upload.value >= 100) return;
    const id = window.setTimeout(() => setUpload((u) => (u ? { ...u, value: Math.min(100, u.value + 20) } : u)), 300);
    return () => window.clearTimeout(id);
  }, [upload]);

  const showSkeleton = loading || forceLoading;
  const openByMember = TEAM.map((m) => ({ m, open: tickets.filter((t) => t.assignee === m.id && t.status !== "Çözüldü").length }));
  const channelTotal = s.channels.reduce((a, c) => a + c.orders, 0);
  const poll = survey(s.tickets);

  // İlk dört müşterinin birikimli cirosu: çizgilerin son noktası tablodaki ciro.
  const top = s.byCustomer.slice(0, 4);
  let running = top.map(() => 0);
  const cumulative = s.window.buckets.map((b) => {
    running = top.map((r, i) => running[i] + s.orders.filter((o) => o.customerId === r.customer.id && o.date >= b.start && o.date < b.end).reduce((a, o) => a + o.total, 0));
    return running;
  });
  // Müşteri haritası: tablonun üç sütunu (sipariş, ortalama sepet, ciro); renk en çok kullandığı kanal.
  const points = s.byCustomer.map((r) => {
    const own = s.orders.filter((o) => o.customerId === r.customer.id);
    const channel = CHANNELS.reduce((a, c) => (own.filter((o) => o.channel === c).length > own.filter((o) => o.channel === a).length ? c : a));
    return { label: r.customer.name, x: r.orders, y: Math.round(r.revenue / r.orders), size: r.revenue, category: channel };
  });

  const openReport = (r: (typeof SAVED_REPORTS)[number]) => {
    setPeriod(r.period);
    setTab(r.tag === "Destek" ? "support" : r.tag === "Operasyon" ? "delivery" : "sales");
    document.getElementById("rapor-sekmeler")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const shared = SAVED_REPORTS.find((r) => r.id === sharing);
  const sharedFigure = shared ? reportFigure(shared.tag, periodStats(shared.period, tickets)) : null;
  const access = (id: string) => shareState[id] ?? { team: true, link: false };
  const setAccess = (id: string, change: Partial<{ team: boolean; link: boolean }>) => setShareState((m) => ({ ...m, [id]: { ...access(id), ...change } }));

  const slides = SAVED_REPORTS.map((r) => {
    const figure = reportFigure(r.tag, periodStats(r.period, tickets));
    return (
      <article key={r.id} className="flex h-full flex-col rounded-xl bg-overlay p-5 shadow-raised">
        <p className="text-micro font-semibold text-muted">
          {r.tag} · {PERIOD_NAMES[r.period]}
        </p>
        <h3 className="mt-1 text-title font-semibold text-strong">{r.title}</h3>
        <p className="mt-1 text-base text-body">{r.body}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-small text-muted">{figure.label}</p>
            <p className="text-base font-semibold text-strong tabular-nums">{figure.value}</p>
          </div>
          <Sparkline title={`${r.title}: ${figure.label} Eğilimi`} values={figure.series} width={110} height={34} />
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Button variant="secondary" size="sm" className="flex-1" onClick={() => openReport(r)}>
            Raporu Aç
            <ArrowUpRight aria-hidden />
          </Button>
          <IconButton icon={Share2} aria-label={`${r.title}: Paylaş`} variant="secondary" size="sm" onClick={() => setSharing(r.id)} />
        </div>
      </article>
    );
  });

  const satis = (
    <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-3">
      {showSkeleton ? null : <SalesMetrics s={s} className="@4xl:col-span-3" />}
      <Well labelledBy="rapor-musteri" className="min-w-0 max-sm:px-2 max-sm:[&>div:first-child]:px-2 @4xl:col-span-2">
        <WellTitle id="rapor-musteri" hint={showSkeleton ? s.window.caption : `${num.format(s.orderCount)} sipariş · ${s.window.caption} · KDV dahil`}>
          Müşteri Bazında Ciro
        </WellTitle>
        {showSkeleton ? (
          <SalesSkeleton />
        ) : (
          <>
            {/* Telefonda Ciro ikinci sütun: sipariş ve pay müşteri adının altına iner, yana kaydırma kalmaz. */}
            <div className="[--sales-min:0px] sm:[--sales-min:35rem] max-sm:[&_:is(th,td):nth-child(n+2):nth-child(-n+4)]:hidden">
              <SalesTable rows={s.byCustomer} total={s.revenue} />
            </div>
            <p className="mt-auto flex justify-between gap-2 px-3 pt-4 text-base font-semibold text-strong">
              <span>Toplam</span>
              <span className="tabular-nums">{tl.format(s.revenue)}</span>
            </p>
          </>
        )}
      </Well>
      <Well labelledBy="rapor-hedef">
        <WellTitle id="rapor-hedef" hint="Kanal dağılımı seçili dönemi, ötekiler bugünü gösterir.">
          Hedefler
        </WellTitle>
        <div className="flex flex-1 flex-col divide-y divide-line-soft [&>*]:flex-auto [&>*]:content-center [&>*]:py-4">
          <Meter
            label="Aylık Ciro Hedefi"
            value={month.revenue}
            max={MONTHLY_TARGET}
            valueText={`${tl.format(month.revenue)} / ${tl.format(MONTHLY_TARGET)}`}
            hint={`Son 30 gün · hedefe ulaşma oranı %${pct(month.revenue, MONTHLY_TARGET, 0)}`}
            inverted
            thresholds={{ warn: 0.4, danger: 0.6 }}
            statusText={{ warn: "Hedefin Gerisinde", danger: "Hedefin Çok Gerisinde" }}
          />
          <SegmentedMeter
            // Kota değil dağılım: "dolu / toplam" yazısı ve "Az Yer Kaldı" uyarısı burada anlamsız.
            className="[&>div:first-child>span:last-child]:hidden"
            warnAt={2}
            label={`Kanal Dağılımı · ${num.format(channelTotal)} sipariş`}
            max={channelTotal}
            format={(n) => `${num.format(n)} sipariş`}
            segments={s.channels.map((c) => ({ label: c.channel, value: c.orders, series: c.series }))}
          />
          <Meter
            label="Ekip Koltukları"
            value={WORKSPACE.seats.used}
            max={WORKSPACE.seats.total}
            valueText={`${WORKSPACE.seats.used} / ${WORKSPACE.seats.total}`}
            hint={`${WORKSPACE.seats.total - WORKSPACE.seats.used} koltuk boş.`}
            thresholds={{ warn: 0.85, danger: 1 }}
            statusText={{ warn: "Bir Koltuk Kaldı", danger: "Koltuk Kalmadı" }}
          />
          <Meter
            label="Dosya Alanı"
            value={WORKSPACE.storage.usedGb}
            max={WORKSPACE.storage.totalGb}
            valueText={`${WORKSPACE.storage.usedGb.toLocaleString("tr-TR")} GB / ${WORKSPACE.storage.totalGb} GB`}
          />
        </div>
      </Well>
      <div className="grid grid-cols-1 gap-4 @4xl:col-span-3 @2xl:grid-cols-2">
        {showSkeleton ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <ChartCard className={CARD} id="rapor-birikim" label="İlk Dört Müşteri · Birikimli Ciro (₺)" value={tl.format(top.reduce((a, r) => a + r.revenue, 0))}>
              <LineChart
                title="İlk Dört Müşterinin Birikimli Cirosu"
                className="[&_.w-9]:whitespace-nowrap"
                height="h-56 lg:h-72"
                labels={s.window.buckets.map((b) => b.label)}
                valueFormat={TL_AXIS}
                series={top.map((r, i) => ({ label: r.customer.name, values: cumulative.map((c) => c[i]), series: ([1, 2, 3, 5] as const)[i] }))}
              />
            </ChartCard>
            <ChartCard className={CARD} id="rapor-harita" label="Müşteri Haritası" value={`${num.format(points.length)} müşteri`}>
              <ScatterChart
                title="Sipariş Sayısına Göre Ortalama Sepet"
                points={points}
                categories={CHANNELS.map((c) => ({ key: c, label: c, series: CHANNEL_SERIES[c] }))}
                x={{ label: "Sipariş Sayısı" }}
                y={{ label: "Ortalama Sepet (₺)", format: TL_AXIS }}
                size={{ label: "Ciro (₺)", format: TL_AXIS }}
                height="h-60"
              />
            </ChartCard>
          </>
        )}
      </div>
      {showSkeleton ? null : (
        <div className="grid grid-cols-1 gap-4 @4xl:col-span-3 @2xl:grid-cols-2">
          <RevenueBridge s={s} />
        </div>
      )}
      <RevenueScenarioWell className="@4xl:col-span-3" />
    </div>
  );

  const destek = (
    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
      {/* Talep Kalitesi raporunun kendisi: aşamalar da ortalama da dönemin talep listesinden. */}
      <Well labelledBy="rapor-akis" className="@2xl:col-span-2">
        <WellTitle id="rapor-akis" hint={`${s.window.caption} · Ortalama ilk yanıt ${num.format(s.quality.avgFirst)} dk`}>
          Talep Kalitesi
        </WellTitle>
        <StageFlow
          title="Talep Kalitesi"
          // En büyük kaybı metin söylüyor ("En çok burada takılıyor"); sütun ve hap ayrıca turuncuya boyanmaz.
          className="[&_.bg-warning]:bg-primary [&_.bg-warning-wash]:bg-surface [&_.bg-warning-wash]:text-strong"
          stages={[
            { label: "Gelen Talep", value: s.quality.total },
            { label: "Yanıtlanan", value: s.quality.answered },
            { label: "Çözülen", value: s.quality.resolved },
            { label: "Memnun Kalan", value: s.quality.satisfied },
          ]}
        />
      </Well>
      <Well labelledBy="rapor-yuk">
        <WellTitle id="rapor-yuk" hint="Açık ve bekleyen talepler, kişi başı en fazla 4.">
          Ekip Yükü
        </WellTitle>
        <ul className="grid flex-1 grid-cols-1 content-between gap-4">
          {openByMember.map(({ m, open }) => (
            <li key={m.id} className="flex items-center gap-3">
              <Avatar name={m.name} size="sm" />
              <Meter
                className="flex-1"
                label={m.name}
                value={open}
                max={4}
                valueText={`${open} / 4`}
                look="ticks"
                ticks={44}
                thresholds={{ warn: 0.75, danger: 1 }}
                statusText={{ warn: "Yoğun", danger: "Çok Yoğun" }}
              />
            </li>
          ))}
        </ul>
      </Well>
      <Well labelledBy="rapor-sss">
        <WellTitle id="rapor-sss" hint={`${num.format(s.ticketCount)} Talep · ${s.window.caption}`}>
          Rapor Notları
        </WellTitle>
        <Accordion variant="well" className="bg-transparent p-0">
          {SUPPORT_NOTES.map((f, i) => (
            <AccordionItem key={f.q} title={f.q} defaultOpen={i === 0} exclusive="rapor-sss">
              {f.a}
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-auto grid grid-cols-1 gap-4 pt-6">
          <Progress label="İlk Yanıt 30 Dakika İçinde" value={pct(s.tickets.filter((t) => (t.firstResponseMin ?? 999) <= 30).length, s.ticketCount, 0)} hint="Hedef %80" size="sm" />
          <Progress label="Çözülen Talepler" value={pct(s.quality.resolved, s.ticketCount, 0)} hint="Kapanan ya da onaylanan" size="sm" />
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-surface px-3 py-2.5 ring-1 ring-inset ring-line-soft">
            <span className="min-w-0">
              <span className="block text-base font-medium text-strong">Kapanış Anketi</span>
              <span className="block text-small text-muted">Çözülen taleplerde müşteri puanı</span>
            </span>
            <Rating value={poll.average} count={poll.count} showValue size="sm" />
          </div>
        </div>
      </Well>
    </div>
  );

  const aktar = (
    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
      <Well labelledBy="rapor-disa">
        <WellTitle id="rapor-disa" hint={`${PERIOD_NAMES[period]} · ${num.format(s.orderCount)} Sipariş`}>
          Dışa Aktar
        </WellTitle>
        <div className="grid grid-cols-1 flex-1 place-items-center gap-4 rounded-lg bg-surface p-6 text-center ring-1 ring-inset ring-line-soft">
          {exporting === "running" ? (
            <LoadingMark size="lg" label="Dosya Hazırlanıyor" showLabel />
          ) : (
            <span aria-hidden className="grid grid-cols-1 size-12 place-items-center rounded-lg bg-surface text-strong [&_svg]:size-5">
              <FileSpreadsheet strokeWidth={1.75} />
            </span>
          )}
          <Progress
            className="w-full"
            label={fileName}
            value={exporting === "done" ? 100 : exporting === "running" ? null : 0}
            hint={exporting === "done" ? (format === "csv" ? "Dosya indirilmeye hazır." : "Örnek uygulamada yalnız CSV iner.") : "Sipariş no, tarih, müşteri, kanal, tutar, durum"}
          />
          {exporting === "done" && format === "csv" ? (
            <Button
              onClick={() => {
                const rows = s.orders.map((o) => [o.id, dayKey(o.date), CUSTOMERS.find((c) => c.id === o.customerId)?.name ?? "", o.channel, o.total, o.status].join(";"));
                downloadCsv(`siparisler-${period}.csv`, ["Sipariş No;Tarih;Müşteri;Kanal;Tutar;Durum", ...rows]);
              }}
            >
              <Download aria-hidden />
              Dosyayı İndir
            </Button>
          ) : null}
          <SplitButton
            variant={exporting === "done" && format === "csv" ? "secondary" : "primary"}
            // Renk bileşenden (vurgu); yalnız biçim kabuğun hap butonuna uyar (pusula.css).
            className="rounded-full shadow-none [&_button:first-of-type]:rounded-l-full [&_button:last-of-type]:rounded-r-full"
            disabled={exporting === "pending" || exporting === "running"}
            icon={exportSpinner ? <Spinner size="sm" tone="current" label={null} /> : null}
            onClick={() => {
              setFormat("csv");
              setExporting("pending");
            }}
            items={[
              { label: "Excel (.xlsx)", icon: <FileSpreadsheet />, onSelect: () => (setFormat("xlsx"), setExporting("pending")) },
              { label: "PDF Özeti", icon: <FileText />, onSelect: () => (setFormat("pdf"), setExporting("pending")) },
            ]}
          >
            {exporting === "pending" ? "Sıraya Alınıyor" : exporting === "done" ? "Yeniden Oluştur" : "CSV Oluştur"}
          </SplitButton>
        </div>
      </Well>
      <Well labelledBy="rapor-ice">
        <WellTitle id="rapor-ice" hint="Eski sistemden sipariş geçmişi; yalnızca CSV ve XLSX.">
          İçe Aktar
        </WellTitle>
        <div className="grid grid-cols-1 flex-1 content-start gap-4">
          <div className="rounded-lg bg-surface p-2 ring-1 ring-inset ring-line-soft">
          <FileDropzone
            label="Sipariş Dosyası Yükle"
            accept={[".csv", ".xlsx", "text/csv"]}
            maxBytes={5 * 1024 * 1024}
            onFiles={(ok) => {
              if (ok[0]) setUpload({ name: ok[0].name, value: 0 });
            }}
          />
          </div>
          {upload ? (
            upload.value >= 100 ? (
              <BannerAlert tone="success" title={`${upload.name} İçe Aktarıldı`} description="Satırlar eşleştirildi; çakışan sipariş numarası yok." announce onDismiss={() => setUpload(null)} />
            ) : (
              <Progress label={`${upload.name} yükleniyor`} value={upload.value} />
            )
          ) : (
            <p className="text-small text-muted">Dosyada sipariş no, tarih, müşteri, kanal ve tutar sütunları olmalı.</p>
          )}
        </div>
      </Well>
    </div>
  );

  const periodSelect = (
    <Select
      label="Dönem"
      hideLabel
      value={period}
      onValueChange={(v) => v && setPeriod(v as Period)}
      items={PERIODS.map((p) => ({ value: p.value, label: PERIOD_NAMES[p.value] }))}
      // Başlık eylemleri tek boy (36 px, dokunmatikte 44): öteki sayfalarla aynı.
      className="w-40 pointer-fine:[&_[role=combobox]]:min-h-9"
    />
  );

  return (
    <div className="flex min-h-full flex-col max-lg:pb-20">
      <PageBar
        title="Raporlar"
        description={`${PERIOD_NAMES[period]} · ${s.window.caption}`}
        actions={<div className="max-lg:hidden">{periodSelect}</div>}
      />
      <div className="grid grid-cols-1 gap-6 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-3">
          <SectionTitle id="rapor-hazir" title="Hazır Raporlar" note="Bir kez kur, her dönem aynı biçimde gelsin" />
          <Carousel label="Hazır Raporlar" slides={slides} />
        </div>

        <Well labelledBy="rapor-ozet">
          <WellTitle id="rapor-ozet" hint="Seçili dönemin sipariş ve talep kayıtlarından; karta basınca ayrıntı açılır.">
            Dönem Özeti
          </WellTitle>
          <PeriodDigest s={s} label={PERIOD_NAMES[period]} loading={showSkeleton} />
        </Well>

        <div id="rapor-sekmeler" className="scroll-mt-4">
          <Tabs
            aria-label="Rapor Türü"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: "sales", label: "Satış", panel: <div className="@container pt-4">{satis}</div> },
              { value: "delivery", label: "Teslimat", panel: <div className="@container pt-4"><DeliveryPanel s={s} /></div> },
              { value: "support", label: "Destek", panel: <div className="@container pt-4">{destek}</div> },
              { value: "export", label: "Dışa ve İçe Aktar", panel: <div className="@container pt-4">{aktar}</div> },
            ]}
          />
        </div>
      </div>

      {/* Phone and tablet: the header scrolls away, so the period and the export stay under the thumb; reading down hides the bar. */}
      <ScrollHideBar className="lg:hidden">
        <div className="[&_[role=combobox]]:border-transparent [&_[role=combobox]]:bg-transparent">{periodSelect}</div>
        <Button
          variant="secondary"
          className="rounded-full whitespace-nowrap"
          onClick={() => {
            setTab("export");
            document.getElementById("rapor-sekmeler")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <Download aria-hidden />
          Dışa Aktar
        </Button>
      </ScrollHideBar>

      <Dialog
        open={Boolean(shared)}
        onOpenChange={(next) => !next && setSharing(null)}
        title="Raporu Paylaş"
        description="Ekiple ya da bağlantıyla; açan kişi aynı dönemi ve aynı sayıları görür."
        footer={
          shared ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setSharing(null);
                  openReport(shared);
                }}
              >
                Raporu Aç
              </Button>
              <Button
                onClick={() => {
                  const a = access(shared.id);
                  setSharing(null);
                  notify({
                    tone: "success",
                    title: "Paylaşım Güncellendi",
                    body: `${shared.title} · ${[a.team && `${WORKSPACE.name} ekibi`, a.link && "bağlantıya sahip herkes"].filter(Boolean).join(" ve ") || "yalnız sen"}`,
                  });
                }}
              >
                Paylaşımı Kaydet
              </Button>
            </>
          ) : null
        }
      >
        {shared && sharedFigure ? (
          <div className="grid gap-5">
            {/* Önizleme: paylaşılan şeyin kendisi, gömük sahnede küçük kart. */}
            <div className="rounded-xl bg-surface px-5 pt-5 ring-1 ring-inset ring-line-soft">
              <article className="rounded-t-xl bg-overlay p-4 shadow-raised ring-1 ring-line">
                <p className="text-micro font-semibold text-muted">
                  {shared.tag} · {PERIOD_NAMES[shared.period]}
                </p>
                <h3 className="mt-1 text-base font-semibold text-strong">{shared.title}</h3>
                <p className="mt-0.5 line-clamp-2 text-small text-body">{shared.body}</p>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="text-small text-muted">
                    {sharedFigure.label} <span className="font-semibold text-strong tabular-nums">{sharedFigure.value}</span>
                  </p>
                  <Sparkline title={`${shared.title}: ${sharedFigure.label} Eğilimi`} values={sharedFigure.series} width={96} height={28} />
                </div>
              </article>
            </div>
            <ShareNote />
            <SharePanel
              link={`https://lidya.pusula.example/r/${shared.id}?donem=${shared.period}`}
              access={[
                {
                  id: "ekip",
                  label: `${WORKSPACE.name} Ekibi`,
                  tag: "Ekip",
                  people: TEAM.map((m) => m.name),
                  checked: access(shared.id).team,
                  onCheckedChange: (team) => setAccess(shared.id, { team }),
                },
                {
                  id: "baglanti",
                  label: "Bağlantıya Sahip Herkes",
                  tag: "Herkese Açık",
                  icon: <Globe />,
                  checked: access(shared.id).link,
                  onCheckedChange: (link) => setAccess(shared.id, { link }),
                },
              ]}
            />
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
