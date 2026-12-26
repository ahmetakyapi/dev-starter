"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Compass, MessagesSquare, PackageCheck, Receipt, Reply, ShoppingBag, Smile, Wallet } from "lucide-react";
import { ActivityRings } from "@/components/ui/activity-rings";
import { Announcement } from "@/components/ui/announcement";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { AreaChart } from "@/components/ui/area-chart";
import { BarList } from "@/components/ui/bar-list";
import { ChartCard, ChartLegend } from "@/components/ui/chart-card";
import { ComboChart } from "@/components/ui/combo-chart";
import { DigitRoll } from "@/components/ui/digit-roll";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { RadarChart } from "@/components/ui/radar-chart";
import { RingChart } from "@/components/ui/ring-chart";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sparkline } from "@/components/ui/sparkline";
import { StageBars } from "@/components/ui/stage-bars";
import { Stat, StatGrid } from "@/components/ui/stat";
import { Tabs } from "@/components/ui/tabs";
import { TrackBarChart } from "@/components/ui/track-bar-chart";
import { InfoTip } from "@/components/ui/tooltip";
import {
  CHANNELS,
  CHANNEL_SERIES,
  DELAYED,
  FIRST_REPLY_GOAL,
  ME,
  MONTHLY_TARGET,
  OUTCOMES,
  PERIODS,
  RADAR_AXES,
  TARGET_SCALE,
  TODAY,
  change,
  longDate,
  num,
  orderDays,
  pct,
  pctOf,
  periodStats,
  tl,
  type Period,
  WEEKDAY_NAMES,
} from "./_data";
import { ProductTour, type TourStep } from "@/components/ui/product-tour";
import { Button } from "@/components/ui/Button";
import { DelayCard } from "./_delay";
import { GoalTicksCard, TicketStackCard, UpcomingCard } from "./_dashboard-extra";
import { RegionCard } from "./_extra-l";
import { OrderImpactCard, PanoOneriCard } from "./_extra-n";
import { OpenTicketsCard } from "./_extra-p";
import { OperationsPanel, ProductShareCard } from "./_extra-t";
import { CARD, IconTile, PageBar, SectionTitle, href, useApp } from "./_ui";
import { cn } from "@/lib/utils";

/**
 * Grafik ekseni: "100 bin". Para biçimi "₺100 B" yazıyor ve B milyar diye
 * okunuyordu; ₺ simgesini `unit` ekler. Listede tutar tam yazılır.
 */
const BIN: Intl.NumberFormatOptions = { compactDisplay: "long", maximumFractionDigits: 0 };
const TL_FULL: Intl.NumberFormatOptions = { style: "currency", currency: "TRY", maximumFractionDigits: 0 };
/** Isı haritası dönemden bağımsız: yarım yıl, iri karelerle iki sütunluk kartı doldurur. */
const HEAT_WEEKS = 26;
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

/**
 * Panonun üstü günün durumu (geciken siparişler, bugünün işleri, dönem
 * özeti); grafikler ve ekip araçları "Ayrıntılar" sekmelerinde. Hepsi alt
 * alta 7.300 px'ti, günün durumu grafiklerin arasında kayboluyordu
 * (22 Aralık 2026).
 */
type Detail = "sales" | "support" | "operations";
const DETAIL_NOTE: Record<Detail, string> = {
  sales: "Ciro, kanal, ürün ve müşteri aynı sipariş listesinden",
  support: "Yanıt süresi, kanal ve çözüm aynı talep listesinden",
  operations: "Teslimat planı, ekip notları ve ay kapanışı",
};

/** Dönem seçici: panonun bütün karolarını ve grafiklerini birlikte değiştirir. */
export function PeriodControl({ size = "md" }: { size?: "sm" | "md" }) {
  const { period, setPeriod } = useApp();
  return (
    <SegmentedControl<Period>
      aria-label="Dönem"
      size={size}
      value={period}
      onValueChange={setPeriod}
      options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
    />
  );
}

