"use client";

import { BarChart3, Download, FileText, Home, Settings, Sprout, Target } from "lucide-react";
import { useMemo, useRef, useState, type MouseEvent } from "react";
import { ActiveFilters } from "@/components/ui/active-filters";
import { AreaChart } from "@/components/ui/area-chart";
import { BannerAlert } from "@/components/ui/banner-alert";
import { BarList } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/Button";
import { DateRangePresets, rangeOf, type DateRangeValue, type RangePreset } from "@/components/ui/date-range-presets";
import { EmptyState } from "@/components/ui/empty-state";
import { MetricTabs } from "@/components/ui/metric-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { SpotArt } from "@/components/ui/spot-art";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Page, PageHead, SampleStamp, Shell } from "./_dashboards";
import type { LiveShellProps } from "./_live-shell";
import { DIMENSION_LABEL, FIRST_DAY, METRICS, TODAY, report, type Dimension, type Filters, type MetricId } from "./_traffic-data";
import { EventPicker, eventBands } from "./_traffic-events";

/**
 * Traffic report of a fictional nursery shop: metric tabs and one chart in one
 * box, two breakdown panels with their own tabs; a row click filters the whole
 * page.
 */

const PRESETS: readonly RangePreset[] = [
  { id: "7", label: "Son 7 Gün", days: 7 },
  { id: "30", label: "Son 30 Gün", days: 30 },
  { id: "90", label: "Son 90 Gün", days: 90 },
];

const METRIC: Record<MetricId, { label: string; money?: boolean }> = {
  visitors: { label: "Ziyaretçi" },
  views: { label: "Sayfa Görüntüleme" },
  orders: { label: "Sipariş" },
  revenue: { label: "Ciro", money: true },
};

const count = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const share = new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 1 });
const shortDay = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
/** Server ICU pads the dash with thin spaces, the browser with plain ones: one spelling hydrates. */
const spanText = (start: Date, end: Date) => shortDay.formatRange(start, end).replace(/\s+/g, " ");
const longDay = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

const format = (id: MetricId, value: number) => (METRIC[id].money ? lira : count).format(value);

const NAV = [
  {
    items: [
      { href: "#ozet", label: "Özet", icon: <Home /> },
      { href: "#trafik", label: "Trafik Raporu", icon: <BarChart3 /> },
      { href: "#hedefler", label: "Hedefler", icon: <Target /> },
      { href: "#raporlar", label: "Kayıtlı Raporlar", icon: <FileText /> },
      { href: "#ayarlar", label: "Ayarlar", icon: <Settings /> },
    ],
  },
] as const;

const VIEWS: LiveShellProps["views"] = {
  "#ozet": {
    title: "Özet",
    note: "Bu hafta bakmaya değer üç değişiklik. Bakınca satır kapanır.",
    action: { label: "Baktım Olarak İşaretle", done: "Bakıldı" },
    rows: [
      { id: "arama", title: "Aramadan Gelen Ziyaret Arttı", detail: "Fidan bakım yazıları", value: "+%18", status: "Yeni", tone: "primary", open: true, facts: [["Sayfa", "/bakim/zeytin"], ["Dönem", "Son 7 gün"]] },
      { id: "telefon", title: "Telefonda Sepet Terki Yükseldi", detail: "Ödeme adımı", value: "+%6", status: "Dikkat", tone: "warning", open: true, facts: [["Adım", "Teslimat adresi"], ["Cihaz", "Telefon"]] },
      { id: "bulten", title: "Bülten Tıklamaları Sabit", detail: "Aralık sayısı", value: "%0", status: "Bakıldı", tone: "success", facts: [["Gönderim", "12 Aralık"]] },
    ],
  },
  "#hedefler": {
    title: "Hedefler",
    note: "Ziyaretçinin yapmasını istediğin işler ve bu ayki durumları.",
    rows: [
      { id: "siparis", title: "Sipariş Tamamlama", detail: "Hedef 420", value: "368", status: "Yolunda", tone: "success", facts: [["Hedef", "420"], ["Kalan Gün", "9"]] },
      { id: "uyelik", title: "Bülten Üyeliği", detail: "Hedef 300", value: "141", status: "Geride", tone: "warning", facts: [["Hedef", "300"], ["Kalan Gün", "9"]] },
      { id: "arama", title: "Telefonla Arama", detail: "Hedef 60", value: "63", status: "Tamamlandı", tone: "primary", facts: [["Hedef", "60"]] },
    ],
  },
  "#raporlar": {
    title: "Kayıtlı Raporlar",
    note: "Süzülmüş görünümler; her pazartesi e-postayla gelir.",
    rows: [
      { id: "haftalik", title: "Haftalık Kaynak Özeti", detail: "Emre Yalçın", value: "21 Ara", status: "Haftalık", facts: [["Alıcı", "3 kişi"], ["Biçim", "CSV"]] },
      { id: "telefon", title: "Telefon Ziyaretleri", detail: "Selin Ak", value: "18 Ara", status: "Aylık", facts: [["Alıcı", "1 kişi"], ["Biçim", "PDF"]] },
    ],
  },
  "#ayarlar": {
    kind: "settings",
    title: "Ayarlar",
    note: "Neyin sayılacağını ve sana ne zaman haber verileceğini seç.",
    groups: [
      { title: "Sayım", items: [{ label: "Ekip Ziyaretlerini Sayma", hint: "Ofis ağından gelenler rapora girmez.", on: true }, { label: "Botları Ayıkla", on: true }] },
      { title: "Bildirim", items: [{ label: "Haftalık Özet", hint: "Her pazartesi sabahı.", on: true }, { label: "Ani Düşüş Uyarısı" }] },
    ],
  },
};

