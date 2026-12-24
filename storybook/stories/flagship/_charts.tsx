"use client";

import { ArrowUpRight, Coffee, CreditCard, Repeat, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import { ActivityRings } from "@/components/ui/activity-rings";
import { AreaChart } from "@/components/ui/area-chart";
import { BarList } from "@/components/ui/bar-list";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { ChartCard, ChartLegend } from "@/components/ui/chart-card";
import { ComboChart } from "@/components/ui/combo-chart";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { LineChart } from "@/components/ui/line-chart";
import { RadarChart } from "@/components/ui/radar-chart";
import { RegionMap } from "@/components/ui/region-map";
import { RingChart } from "@/components/ui/ring-chart";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { ScatterChart } from "@/components/ui/scatter-chart";
import { PathGraph } from "@/components/ui/path-graph";
import { StackedBarChart } from "@/components/ui/stacked-bar-chart";
import { StageBars } from "@/components/ui/stage-bars";
import { StageFlow } from "@/components/ui/stage-flow";
import { ForecastChart } from "@/components/ui/forecast-chart";
import { TrackBarChart } from "@/components/ui/track-bar-chart";
import { TreemapChart } from "@/components/ui/treemap-chart";
import { BudgetBars } from "@/components/ui/budget-bars";
import { MetricTabs } from "@/components/ui/metric-tabs";
import { DataLandscape } from "@/components/ui/data-landscape";
import { WaffleChart } from "@/components/ui/waffle-chart";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { cn } from "@/lib/utils";
import { MAP_SHAPES, MAP_VIEWBOX } from "../kuzeyova/_map";
import { href } from "../_lib/href";
import { PAGE_OF } from "./_coverage";
import {
  CATEGORIES,
  CHANNELS,
  CHANNEL_MONTHLY,
  CHANNEL_REVENUE,
  CONVERSION,
  CONVERSION_GAIN,
  CUPPING,
  CUPPING_AXES,
  DAYS,
  DAYS_TOTAL,
  FLOWS,
  MONTHS,
  OCTOBER_GOALS,
  PLANS,
  PRICE_CATEGORIES,
  PRICE_SCORE,
  REVENUE_BEFORE,
  REVENUE_BRIDGE,
  REVENUE_CHANGE,
  REVENUE_NOW,
  REVENUE_PREV,
  REVENUE_TOTAL,
  ROAST_PREV,
  ROAST_TOTAL,
  ROAST_WEEK,
  SUBSCRIBERS,
  SUB_FUNNEL,
  SUB_GROWTH,
  TOP_PRODUCTS,
  WEB_FUNNEL,
  WEB_MONTHS,
  change,
  cuppingAverage,
  fromK,
  num,
  sum,
} from "./_data";

/** Birikimli toplam: her ay öncekilerin üstüne biner. */
const runningTotal = (values: readonly number[]) => values.map((_, i) => values.slice(0, i + 1).reduce((total, value) => total + value, 0));

/** Çiğ kahve endeksi, Ekim 2026 iş günleri (ÖRNEK). */
const CANDLES = [
  { date: "2026-10-19", open: 212.4, high: 215.1, low: 210.8, close: 214.6, volume: 3120 },
  { date: "2026-10-20", open: 214.6, high: 218.2, low: 213.9, close: 217.4, volume: 4010 },
  { date: "2026-10-21", open: 217.4, high: 219.0, low: 214.2, close: 215.1, volume: 3580 },
  { date: "2026-10-22", open: 215.1, high: 216.3, low: 209.7, close: 210.9, volume: 5260 },
  { date: "2026-10-23", open: 210.9, high: 213.8, low: 209.9, close: 213.2, volume: 2940 },
  { date: "2026-10-26", open: 213.2, high: 217.7, low: 212.6, close: 216.8, volume: 3770 },
  { date: "2026-10-27", open: 216.8, high: 220.4, low: 216.1, close: 219.5, volume: 4480 },
  { date: "2026-10-28", open: 219.5, high: 220.1, low: 215.3, close: 216.2, volume: 3910 },
  { date: "2026-10-30", open: 216.2, high: 218.9, low: 215.8, close: 218.1, volume: 3300 },
];

/** Kartın sağ üstünde dosya adı: panoda hangi bileşenin ne olduğu okunsun. Kapsam dizini buraya bağlanır. */
function FileTag({ file }: { file: string }) {
  const page = PAGE_OF[file];
  const cls = "rounded-full bg-overlay px-2.5 py-1 font-mono text-micro text-muted shadow-raised";
  if (!page) return <code className={cls}>{file}</code>;
  return (
    <a
      href={href(`${page}--docs`)}
      target="_top"
      aria-label={`${file} bileşeninin sayfasını aç`}
      className={cn(cls, "relative inline-flex items-center gap-1 transition-colors before:absolute before:-inset-y-2.5 before:inset-x-0 hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none")}
    >
      <code>{file}</code>
      <ArrowUpRight aria-hidden className="size-3" />
    </a>
  );
}

/** Pano hücresi: ChartCard hücreyi doldurur, yan yana kartlar eşit boy. */
/* Gösterge sekmelerinin öteki üç çizgisi (Ciro `_data`dan); toplam 8.412 sipariş. */
const ORDERS_NOW = [612, 748, 590, 577, 661, 688, 725, 712, 690, 718, 809, 882];
const BASKET_NOW = [428, 425, 409, 409, 415, 420, 421, 416, 412, 419, 418, 410];
const RETURNS_NOW = [2.6, 2.9, 2.5, 2.4, 2.2, 2.1, 2.0, 2.0, 1.9, 1.9, 1.8, 1.8];

function Tile({ file, className, children }: { file: string; className?: string; children: ReactNode }) {
  return (
    <div id={`b-${file}`} className={cn("flex min-w-0 scroll-mt-24 flex-col *:flex-1", className)}>
      {children}
    </div>
  );
}

const SUB_ICONS = [<ShoppingBag key="a" />, <Repeat key="b" />, <CreditCard key="c" />, <Coffee key="d" />];

export function Dashboard() {
  const total = sum(CHANNEL_REVENUE.map((c) => c.value));
  const topTotal = sum(TOP_PRODUCTS.map((p) => p.value));
  const [first, second] = CUPPING;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
      <Tile file="area-chart" className="md:col-span-2 lg:col-span-8">
        <ChartCard
          id="g-ciro"
          label="Ciro · Son 12 Ay"
          value={fromK(REVENUE_TOTAL)}
          change={REVENUE_CHANGE}
          changeLabel="önceki 12 aya göre"
          action={<FileTag file="area-chart" />}
          footer={
            <ChartLegend
              className="px-1 pb-1"
              items={[
                { label: "Son 12 Ay", value: REVENUE_TOTAL, series: 2, unit: "bin ₺" },
                { label: "Önceki 12 Ay", value: sum(REVENUE_BEFORE), series: 4, unit: "bin ₺" },
              ]}
            />
          }
        >
          <AreaChart
            title="Aylık Ciro"
            labels={MONTHS}
            unit="bin ₺"
            series={[
              { label: "Son 12 Ay", values: REVENUE_NOW, series: 2 },
              { label: "Önceki 12 Ay", values: REVENUE_BEFORE, series: 4 },
            ]}
          />
        </ChartCard>
      </Tile>

      <Tile file="gauge-chart" className="lg:col-span-4">
        <ChartCard
          id="g-kanal"
          label="Kanal Payı"
          value={fromK(total)}
          action={<FileTag file="gauge-chart" />}
          footer={<ChartLegend columns={3} className="px-1 pb-1" items={CHANNEL_REVENUE.map((c) => ({ label: c.label, value: c.value, series: c.series }))} />}
        >
          <GaugeChart title="Kanala Göre Ciro" parts={CHANNEL_REVENUE.map((c) => ({ label: c.label, value: c.value, series: c.series }))} />
        </ChartCard>
      </Tile>

      <Tile file="sankey-chart" className="lg:col-span-7">
        <ChartCard id="g-akis" label="Kanaldan Ürün Grubuna" value={fromK(total)} action={<FileTag file="sankey-chart" />}>
          <SankeyChart
            title="Kanaldan Ürün Grubuna Ciro"
            unit="bin ₺"
            sources={CHANNELS.map((c) => ({ id: c.id, label: c.label, series: c.series }))}
            targets={CATEGORIES.map((c) => ({ id: c.id, label: c.label }))}
            links={FLOWS}
          />
        </ChartCard>
      </Tile>

      <Tile file="bar-list" className="lg:col-span-5">
        <ChartCard id="g-urun" label="En Çok Satanlar · 30 Gün" value={`${num.format(topTotal)} paket`} change={8.2} changeLabel="önceki 30 güne göre" action={<FileTag file="bar-list" />}>
          <BarList title="En Çok Satan Ürünler" columns={["Ürün", "Paket"]} items={TOP_PRODUCTS} />
        </ChartCard>
      </Tile>

      <Tile file="funnel-chart" className="lg:col-span-4">
        <ChartCard id="g-huni" label="Web Hunisi · Ekim" value={`%${CONVERSION.toLocaleString("tr-TR")}`} change={CONVERSION_GAIN} changeLabel="puan, Eylül'e göre" action={<FileTag file="funnel-chart" />}>
          <FunnelChart title="Web Mağaza Hunisi" stages={WEB_FUNNEL} />
        </ChartCard>
      </Tile>

      <Tile file="stage-bars" className="lg:col-span-4">
        <ChartCard id="g-abone" label="Abonelik Hunisi" value={`${num.format(SUBSCRIBERS)} abone`} change={SUB_GROWTH} changeLabel="Eylül'e göre" action={<FileTag file="stage-bars" />}>
          <StageBars title="Abonelik Hunisi" stages={SUB_FUNNEL.map((s, i) => ({ label: s.label, value: s.value, icon: SUB_ICONS[i] }))} />
        </ChartCard>
      </Tile>

      <Tile file="ring-chart" className="lg:col-span-4">
        <ChartCard
          id="g-plan"
          label="Abonelik Planları"
          value={`${num.format(SUBSCRIBERS)} abone`}
          action={<FileTag file="ring-chart" />}
          footer={<ChartLegend columns={3} className="px-1 pb-1" items={PLANS.map((p) => ({ label: p.label, value: p.value, series: p.series }))} />}
        >
          <RingChart title="Abonelik Planları" rings={PLANS} className="max-w-52">
            <div>
              <p className="text-heading font-semibold text-strong tabular-nums">{num.format(SUBSCRIBERS)}</p>
              <p className="text-small text-muted">aktif abone</p>
            </div>
          </RingChart>
        </ChartCard>
      </Tile>

      <Tile file="stage-flow" className="md:col-span-2 lg:col-span-12">
        <ChartCard id="g-kavrum-hatti" label="Kavrum Hattı · Bu Hafta" value="340 teslim" action={<FileTag file="stage-flow" />}>
          <StageFlow
            title="Kavrum Hattı"
            stages={[
              { label: "Sipariş", value: 412 },
              { label: "Kavrum", value: 398 },
              { label: "Paketleme", value: 361 },
              { label: "Kargo", value: 352 },
              { label: "Teslim", value: 340 },
            ]}
          />
        </ChartCard>
      </Tile>

      <Tile file="heatmap" className="md:col-span-2 lg:col-span-6">
        <ChartCard id="g-ritim" label="Web Siparişi · 26 Hafta" value={`${num.format(DAYS_TOTAL)} sipariş`} action={<FileTag file="heatmap" />}>
          <Heatmap title="Günlük Web Siparişi" data={DAYS} levels={[26, 38, 48]} />
        </ChartCard>
      </Tile>

      <Tile file="radar-chart" className="lg:col-span-3">
        <ChartCard
          id="g-tadim"
          label="Tadım Profili"
          value={`${cuppingAverage(first.values)} puan`}
          action={<FileTag file="radar-chart" />}
          footer={
            <ChartLegend
              className="px-1 pb-1"
              items={[
                { label: "Yirgacheffe", value: cuppingAverage(first.values), series: first.series, unit: "ort." },
                { label: "Cerrado", value: cuppingAverage(second.values), series: second.series, unit: "ort." },
              ]}
            />
          }
        >
          <RadarChart title="Tadım Profili" unit="puan" axes={CUPPING_AXES} series={CUPPING} />
        </ChartCard>
      </Tile>

      <Tile file="track-bar-chart" className="lg:col-span-3">
        <ChartCard id="g-kavrum" label="Haftalık Kavrulan Kahve" value={`${num.format(ROAST_TOTAL)} kg`} change={change(ROAST_TOTAL, ROAST_PREV)} changeLabel="önceki haftaya göre" action={<FileTag file="track-bar-chart" />}>
          <TrackBarChart title="Geçen Hafta Kavrulan Kahve" data={ROAST_WEEK} series={3} threshold={{ value: 60, label: "Günlük Hedef" }} format={(v) => `${num.format(v)} kg`} height="h-40" />
        </ChartCard>
      </Tile>

      <Tile file="line-chart" className="md:col-span-2 lg:col-span-8">
        <ChartCard
          id="g-kanal-ay"
          label="Kanala Göre Ciro · Son 12 Ay"
          value={fromK(REVENUE_TOTAL)}
          change={REVENUE_CHANGE}
          changeLabel="önceki 12 aya göre"
          action={<FileTag file="line-chart" />}
        >
          <LineChart
            title="Kanala Göre Aylık Ciro"
            labels={MONTHS}
            unit="bin ₺"
            markers
            series={CHANNELS.map((c, i) => ({ label: c.label, values: CHANNEL_MONTHLY[i], series: c.series }))}
          />
        </ChartCard>
      </Tile>

      <Tile file="activity-rings" className="md:col-span-2 lg:col-span-4">
        <ChartCard
          id="g-hedef"
          label="Ekim Hedefleri"
          value={`${OCTOBER_GOALS.filter((g) => g.value >= g.goal).length} / ${OCTOBER_GOALS.length} tuttu`}
          action={<FileTag file="activity-rings" />}
        >
          <ActivityRings title="Ekim Hedefleri" rings={OCTOBER_GOALS} layout="stack" thickness={13} />
        </ChartCard>
      </Tile>

      <Tile file="combo-chart" className="lg:col-span-6">
        <ChartCard
          id="g-web-ay"
          label="Web Siparişi ve Dönüşüm · Ekim"
          value={`${num.format(WEB_MONTHS[4].orders)} sipariş`}
          change={change(WEB_MONTHS[4].orders, WEB_MONTHS[3].orders)}
          changeLabel="Eylül'e göre"
          action={<FileTag file="combo-chart" />}
        >
          <ComboChart
            title="Aylık Web Siparişi ve Dönüşüm Oranı"
            labels={WEB_MONTHS.map((m) => m.label)}
            bars={{ label: "Web Siparişi", values: WEB_MONTHS.map((m) => m.orders), series: 2, unit: "sipariş" }}
            line={{ label: "Dönüşüm", values: WEB_MONTHS.map((m) => m.rate), series: 4, format: { style: "percent", maximumFractionDigits: 1 } }}
          />
        </ChartCard>
      </Tile>

      <Tile file="scatter-chart" className="lg:col-span-6">
        <ChartCard
          id="g-fiyat"
          label="Fiyat ve Tadım Puanı · 30 Gün"
          value={`${PRICE_SCORE.length} kahve`}
          action={<FileTag file="scatter-chart" />}
        >
          <ScatterChart
            title="Kilo Fiyatına Göre Tadım Puanı"
            points={PRICE_SCORE}
            categories={PRICE_CATEGORIES}
            x={{ label: "Kilo Fiyatı", format: { style: "currency", currency: "TRY", maximumFractionDigits: 0 } }}
            y={{ label: "Tadım Puanı", unit: "puan" }}
            size={{ label: "Satılan Paket", unit: "paket" }}
            zero={false}
            height="h-56"
          />
        </ChartCard>
      </Tile>

      <Tile file="stacked-bar-chart" className="lg:col-span-6">
        <ChartCard
          id="g-kanal-yigin"
          label="Kanala Göre Ciro · Son 6 Ay"
          value={fromK(sum(CHANNEL_MONTHLY.map((m) => sum(m.slice(-6)))))}
          action={<FileTag file="stacked-bar-chart" />}
        >
          <StackedBarChart
            title="Aylık Ciro, Kanallara Yığılı"
            data={MONTHS.slice(-6).map((label, i) => ({ label, values: CHANNEL_MONTHLY.map((m) => m.slice(-6)[i]) }))}
            series={CHANNELS.map((c) => ({ name: c.label, color: c.series }))}
            highlight={5}
            unit=" bin ₺"
            height="h-48"
          />
        </ChartCard>
      </Tile>

      <Tile file="path-graph" className="lg:col-span-6">
        <ChartCard id="g-cikis-yolu" label="Kasım Harmanı Çıkış Yolu" value="9 Kasım" action={<FileTag file="path-graph" />}>
          <PathGraph
            label="Kasım Harmanı Çıkış Yolu"
            hideLegend
            start={{ title: "Bugün", meta: "2 Kas" }}
            columns={[
              { id: "hazirlik", label: "Hazırlık", nodes: [{ id: "giris", title: "Çuval girişi", meta: "2g · 4 Kas", critical: true, after: [] }, { id: "etiket", title: "Etiket baskısı", meta: "1g · 4 Kas", after: [] }] },
              { id: "kavrum", label: "Kavrum", nodes: [{ id: "lot", title: "Lot 47 kavrumu", meta: "1g · 5 Kas", critical: true, after: ["giris"] }, { id: "tadim", title: "Tadım testi", meta: "1g · 6 Kas", after: ["giris"] }] },
              { id: "paket", label: "Paket", nodes: [{ id: "paketleme", title: "Paketleme", meta: "2g · 7 Kas", critical: true, after: ["lot", "etiket", "tadim"] }] },
            ]}
            goal={{ title: "Satışta", meta: "9 Kas", after: ["paketleme"] }}
          />
        </ChartCard>
      </Tile>

      <Tile file="forecast-chart" className="lg:col-span-6">
        <ChartCard id="g-tahmin" label="Ciro Tahmini · Kasım, Aralık, Ocak" value="3 Ay" action={<FileTag file="forecast-chart" />}>
          <ForecastChart
            title="Ciro Tahmini"
            labels={[...MONTHS.slice(3), "Kas", "Ara", "Oca"]}
            actual={[...REVENUE_NOW.slice(3), null, null, null]}
            current={[null, null, null, null, null, null, null, null, REVENUE_NOW[11], 366, 372, 381]}
            withChanges={[null, null, null, null, null, null, null, null, REVENUE_NOW[11], 377, 394, 412]}
            range={{ low: [null, null, null, null, null, null, null, null, REVENUE_NOW[11], 350, 347, 344], high: [null, null, null, null, null, null, null, null, REVENUE_NOW[11], 382, 402, 418] }}
            target={{ value: 400, label: "Hedef" }}
            actualUntil={8}
            format={(v) => `₺${num.format(v)} bin`}
          />
        </ChartCard>
      </Tile>

      <Tile file="region-map" className="lg:col-span-6">
        <ChartCard id="g-bolge-haritasi" label="Teslimat Bölgesine Göre Sipariş" value="Marmara önde" action={<FileTag file="region-map" />}>
          <RegionMap
            title="Teslimat Bölgesine Göre Sipariş"
            viewBox={MAP_VIEWBOX}
            legend={["Az sipariş", "Çok sipariş"]}
            format={(v) => `${v} sipariş`}
            regions={[
              { id: "marmara", label: "Marmara", value: 118, shape: "yayla" },
              { id: "ege", label: "Ege", value: 74, shape: "vadi" },
              { id: "akdeniz", label: "Akdeniz", value: 41, shape: "kiyi" },
              { id: "ic", label: "İç Anadolu", value: 52, shape: "merkez" },
              { id: "karadeniz", label: "Karadeniz", value: 23, shape: "ova" },
            ].map(({ shape, ...r }) => ({ ...r, path: MAP_SHAPES.find((m) => m.id === shape)!.path, at: MAP_SHAPES.find((m) => m.id === shape)!.at }))}
          />
        </ChartCard>
      </Tile>

      <Tile file="candlestick-chart" className="lg:col-span-6">
        <ChartCard id="g-endeks" label="Çiğ Kahve Endeksi · Son 9 İş Günü" value="218,1 puan" action={<FileTag file="candlestick-chart" />}>
          <CandlestickChart title="Çiğ Kahve Endeksi" unit="puan" volumeUnit="lot" data={CANDLES} className="w-full" />
        </ChartCard>
      </Tile>

      <Tile file="treemap-chart" className="lg:col-span-6">
        <ChartCard id="g-dagilim" label="Ürün Grubuna Göre Ciro · Son 12 Ay" value={fromK(REVENUE_TOTAL)} action={<FileTag file="treemap-chart" />}>
          <TreemapChart
            title="Ürün Grubuna Göre Ciro"
            unit="bin ₺"
            className="w-full"
            items={CATEGORIES.map((c) => ({ label: c.label, value: sum(FLOWS.filter((f) => f.target === c.id).map((f) => f.value)) }))}
          />
        </ChartCard>
      </Tile>

      <Tile file="waterfall-chart" className="lg:col-span-6">
        <ChartCard id="g-kopru" label="Ciro Köprüsü · Kanal Kanal" value={fromK(REVENUE_TOTAL)} change={REVENUE_CHANGE} changeLabel="önceki 12 aya göre" action={<FileTag file="waterfall-chart" />}>
          <WaterfallChart
            title="Önceki 12 aydan son 12 aya ciro, bin ₺"
            start={{ label: "Önceki 12 Ay", value: REVENUE_PREV }}
            steps={REVENUE_BRIDGE}
            endLabel="Son 12 Ay"
          />
        </ChartCard>
      </Tile>

      <Tile file="waffle-chart" className="lg:col-span-6">
        <ChartCard id="g-yuz-lira" label="Her 100 Liranın Kanalı · Son 12 Ay" value={fromK(REVENUE_TOTAL)} action={<FileTag file="waffle-chart" />}>
          <WaffleChart title="Cironun kanallara payı" items={CHANNEL_REVENUE.map((c) => ({ label: c.label, value: c.value, series: c.series, note: fromK(c.value) }))} />
        </ChartCard>
      </Tile>

      <Tile file="data-landscape" className="lg:col-span-12">
        <DataLandscape
          summary={`Son 12 ayın birikimli cirosu ${fromK(REVENUE_TOTAL)}, önceki 12 ay ${fromK(REVENUE_PREV)}`}
          className="min-h-120 rounded-xl ring-1 ring-line-soft"
          sun={[0.88, 0.82]}
          ridges={[
            ...CHANNEL_MONTHLY.slice(0, 3).map((values, i) => ({ id: `kanal-${i}`, values })),
            { id: "son", values: runningTotal(REVENUE_NOW), front: true, tone: 2, label: "Son 12 Ay", value: fromK(REVENUE_TOTAL) },
            { id: "onceki", values: runningTotal(REVENUE_BEFORE), front: true, tone: 4, label: "Önceki 12 Ay", value: fromK(REVENUE_PREV) },
          ]}
        >
          <div className="grid justify-items-start gap-3 p-5 sm:p-8">
            <h3 className="max-w-md text-title font-semibold tracking-tight text-balance sm:text-display">Bir Yılda Biriken Ciro</h3>
            <FileTag file="data-landscape" />
          </div>
        </DataLandscape>
      </Tile>

      <Tile file="metric-tabs" className="lg:col-span-7">
        <MetricTabs
          label="Mağaza Özeti"
          changeLabel="önceki 12 aya göre"
          items={[
            { id: "ciro", label: "Ciro", value: fromK(REVENUE_TOTAL), change: REVENUE_CHANGE, trend: REVENUE_NOW },
            { id: "siparis", label: "Sipariş", value: "8.412", change: 11.4, trend: ORDERS_NOW },
            { id: "sepet", label: "Ortalama Sepet", value: "₺417", change: -1.8, trend: BASKET_NOW },
            { id: "iade", label: "İade", value: "%2,1", change: -9.5, higherIsBetter: false, trend: RETURNS_NOW },
          ]}
        >
          {(id) => {
            const view = {
              ciro: { title: "Aylık Ciro", unit: "bin ₺", values: REVENUE_NOW },
              siparis: { title: "Aylık Sipariş", unit: "sipariş", values: ORDERS_NOW },
              sepet: { title: "Aylık Ortalama Sepet", unit: "₺", values: BASKET_NOW },
              iade: { title: "Aylık İade Oranı", unit: "%", values: RETURNS_NOW },
            }[id as "ciro" | "siparis" | "sepet" | "iade"];
            return <AreaChart key={id} title={view.title} labels={MONTHS} unit={view.unit} height="h-52 lg:h-80" series={[{ label: view.title, values: view.values, series: 2 }]} />;
          }}
        </MetricTabs>
      </Tile>

      <Tile file="budget-bars" className="lg:col-span-5">
        <ChartCard id="g-butce" label="Ekim Gideri ve Bütçesi" value="₺186.900" action={<FileTag file="budget-bars" />}>
          <BudgetBars
            title="Kalem kalem bütçe"
            total={false}
            items={[
              { label: "Kargo", spent: 48200, budget: 42000, note: "2 ek sefer" },
              { label: "Yeşil Çekirdek", spent: 96400, budget: 110000 },
              { label: "Ambalaj", spent: 23800, budget: 24000 },
              { label: "Reklam", spent: 18500, budget: 26000 },
            ]}
          />
        </ChartCard>
      </Tile>
    </div>
  );
}

/** chart-card'ın kendisi: bütün kartların kabı. Kapsam dizini bu kimliğe bağlanır. */
export const CHART_CARD_ANCHOR = "b-chart-card";