/**
 * Ölçü şeridi hücresi: dört ölçü ayrı gri karolar yerine TEK
 * kartın ince çizgiyle bölünmüş hücreleri. Göz dört sayıyı bir satır olarak
 * okur; karşılaştırma kolaylaşır. Altta kesik çizgiyle ayrılmış eğilim ve
 * dönemin kısa adı.
 */
function StatCell({
  icon,
  label,
  value,
  change,
  changeLabel,
  series,
  positiveIsGood,
  trend,
  foot,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  change: number | null;
  changeLabel: string;
  series: readonly number[];
  positiveIsGood?: boolean;
  trend: string;
  foot: string;
}) {
  return (
    <div className="relative flex h-full flex-col gap-4 p-4 sm:p-5">
      <IconTile tone="neutral" className="absolute top-4 right-4 sm:top-5 sm:right-5">{icon}</IconTile>
      <div className="pr-10">
        <StatGrid className="grid-cols-1 sm:grid-cols-1">
          <Stat label={label} value={<DigitRoll value={value} />} change={change} changeLabel={changeLabel} positiveIsGood={positiveIsGood} />
        </StatGrid>
      </div>
      <div className="mt-auto border-t border-dashed border-line pt-3">
        <Sparkline title={trend} values={series} width={240} height={32} className="w-full" />
        <p className="mt-1.5 text-small text-muted">{foot}</p>
      </div>
    </div>
  );
}

const TOUR: readonly TourStep[] = [
  { target: "donem", title: "Dönemi Seç", body: "Hafta, ay ya da yıl: Özet ve Ayrıntılar bu seçime göre hesaplanır." },
  { target: "ozet", title: "Özet", body: "Ciro, sipariş, sepet ve talep; her biri önceki döneme göre değişimiyle." },
  { target: "gecikme", title: "Geciken Siparişler", body: "Söz verilen tarihi geçenler en uzun bekleyenden başlar. Satıra tıkla, talebi aç." },
  { target: 'nav a[href="?view=inbox"]', title: "Gelen Kutusu", body: "Çözülmemiş talepler burada. Birden çok talebi seçip tek seferde işleyebilirsin." },
];