export type PanelState = "loading" | "error";

export function TrafficPage({
  initialRange = { kind: "preset", id: "30" },
  initialFilters = {},
  panelState,
}: {
  initialRange?: DateRangeValue;
  initialFilters?: Filters;
  /** State of the "Nereden Geldi" panel only; the rest of the page keeps working. */
  panelState?: PanelState;
}) {
  const [range, setRange] = useState<DateRangeValue>(initialRange);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [metric, setMetric] = useState<MetricId>("visitors");
  const [panel, setPanel] = useState(panelState);
  const [event, setEvent] = useState<string | null>("kampanya");
  const chips = useRef<HTMLDivElement>(null);

  const dates = rangeOf(range, PRESETS, TODAY)!;
  const startKey = dates.start.getTime();
  const endKey = dates.end.getTime();
  const data = useMemo(() => report({ start: new Date(startKey), end: new Date(endKey) }, filters), [startKey, endKey, filters]);
  const empty = data.total.visitors === 0;
  const length = Math.round((endKey - startKey) / 86_400_000);
  const active = Object.entries(filters) as [Dimension, string][];

  const toggle = (key: Dimension, value: string) =>
    setFilters((current) => {
      const next = { ...current };
      if (next[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });

  /** Rows are real links (shareable address); here the click filters in place. */
  function onRow(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest("a[href^='?']");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const [entry] = new URLSearchParams(link.getAttribute("href")!).entries();
    toggle(entry[0] as Dimension, entry[1]);
  }

  function download() {
    const rows = data.daily.map((d) => [d.date.toLocaleDateString("tr-TR"), ...METRICS.map((id) => d.totals[id])].join(";"));
    const csv = [["Tarih", ...METRICS.map((id) => METRIC[id].label)].join(";"), ...rows].join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "trafik-raporu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const bars = (key: Dimension) => (
    <Breakdown dimension={key} metric={metric} total={data.total[metric]} rows={data.breakdown[key]} selected={filters[key]} />
  );

  return (
    <Shell brand={{ name: "Ölçek", href: "#ozet", logo: <BrandMark><Sprout /></BrandMark> }} groups={NAV} views={VIEWS} current="#trafik" user={{ name: "Emre Yalçın", detail: "Fidanlık Atölyesi" }}>
      <Page>
        <div className="mx-auto flex w-full max-w-[72rem] flex-col gap-5">
          <PageHead
            title="Trafik Raporu"
            badge={<SampleStamp />}
            description={`fidanlik.example · ${spanText(dates.start, dates.end)}`}
            actions={
              <>
                <DateRangePresets label="Dönem" presets={PRESETS} value={range} onValueChange={setRange} today={TODAY} />
                {empty ? null : (
                  <Button onClick={download}>
                    <Download aria-hidden /> CSV İndir
                  </Button>
                )}
              </>
            }
          />

          <div ref={chips} tabIndex={-1} className={cn("focus:outline-none", !active.length && "sr-only")}>
            <ActiveFilters
              filters={active.map(([id, value]) => ({ id, label: DIMENSION_LABEL[id], value: <span className="max-w-[min(12rem,34vw)] truncate">{value}</span>, valueText: value }))}
              onRemove={(id) => {
                toggle(id as Dimension, filters[id as Dimension]!);
                chips.current?.focus();
              }}
              onClear={() => {
                setFilters({});
                chips.current?.focus();
              }}
            />
          </div>

          <p role="status" className="sr-only">
            {`${METRIC[metric].label}: ${format(metric, data.total[metric])}`}
          </p>

          {empty ? (
            <div className={CARD}>
              <EmptyState
                variant="scene"
                titleAs="h2"
                scene={<SpotArt name="search" />}
                title="Bu Aralıkta Ziyaret Yok"
                hint={dates.end < FIRST_DAY ? `Ölçüm ${longDay.format(FIRST_DAY)} tarihinde başladı. Daha yeni bir aralık seç.` : "Süzgeçleri kaldır ya da aralığı genişlet."}
                action={
                  <Button
                    onClick={() => {
                      setRange({ kind: "preset", id: "30" });
                      setFilters({});
                    }}
                  >
                    Son 30 Günü Göster
                  </Button>
                }
                className="py-10 sm:py-14"
              />
            </div>
          ) : (
            <>
              <MetricTabs
                label="Trafik Ölçüleri"
                value={metric}
                onValueChange={(id) => setMetric(id as MetricId)}
                changeLabel={`önceki ${length} güne göre`}
                items={METRICS.map((id) => ({
                  id,
                  label: METRIC[id].label,
                  value: format(id, data.total[id]),
                  change: data.previous?.total[id] ? ((data.total[id] - data.previous.total[id]) / data.previous.total[id]) * 100 : undefined,
                }))}
              >
                {() => (
                  <>
                    <p className="mb-3 text-small text-muted">
                      {data.previous ? `Düz çizgi seçili dönem, kesikli çizgi önceki ${length} gün.` : "Önceki dönem için ölçüm yok."}
                    </p>
                    <EventPicker dates={data.daily.map((d) => d.date)} values={data.daily.map((d) => d.totals[metric])} picked={event} onPick={setEvent} />
                    <AreaChart
                      key={metric}
                      bands={eventBands(data.daily.map((d) => d.date), event)}
                      title={`Günlük ${METRIC[metric].label}`}
                      height="h-56 lg:h-80"
                      unit={METRIC[metric].money ? "₺" : undefined}
                      valueFormat={{ maximumFractionDigits: 0 }}
                      labels={data.daily.map((d) => shortDay.format(d.date))}
                      series={[
                        { label: "Bu Dönem", series: 2 as const, values: data.daily.map((d) => d.totals[metric]) },
                        ...(data.previous ? [{ label: "Önceki Dönem", series: 2 as const, values: data.previous.daily.map((t) => t[metric]), dashed: true }] : []),
                      ]}
                    />
                  </>
                )}
              </MetricTabs>

              <p className="-mb-2 text-small text-muted">Bir satıra basınca bütün rapor ona göre süzülür.</p>
              <div onClickCapture={onRow} className="grid gap-5 lg:grid-cols-2">
                <section aria-labelledby="from-title" aria-busy={panel === "loading" || undefined} className={cn(CARD, "flex min-w-0 flex-col p-4 sm:p-5")}>
                  <h2 id="from-title" className="mb-3 text-read font-semibold text-strong">
                    Nereden Geldi
                  </h2>
                  {panel === "loading" ? (
                    <div>
                      <p className="sr-only" role="status">
                        Kaynaklar yükleniyor
                      </p>
                      <Skeleton className="h-11 w-44" />
                      <div className="mt-5 space-y-1">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Skeleton key={i} className="h-11 w-full pointer-fine:h-9" />
                        ))}
                      </div>
                    </div>
                  ) : panel === "error" ? (
                    <BannerAlert
                      className="my-auto"
                      tone="danger"
                      title="Kaynaklar Alınamadı"
                      description="Raporun geri kalanı güncel."
                      actions={
                        <Button variant="secondary" size="sm" onClick={() => setPanel(undefined)}>
                          Yeniden Dene
                        </Button>
                      }
                    />
                  ) : (
                    <Tabs aria-label="Nereden Geldi" defaultValue={initialFilters.source ? "city" : "source"} items={[{ value: "source", label: DIMENSION_LABEL.source, panel: bars("source") }, { value: "city", label: DIMENSION_LABEL.city, panel: bars("city") }]} />
                  )}
                </section>
                <section aria-labelledby="seen-title" className={cn(CARD, "flex min-w-0 flex-col p-4 sm:p-5")}>
                  <h2 id="seen-title" className="mb-3 text-read font-semibold text-strong">
                    Neye Baktı
                  </h2>
                  <Tabs aria-label="Neye Baktı" items={[{ value: "page", label: DIMENSION_LABEL.page, panel: bars("page") }, { value: "device", label: DIMENSION_LABEL.device, panel: bars("device") }]} />
                </section>
              </div>
            </>
          )}
        </div>
      </Page>
    </Shell>
  );
}

