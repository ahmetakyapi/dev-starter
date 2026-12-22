"use client";

import { useState } from "react";
import { Archive, Lock, Pin, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { burst, ClickBurst } from "@/components/ui/burst";
import { Button } from "@/components/ui/Button";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { ChartCard } from "@/components/ui/chart-card";
import { CompareSlider } from "@/components/ui/compare-slider";
import { FeedbackWidget } from "@/components/ui/feedback-widget";
import { LikeButton } from "@/components/ui/like-button";
import { Magnetic } from "@/components/ui/magnetic";
import { MultiSelect } from "@/components/ui/multi-select";
import { SlideConfirm } from "@/components/ui/slide-confirm";
import { SortableList } from "@/components/ui/sortable-list";
import { StatefulButton } from "@/components/ui/stateful-button";
import { SwipeList, SwipeRow } from "@/components/ui/swipe-row";
import { TiltCard } from "@/components/ui/tilt-card";
import { TreemapChart } from "@/components/ui/treemap-chart";
import { UptimeBar, type UptimeDay } from "@/components/ui/uptime-bar";
import { VoiceNote, VoiceNotePlayer } from "@/components/ui/voice-note";
import { WheelPicker, WheelPickerGroup } from "@/components/ui/wheel-picker";
import { cn } from "@/lib/utils";
import { CUSTOMERS, EVENTS, ORDERS, TODAY, addDays, customer, dayKey, num, tl, type PeriodStats } from "./_data";
import { CARD, Well, WellTitle, useApp } from "./_ui";

/**
 * Canlı Karo turunun Pusula yerleşimleri. Panonun üstü günün durumunu
 * gösterir; buradaki parçalar "Ayrıntılar" sekmelerinde durur (22 Aralık
 * 2026): ürün dağılımı Satış'ta, ekibin günlük işleri Operasyon'da. Satış
 * sayıları `_data.ts`ten türer; servis geçmişi ve pamuk endeksi ÖRNEKTİR,
 * sabit tohumlu.
 */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ── Satış: ürüne göre ciro ───────────────────────────────────────────── */

/** Karoda sığan kısa ad; anahtar siparişteki ürün adı. */
const SHORT_NAME: Record<string, string> = {
  "Otel Havlu Seti": "Havlu",
  "Pamuk Nevresim Takımı": "Nevresim",
  "Waffle Bornoz": "Bornoz",
  "Keten Masa Örtüsü": "Örtü",
  "Blackout Perde Kumaşı": "Perde",
  "Yastık Kılıfı": "Yastık",
  "Mutfak Önlüğü": "Önlük",
};

/** Ürüne göre ciro: dönemin siparişlerinden, toplamı ciro karosuyla aynı. */
export function ProductShareCard({ s, className }: { s: PeriodStats; className?: string }) {
  const totals = new Map<string, number>();
  for (const o of s.orders) {
    const product = o.items.split(" · ")[0];
    const label = SHORT_NAME[product] ?? product;
    totals.set(label, (totals.get(label) ?? 0) + o.total);
  }
  const items = [...totals].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return (
    <ChartCard className={cn(CARD, className)} id="pano-urun" label="Ürüne Göre Ciro" value={`${items[0]?.label ?? "Ürün"} önde`}>
      <TreemapChart
        title="Ürüne Göre Ciro"
        // Dar karoda tutar kesilmesin: "₺136 bin".
        unit="₺"
        valueFormat={{ notation: "compact", compactDisplay: "long", maximumFractionDigits: 0 }}
        minShare={0.06}
        height="h-80 lg:h-full lg:min-h-64"
        className="lg:flex-1"
        items={items}
      />
    </ChartCard>
  );
}

/* ── Operasyon: ekip notları ──────────────────────────────────────────── */

function TeamNotes() {
  const [notes, setNotes] = useState([
    { id: "1", subject: "Peştemal dokuma takvimi güncellendi", from: "Selin Arslan · 2 Kasım 09.15" },
    { id: "2", subject: "Kış sezonu fiyat listesi taslağı hazır", from: "Mert Aksoy · 1 Kasım 16.40" },
    { id: "3", subject: "Ekim faturaları kesildi", from: "Burak Öztürk · 31 Ekim 17.05" },
  ]);
  const [recording, setRecording] = useState(false);
  const drop = (id: string) => setNotes((list) => list.filter((n) => n.id !== id));
  return (
    <div className="flex flex-1 flex-col gap-4">
      {notes.length ? (
        <SwipeList label="Ekip Notları" className="w-full">
          {notes.map((note) => (
            <SwipeRow
              key={note.id}
              label={note.subject}
              actions={[
                { key: "delete", label: "Sil", icon: <Trash2 />, tone: "danger", onAction: () => drop(note.id) },
                { key: "archive", label: "Arşivle", icon: <Archive />, onAction: () => drop(note.id) },
              ]}
              leadingActions={[{ key: "pin", label: "Sabitle", icon: <Pin />, tone: "primary", onAction: () => setNotes((list) => [note, ...list.filter((n) => n.id !== note.id)]) }]}
            >
              <div className="py-2.5 pl-4">
                <p className="text-base font-medium text-strong">{note.subject}</p>
                <p className="text-small text-body">{note.from}</p>
              </div>
            </SwipeRow>
          ))}
        </SwipeList>
      ) : (
        <p className="py-6 text-center text-base text-body">Okunmamış not kalmadı.</p>
      )}
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-small text-body">Can Demir · Yarınki sevkiyat</p>
          <ClickBurst>
            <LikeButton count={3} />
          </ClickBurst>
        </div>
        <VoiceNotePlayer label="Sesli Not, Can Demir" peaks={[0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3, 0.7, 0.5, 0.25, 0.6, 0.4]} durationSec={42} className="max-w-none" />
      </div>
      <div className="mt-auto flex items-center gap-2 rounded-xl bg-surface p-1.5 pl-4">
        {recording ? null : <span className="flex-1 text-base text-body">Ekibe sesli not bırak</span>}
        <VoiceNote
          recording={recording}
          levels={recording ? [0.3, 0.6, 0.45, 0.8, 0.5, 0.35, 0.7] : []}
          onStart={() => setRecording(true)}
          onCancel={() => setRecording(false)}
          onSend={() => setRecording(false)}
        />
      </div>
    </div>
  );
}

/* ── Operasyon: teslimat planı ────────────────────────────────────────── */

const HOURS = Array.from({ length: 10 }, (_, i) => {
  const v = String(i + 9).padStart(2, "0");
  return { value: v, label: v };
});
const MINUTES = ["00", "15", "30", "45"].map((m) => ({ value: m, label: m }));

function Picker() {
  const [hour, setHour] = useState("10");
  const [minute, setMinute] = useState("00");
  return (
    <WheelPickerGroup label="Çıkış Saati" drum>
      <WheelPicker label="Saat" options={HOURS} value={hour} onValueChange={setHour} />
      <span aria-hidden className="text-lg font-semibold text-strong">
        :
      </span>
      <WheelPicker label="Dakika" options={MINUTES} value={minute} onValueChange={setMinute} />
    </WheelPickerGroup>
  );
}

const CITIES = [...new Set(CUSTOMERS.map((c) => c.city))].sort((a, b) => a.localeCompare(b, "tr-TR"));
/** Takvimdeki yarınki teslimatların şehirleri. */
const TOMORROW = dayKey(addDays(TODAY, 1));
const TOMORROW_CITIES = [
  ...new Set(EVENTS.flatMap((e) => (e.kind === "Teslimat" && e.customerId && dayKey(e.date) === TOMORROW ? [customer(e.customerId).city] : []))),
];

/* ── Operasyon: servis durumu ─────────────────────────────────────────── */

/** 90 günlük çalışma geçmişi: sabit tohumla, her çizimde aynı. */
function uptimeDays(seed: number, today?: UptimeDay["status"]): UptimeDay[] {
  const start = Date.UTC(2026, 7, 5);
  return Array.from({ length: 90 }, (_, i) => {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    if (i === 89 && today === "down") return { date, status: today, downtimeMin: 40, note: "Kargo anahtarının süresi 10.00'da doldu" };
    const r = (seed * (i + 7) * 9301 + 49297) % 233280;
    if (r % 41 === 0) return { date, status: "down" as const, downtimeMin: 4 + (r % 17) };
    if (r % 57 === 0) return { date, status: "maintenance" as const, downtimeMin: 30 };
    return { date, status: "up" as const };
  });
}

/* ── Operasyon: geçen ayın kapanışı ───────────────────────────────────── */

/** Bugünden `back` ay öncesinin siparişleri ve günlük cirosu. */
function monthOf(back: number) {
  const start = new Date(TODAY.getFullYear(), TODAY.getMonth() - back, 1);
  const orders = ORDERS.filter((o) => o.date.getFullYear() === start.getFullYear() && o.date.getMonth() === start.getMonth());
  const days = Array<number>(31).fill(0);
  for (const o of orders) days[o.date.getDate() - 1] += o.total;
  return {
    name: new Intl.DateTimeFormat("tr-TR", { month: "long" }).format(start),
    revenue: orders.reduce((a, o) => a + o.total, 0),
    returns: orders.filter((o) => o.status === "İade").length,
    count: orders.length,
    days,
  };
}
const LAST = monthOf(1);
const BEFORE = monthOf(2);
const PEAK = Math.max(...LAST.days, ...BEFORE.days);

/** İki ay aynı ölçekte ve aynı gün sırasında: çizgi kayınca sütunlar yerinde kalır, yalnız ay değişir. */
function MonthBars({ month, tone }: { month: typeof LAST; tone: "before" | "after" }) {
  return (
    <div role="img" aria-label={`${month.name}: günlük ciro, toplam ${tl.format(month.revenue)}`} className={cn("flex h-44 items-end gap-0.5 px-4 pt-14 pb-4 sm:gap-1", tone === "before" ? "bg-surface-sunken" : "bg-surface")}>
      {month.days.map((v, i) => (
        <span key={i} className={cn("min-w-0 flex-1 rounded-sm", tone === "before" ? "bg-chart-2" : "bg-chart-1")} style={{ height: `${Math.max(2, (v / PEAK) * 100)}%` }} />
      ))}
    </div>
  );
}

function MonthClose() {
  const [closed, setClosed] = useState(false);
  const facts = [
    { label: `${LAST.name} cirosu`, value: tl.format(LAST.revenue) },
    { label: "Sipariş", value: num.format(LAST.count) },
    { label: "İade", value: num.format(LAST.returns) },
  ];
  return (
    <div className="flex flex-1 flex-col gap-4">
      <TiltCard maxTilt={3} className="rounded-xl bg-surface px-4 py-3">
        <dl className="grid grid-cols-[2fr_1fr_1fr] gap-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-small text-body">{f.label}</dt>
              <dd className="mt-0.5 text-read font-semibold text-strong tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
      </TiltCard>
      <CompareSlider
        label={`Günlük ciro, ${BEFORE.name} ve ${LAST.name}`}
        beforeLabel={BEFORE.name}
        afterLabel={LAST.name}
        before={<MonthBars month={BEFORE} tone="before" />}
        after={<MonthBars month={LAST} tone="after" />}
      />
      <div className="mt-auto flex min-h-11 items-center justify-between gap-3">
        <p role="status" className="text-small text-body">
          {closed ? `${LAST.name} hesabı kapatıldı.` : "Kapatınca aya yeni kayıt girilmez."}
        </p>
        {closed ? (
          <Badge tone="success">Kapalı</Badge>
        ) : (
          <Magnetic strength={6}>
            <Button
              variant="secondary"
              onClick={(e) => {
                burst({ origin: e.currentTarget, count: 60 });
                setClosed(true);
              }}
            >
              <Lock aria-hidden />
              {LAST.name} Hesabını Kapat
            </Button>
          </Magnetic>
        )}
      </div>
    </div>
  );
}

/* ── Operasyon: pamuk endeksi ─────────────────────────────────────────── */

/** Son dokuz iş günü; bugün (2 Kasım) son mum. 29 Ekim resmi tatil. */
const CANDLES = [
  { date: "2026-10-20", open: 212.4, high: 215.1, low: 210.8, close: 214.6, volume: 3120 },
  { date: "2026-10-21", open: 214.6, high: 218.2, low: 213.9, close: 217.4, volume: 4010 },
  { date: "2026-10-22", open: 217.4, high: 219.0, low: 214.2, close: 215.1, volume: 3580 },
  { date: "2026-10-23", open: 215.1, high: 216.3, low: 209.7, close: 210.9, volume: 5260 },
  { date: "2026-10-26", open: 210.9, high: 213.8, low: 209.9, close: 213.2, volume: 2940 },
  { date: "2026-10-27", open: 213.2, high: 217.7, low: 212.6, close: 216.8, volume: 3770 },
  { date: "2026-10-28", open: 216.8, high: 220.4, low: 216.1, close: 219.5, volume: 4480 },
  { date: "2026-10-30", open: 219.5, high: 220.1, low: 215.3, close: 216.2, volume: 3910 },
  { date: "2026-11-02", open: 216.2, high: 218.9, low: 215.8, close: 218.1, volume: 1300 },
];

/** Ekibin günlük işleri: plan, notlar, ay kapanışı, sistemler, hammadde ve pano düzeni. */
export function OperationsPanel() {
  const { carrier } = useApp();
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <Well labelledBy="pano-teslim">
        <WellTitle id="pano-teslim" hint="Takvimdeki teslimatın şehri seçili geldi; planı kaydırarak onayla.">
          Yarının Teslimat Planı
        </WellTitle>
        <div className="flex flex-1 flex-col justify-between gap-5">
          <MultiSelect label="Teslimat Şehirleri" defaultValue={TOMORROW_CITIES} options={CITIES.map((c) => ({ value: c, label: c }))} />
          <Picker />
          <SlideConfirm label="Onaylamak için Kaydır" confirmedLabel="Plan Onaylandı" onConfirm={() => undefined} />
        </div>
      </Well>
      <Well labelledBy="pano-notlar">
        <WellTitle id="pano-notlar" hint="Telefonda satırı kaydır; klavyede Diğer Eylemler.">
          Ekip Notları
        </WellTitle>
        <TeamNotes />
      </Well>
      <Well labelledBy="pano-kapanis">
        <WellTitle id="pano-kapanis" hint={`Günlük ciro ${BEFORE.name} ile yan yana; ortadaki çizgiyi sürükle.`}>
          {LAST.name} Kapanışı
        </WellTitle>
        <MonthClose />
      </Well>
      <Well labelledBy="pano-servis">
        <WellTitle id="pano-servis" hint="Son 90 gün; kesinti kırmızı, bakım çizgili.">
          Servis Durumu
        </WellTitle>
        <div className="flex flex-1 flex-col justify-between gap-5">
          <UptimeBar name="Sipariş Hattı" days={uptimeDays(3)} />
          <UptimeBar name="Ödeme Servisi" days={uptimeDays(11)} />
          <UptimeBar name="Kargo Bağlantısı" days={uptimeDays(5, carrier === "expired" ? "down" : "up")} legend />
        </div>
      </Well>
      <Well labelledBy="pano-endeks">
        <WellTitle id="pano-endeks" hint="Günlük açılış, kapanış ve uç değer; altta hacim. Örnek veri.">
          Pamuk Endeksi
        </WellTitle>
        <CandlestickChart title="Pamuk Endeksi" unit="puan" volumeUnit="lot" data={CANDLES} />
      </Well>
      <Well labelledBy="pano-duzen">
        <WellTitle id="pano-duzen" hint="Bölümleri sürükle ya da Boşluk ile tut, oklarla taşı.">
          Pano Düzeni
        </WellTitle>
        <SortableList
          label="Pano Bölümleri"
          defaultItems={[
            { id: "delayed", label: "Geciken Siparişler" },
            { id: "today", label: "Bugün" },
            { id: "summary", label: "Özet" },
            { id: "details", label: "Ayrıntılar" },
          ]}
          undoable
        />
        <div className="mt-auto flex items-end justify-between gap-3 pt-5 max-sm:flex-wrap">
          <div className="min-w-0 flex-1">
            <FeedbackWidget inline title="Panoyu Değerlendir" onSubmit={() => wait(700)} />
          </div>
          <StatefulButton tone="neutral" onAction={() => wait(900)} loadingLabel="Kaydediliyor" successLabel="Kaydedildi">
            Düzeni Kaydet
          </StatefulButton>
        </div>
      </Well>
    </div>
  );
}