export function PanoPage() {
  const { period, tickets } = useApp();
  const s = useMemo(() => periodStats(period, tickets), [period, tickets]);
  const w = s.window;
  const conversion = pct(s.funnel.orders, s.funnel.visits);
  const q = s.quality;
  const avgScore = Math.round(q.scores.reduce((a, b) => a + b, 0) / q.scores.length);
  const prevAvg = Math.round(s.prevQuality.scores.reduce((a, b) => a + b, 0) / s.prevQuality.scores.length);
  const days = useMemo(() => orderDays(HEAT_WEEKS), []);
  const heatTotal = days.reduce((a, d) => a + d.value, 0);
  // Haftanın gününe göre talep: dönemdeki talepler Pazartesi'den Pazar'a.
  // Haftanın gününe göre ortalama ilk yanıt süresi (dakika): talep SAYISI yığılı kartta (`TicketStackCard`) zaten var, tekrar etme.
  const byWeekday = WEEKDAYS.map((label, i) => {
    const answered = s.tickets.filter((t) => (t.date.getDay() + 6) % 7 === i && t.firstResponseMin !== null);
    return { label, value: answered.length ? Math.round(answered.reduce((a, t) => a + (t.firstResponseMin ?? 0), 0) / answered.length) : 0 };
  });
  const target = Math.round(MONTHLY_TARGET * TARGET_SCALE[period]);
  const fastReplies = s.tickets.filter((t) => (t.firstResponseMin ?? 999) <= 30).length;
  const goals = [
    { label: "Ciro", value: s.revenue, goal: target, unit: "₺", series: 1 },
    { label: "Çözülen Talep", value: q.resolved, goal: s.ticketCount, unit: "talep", series: 2 },
    { label: "30 Dakikada Yanıt", value: pct(fastReplies, s.ticketCount, 0), goal: Math.round(FIRST_REPLY_GOAL * 100), unit: "%", series: 3 },
  ] as const;
  // Birleşik grafikte en çok 10 sütun: 30 günlük dönem üçer günlük dilimlere toplanır (etiket dilimin ilk günü).
  const step = Math.ceil(w.buckets.length / 10);
  const groups = Array.from({ length: Math.ceil(w.buckets.length / step) }, (_, g) => {
    const range = (list: readonly number[]) => list.slice(g * step, g * step + step).reduce((a, v) => a + v, 0);
    return { label: w.buckets[g * step].label, orders: range(s.webOrderSeries), visits: range(s.visitSeries) };
  });

  const [tour, setTour] = useState(false);
  // Açılan sekme bir daha sökülmez (sıralama, seçim kaybolmasın); açılmayan hiç çizilmez.
  const [detail, setDetail] = useState<Detail>("sales");
  const [opened, setOpened] = useState<readonly Detail[]>(["sales"]);

  // Ciro grafiğinin kalıcı işaretleri: dönemin en iyi ve en zayıf dilimi (yılda ay, diğerlerinde gün).
  const grain = period === "yil" ? "Ay" : "Gün";
  const peak = s.revenueSeries.indexOf(Math.max(...s.revenueSeries));
  const dip = s.revenueSeries.indexOf(Math.min(...s.revenueSeries));
  const revenueBands = [
    { from: peak, label: `En İyi ${grain}`, tone: "success" as const },
    ...(dip !== peak ? [{ from: dip, label: `En Zayıf ${grain}`, tone: "danger" as const }] : []),
  ];

  const sales = (
    <div className="@container">
    {/* The sidebar takes its share first: columns follow the room left. Dense: two narrow cards share a row, no holes. */}
    <div className="grid grid-cols-1 gap-3 @2xl:grid-flow-dense @2xl:grid-cols-2 @5xl:grid-cols-3">
      <ChartCard
        id="pano-ciro"
        className={cn(CARD, "@2xl:col-span-2")}
        label="Ciro"
        value={tl.format(s.revenue)}
        change={s.revenueChange}
        changeLabel={w.prevLabel}
        action={
          <InfoTip label="Ciro Nasıl Hesaplanır">
            Dönemdeki bütün siparişlerin KDV dahil toplamı. Müşteriye göre listenin toplamı da budur.
          </InfoTip>
        }
        footer={
          <ChartLegend
            className="px-1 pb-1"
            items={[
              { label: "Bu Dönem", value: s.revenue, series: 1, unit: "₺" },
              { label: "Önceki Dönem", value: s.prevRevenue, series: 2, unit: "₺" },
            ]}
          />
        }
      >
        <AreaChart
          title="Ciro"
          unit="₺"
          bands={revenueBands}
          labels={w.buckets.map((b) => b.label)}
          valueFormat={BIN}
          series={[
            { label: "Bu Dönem", values: s.revenueSeries, series: 1 },
            { label: "Önceki Dönem", values: s.prevRevenueSeries, series: 2, dashed: true },
          ]}
        />
      </ChartCard>

      <ChartCard
        className={CARD}
        id="pano-kanal"
        label="Kanala Göre Sipariş"
        value={num.format(s.orderCount)}
        change={s.orderChange}
        changeLabel={w.prevLabel}
        footer={
          <ChartLegend
            columns={3}
            className="grid-cols-3 px-1 pb-1 [&>div]:px-2 max-sm:grid-cols-2"
            items={s.channels.map((c) => ({ label: c.channel, value: c.orders, series: c.series }))}
          />
        }
      >
        <GaugeChart title="Kanala Göre Sipariş" parts={s.channels.map((c) => ({ label: c.channel, value: c.orders, series: c.series }))} />
      </ChartCard>

      <ChartCard
        id="pano-akis"
        className={cn(CARD, "@2xl:col-span-2")}
        label="Kanaldan Sonuca Sipariş"
        value={num.format(s.orderCount)}
        change={s.orderChange}
        changeLabel={w.prevLabel}
      >
        <SankeyChart
          title="Kanaldan Sonuca Sipariş"
          unit="sipariş"
          sources={CHANNELS.filter((c) => s.flows.some((f) => f.source === c)).map((c) => ({ id: c, label: c, series: CHANNEL_SERIES[c] }))}
          targets={OUTCOMES.filter((o) => s.flows.some((f) => f.target === o)).map((o) => ({ id: o, label: o }))}
          links={s.flows}
        />
      </ChartCard>

      <ChartCard className={CARD} id="pano-musteri" label="Müşteriye Göre Ciro" value={tl.format(s.revenue)} change={s.revenueChange} changeLabel={w.prevLabel}>
        <BarList
          title="Müşteriye Göre Ciro"
          columns={["Müşteri", "Ciro"]}
          valueFormat={TL_FULL}
          items={s.byCustomer.map((r) => ({ label: r.customer.name, value: r.revenue }))}
        />
      </ChartCard>

      <ChartCard
        className={CARD}
        id="pano-huni"
        label="Web Mağaza Hunisi · Ziyaretten Siparişe"
        value={`%${conversion.toLocaleString("tr-TR")}`}
        change={Math.round((conversion - pct(s.prevFunnel.orders, s.prevFunnel.visits)) * 10) / 10}
        changeLabel={`puan, ${w.prevLabel}`}
      >
        <FunnelChart
          title="Web Mağaza Hunisi"
          stages={[
            { label: "Ziyaret", value: s.funnel.visits },
            { label: "Ürün İnceleme", value: s.funnel.views },
            { label: "Sepet", value: s.funnel.carts },
            { label: "Sipariş", value: s.funnel.orders },
          ]}
        />
      </ChartCard>

      <ChartCard
        id="pano-ritim"
        className={cn(CARD, "@2xl:col-span-2")}
        label={`Günlük Sipariş · Son ${HEAT_WEEKS} Hafta`}
        value={num.format(heatTotal)}
      >
        <Heatmap title={`Günlük Sipariş, Son ${HEAT_WEEKS} Hafta`} data={days} weeks={HEAT_WEEKS} unit="sipariş" levels={[2, 4, 6]} cell="lg" />
      </ChartCard>

      <ChartCard
        id="pano-donusum"
        className={cn(CARD, "@2xl:col-span-2")}
        label="Web Mağaza Siparişi ve Dönüşüm"
        value={num.format(s.funnel.orders)}
        change={change(s.funnel.orders, s.prevFunnel.orders)}
        changeLabel={w.prevLabel}
        action={
          <InfoTip label="Dönüşüm Nasıl Hesaplanır">
            Web mağazadan gelen sipariş bölü ziyaret (30 günlük dönemde üçer gün). Telefon ve bayi siparişleri sayılmaz; dönemin toplamı Web Mağaza Hunisi'ndeki orandır.
          </InfoTip>
        }
      >
        <ComboChart
          title="Web Mağaza Siparişi ve Dönüşüm Oranı"
          height="h-56 lg:h-96"
          labels={groups.map((g) => g.label)}
          bars={{ label: step > 1 ? `Sipariş (${step} ${period === "yil" ? "Ay" : "Gün"})` : "Sipariş", values: groups.map((g) => g.orders), series: 1, unit: "sipariş" }}
          line={{ label: "Dönüşüm", values: groups.map((g) => (g.visits ? g.orders / g.visits : 0)), series: 4, format: { style: "percent", maximumFractionDigits: 1 } }}
        />
      </ChartCard>

      <ChartCard
        className={CARD}
        id="pano-hedef"
        label="Dönem Hedefleri"
        value={`${goals.filter((g) => g.value >= g.goal).length} / ${goals.length} tuttu`}
        action={
          <InfoTip label="Hedefler Nereden Gelir">
            Ciro hedefi aylık {tl.format(MONTHLY_TARGET)}, döneme oranlanır. Taleplerin hepsi çözülmeli, yüzde {FIRST_REPLY_GOAL * 100}'i yarım saatte yanıtlanmalı.
          </InfoTip>
        }
      >
        <ActivityRings title="Dönem Hedefleri" rings={goals} layout="stack" thickness={13} />
      </ChartCard>

      <RegionCard s={s} className="@2xl:col-span-2" />
      <div className="flex flex-col gap-3">
        <ProductShareCard s={s} className="flex-1" />
        <OrderImpactCard s={s} />
      </div>
    </div>
    </div>
  );

  const support = (
    <div className="@container">
    <div className="grid grid-cols-1 gap-3 @2xl:grid-flow-dense @2xl:grid-cols-2 @5xl:grid-cols-6">
      <ChartCard
        className={cn(CARD, "@5xl:col-span-2")}
        id="pano-talep-kanal"
        label="Talep Kanalları"
        value={num.format(s.ticketCount)}
        footer={<ChartLegend className="px-1 pb-1" items={s.ticketChannels.map((c) => ({ label: c.channel, value: c.count, series: c.series }))} />}
      >
        <RingChart title="Talep Kanalları" rings={s.ticketChannels.map((c) => ({ label: c.channel, value: c.count, series: c.series }))} className="max-w-52">
          <div>
            <p className="text-heading font-semibold text-strong tabular-nums">{num.format(s.ticketCount)}</p>
            <p className="text-small text-muted">talep</p>
          </div>
        </RingChart>
      </ChartCard>

      <ChartCard
        className={cn(CARD, "@5xl:col-span-2")}
        id="pano-kalite"
        label="Destek Kalitesi"
        value={`${avgScore} puan`}
        change={pct(avgScore - prevAvg, prevAvg)}
        changeLabel={w.prevLabel}
        footer={
          <ChartLegend
            className="px-1 pb-1"
            items={[
              { label: "Bu Dönem", value: avgScore, series: 1, unit: "ort." },
              { label: "Önceki Dönem", value: prevAvg, series: 2, unit: "ort." },
            ]}
          />
        }
      >
        <RadarChart
          title="Destek Kalitesi"
          unit="puan"
          axes={RADAR_AXES}
          series={[
            { label: "Bu Dönem", values: q.scores, series: 1 },
            { label: "Önceki Dönem", values: s.prevQuality.scores, series: 2 },
          ]}
        />
      </ChartCard>

      <ChartCard
        className={cn(CARD, "@5xl:col-span-2")}
        id="pano-gun"
        label="Haftanın Gününe Göre İlk Yanıt"
        value={`${WEEKDAY_NAMES[byWeekday.reduce((best, d, i) => (d.value > byWeekday[best].value ? i : best), 0)]} En Yavaş`}
      >
        <TrackBarChart title="Haftanın Gününe Göre Ortalama İlk Yanıt Süresi (Dakika)" data={byWeekday} series={1} height="h-44 lg:h-80" format={(v) => `${v} dk`} threshold={{ value: 30, label: "Hedef" }} />
      </ChartCard>

      <TicketStackCard s={s} className="@2xl:col-span-2 @5xl:col-span-4" />
      <GoalTicksCard s={s} className="@5xl:col-span-2" />

      <ChartCard
        id="pano-asama"
        className={cn(CARD, "lg:col-span-6")}
        label="Talep Akışı"
        value={`%${pct(q.resolved, s.ticketCount).toLocaleString("tr-TR")} çözüldü`}
        change={pct(q.resolved, s.ticketCount) - pct(s.prevQuality.resolved, s.prevQuality.total)}
        changeLabel={`puan, ${w.prevLabel}`}
      >
        <StageBars
          title="Talep Akışı"
          stages={[
            { label: "Gelen", value: s.ticketCount, icon: <MessagesSquare />, note: "Bütün kanallardan" },
            { label: "Yanıtlanan", value: q.answered, icon: <Reply />, note: `Ortalama ilk yanıt ${q.avgFirst} dakika` },
            { label: "Çözülen", value: q.resolved, icon: <PackageCheck />, note: "Kapatılan ya da müşterinin onayladığı" },
            { label: "Memnun Kalan", value: q.satisfied, icon: <Smile />, note: "Kapanış anketinde 4 ya da 5 yıldız" },
          ]}
        />
      </ChartCard>
      <PanoOneriCard s={s} className="lg:col-span-6" />
    </div>
    </div>
  );

  return (
    <div className="flex min-h-full flex-col">
      <PageBar
        title="Pano"
        description={`Günaydın ${ME.name.split(" ")[0]} · ${longDate.format(TODAY)}`}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" className="group" onClick={() => setTour(true)}>
              <AnimatedIcon icon={Compass} motion="wiggle" />
              Tanıtım Turu
            </Button>
            <span data-tour="donem">
              <PeriodControl />
            </span>
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-6 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-3">
          <Announcement href={href("assistant")} tag="Yeni">
            Asistan Gecikme E-postası Yazıyor
          </Announcement>
          {DELAYED.length ? <DelayCard /> : null}
        </div>

        <section aria-labelledby="pano-bugun" className="grid grid-cols-1 gap-3">
          <SectionTitle id="pano-bugun" title="Bugün" note={longDate.format(TODAY)} />
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            <OpenTicketsCard />
            <UpcomingCard />
          </div>
        </section>

        <section aria-labelledby="pano-ozet" data-tour="ozet" className="grid grid-cols-1 gap-3">
          <SectionTitle id="pano-ozet" title="Özet" note={`${w.label} · ${w.caption}`} />
          <div className="pusula-strip grid grid-cols-1 overflow-hidden rounded-xl bg-overlay shadow-raised ring-1 ring-line sm:grid-cols-2 xl:grid-cols-4">
            <StatCell icon={<Wallet />} label="Ciro" value={tl.format(s.revenue)} change={s.revenueChange} changeLabel={s.window.prevLabel} series={s.revenueSeries} trend={`${w.label} ciro eğilimi`} foot={`Hedefin ${pctOf(pct(s.revenue, target, 0))} · ${tl.format(target)}`} />
            <StatCell icon={<ShoppingBag />} label="Sipariş" value={num.format(s.orderCount)} change={s.orderChange} changeLabel={s.window.prevLabel} series={s.orderSeries} trend={`${w.label} sipariş eğilimi`} foot={`Web mağaza dönüşümü %${conversion.toLocaleString("tr-TR")}`} />
            <StatCell icon={<Receipt />} label="Ortalama Sepet" value={tl.format(s.basket)} change={s.basketChange} changeLabel={s.window.prevLabel} series={s.basketSeries.filter((v) => v > 0)} trend={`${w.label} ortalama sepet eğilimi`} foot={`${num.format(s.orderCount)} siparişin ortalaması`} />
            <StatCell icon={<MessagesSquare />} label="Gelen Talep" value={num.format(s.ticketCount)} change={s.ticketChange} changeLabel={s.window.prevLabel} series={s.ticketSeries} positiveIsGood={false} trend={`${w.label} talep eğilimi`} foot={`${pctOf(pct(q.resolved, s.ticketCount, 0))} çözüldü`} />
          </div>
        </section>

        <section aria-labelledby="pano-ayrinti" className="grid grid-cols-1 gap-3">
          <SectionTitle id="pano-ayrinti" title="Ayrıntılar" note={DETAIL_NOTE[detail]} />
          <Tabs
            aria-label="Pano Ayrıntıları"
            value={detail}
            onValueChange={(next) => {
              setDetail(next as Detail);
              setOpened((list) => (list.includes(next as Detail) ? list : [...list, next as Detail]));
            }}
            items={[
              { value: "sales", label: "Satış", panel: sales },
              { value: "support", label: "Destek", panel: opened.includes("support") ? support : null },
              { value: "operations", label: "Operasyon", panel: opened.includes("operations") ? <OperationsPanel /> : null },
            ]}
          />
        </section>
      </div>
      <ProductTour label="Pano Turu" open={tour} onOpenChange={setTour} steps={TOUR} />
    </div>
  );
}