const TOP = 5;

function Breakdown({
  dimension,
  metric,
  total,
  rows,
  selected,
}: {
  dimension: Dimension;
  metric: MetricId;
  total: number;
  rows: ReadonlyMap<string, Record<MetricId, number>>;
  selected?: string;
}) {
  const [all, setAll] = useState(false);
  const sorted = [...rows].map(([label, totals]) => ({ label, value: totals[metric] })).sort((a, b) => b.value - a.value);
  const shown = all ? sorted : sorted.slice(0, TOP);
  return (
    <>
      <BarList
        title={`${DIMENSION_LABEL[dimension]}: ${METRIC[metric].label}`}
        columns={[DIMENSION_LABEL[dimension], METRIC[metric].label]}
        valueFormat={METRIC[metric].money ? { style: "currency", currency: "TRY", maximumFractionDigits: 0 } : undefined}
        items={shown.map((row) => ({
          label: row.label,
          value: row.value,
          meta: total ? share.format(row.value / total) : undefined,
          href: `?${new URLSearchParams({ [dimension]: row.label })}`,
        }))}
      />
      {sorted.length > TOP ? (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAll((a) => !a)}>
          {all ? "Daha Az Göster" : `Tümünü Göster (${sorted.length})`}
        </Button>
      ) : null}
      {selected ? <p className="mt-2 px-3 text-small text-muted">Süzgeci kaldırmak için satıra yeniden bas.</p> : null}
    </>
  );
}
