"use client";

import { useState } from "react";
import { ApiKeyList, type ApiKey } from "@/components/ui/api-key-list";
import { ChartCard } from "@/components/ui/chart-card";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { DataLandscape } from "@/components/ui/data-landscape";
import { DeliveryLog, type Delivery } from "@/components/ui/delivery-log";
import { InlineConfirm } from "@/components/ui/inline-confirm";
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea";
import { MetricTabs } from "@/components/ui/metric-tabs";
import { SessionList, type Session } from "@/components/ui/session-list";
import { AreaChart } from "@/components/ui/area-chart";
import { BudgetBars } from "@/components/ui/budget-bars";
import { WaffleChart } from "@/components/ui/waffle-chart";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { CHANNELS, CHANNEL_SERIES, ME, ORDERS, TEAM, tl, type PeriodStats } from "./_data";
import { CARD, Well, WellTitle, useApp } from "./_ui";
import { sampleKey } from "../_lib/sampleKey";

/**
 * Pusula: Boşluk Turu (24 Aralık 2026).
 *   - Görevler: açık kartın altında tartışma (`TaskComments`); kendi yorumunu
 *     yerinde onayla silersin (`InlineConfirm`).
 *   - Raporlar: biriken cironun manzarası, ciro köprüsü ve 100 liranın kanalı (`RevenueBridge`), rapor
 *     paylaşırken anmalı not (`ShareNote`).
 *   - Raporlar, Satış: dört gösterge, basılanın grafiği (`SalesMetrics`);
 *     Teslimat: kargo firmalarının bütçesi (`CarrierBudget`).
 *   - Ayarlar: verilen API anahtarları (`ApiKeysWell`), açık oturumlar
 *     (`SessionsWell`), webhook teslimatı (`WebhookDeliveries`).
 * Sayılar `_data.ts` siparişlerinden; anahtarlar ÖRNEK.
 */

const PEOPLE: readonly MentionPerson[] = TEAM.map((t) => ({ id: t.id, name: t.name, hint: t.role }));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const SEED: Record<string, readonly ThreadComment[]> = {
  g4: [
    {
      id: "g4-1",
      author: { name: "Mert Aksoy" },
      time: "dün 16.40",
      body: "Bayi indirimi netleşmeden listeyi göndermeyelim. @Burak Öztürk marj tablosu sende mi?",
      replies: [{ id: "g4-2", author: { name: "Burak Öztürk" }, time: "dün 17.05", body: "Bende, bugün öğlene kadar ekliyorum." }],
    },
  ],
};

/** Kartın tartışması. `key={cardId}` ile kurulur: her kartın kendi dizisi var. */
export function TaskComments({ cardId, title }: { cardId: string; title: string }) {
  const { notify } = useApp();
  const [comments, setComments] = useState(SEED[cardId] ?? []);
  const [resolved, setResolved] = useState(false);
  const drop = (id: string) => setComments((all) => all.filter((c) => c.id !== id).map((c) => ({ ...c, replies: c.replies?.filter((r) => r.id !== id) })));

  return (
    <CommentThread
      title={title}
      people={PEOPLE}
      comments={comments}
      resolved={resolved}
      onResolvedChange={setResolved}
      onSend={async (body, { replyTo, mentionedIds }) => {
        await wait(300);
        const id = `${cardId}-${Date.now()}`;
        const next: ThreadComment = {
          id,
          author: { name: ME.name },
          time: "şimdi",
          body,
          extra: (
            <InlineConfirm look="plain" label="Yorumumu sil" question="Yorumun silinsin mi?" confirmLabel="Sil" doneLabel="Silindi" onConfirm={() => drop(id)}>
              Sil
            </InlineConfirm>
          ),
        };
        setComments((all) => (replyTo ? all.map((c) => (c.id === replyTo ? { ...c, replies: [...(c.replies ?? []), next] } : c)) : [...all, next]));
        if (mentionedIds.length) notify({ tone: "info", title: "Bildirim Gönderildi", body: PEOPLE.filter((p) => mentionedIds.includes(p.id)).map((p) => p.name).join(", ") });
      }}
    />
  );
}

/** Rapor paylaşırken ekibe not: anılan kişiye bildirim gider. */
export function ShareNote() {
  const [note, setNote] = useState("");
  return <MentionTextarea label="Not (İsteğe Bağlı)" people={PEOPLE} value={note} onValueChange={setNote} minRows={2} placeholder="Neye bakmalarını istiyorsun? @ ile birini an" />;
}

/** Önceki dönemin cirosundan bu dönemin cirosuna, kanal kanal; yanında 100 liranın kaynağı. */
export function RevenueBridge({ s }: { s: PeriodStats }) {
  const before = ORDERS.filter((o) => o.date >= s.prevWindow.start && o.date < s.prevWindow.end);
  const by = (list: readonly { channel: string; total: number }[], channel: string) => list.filter((o) => o.channel === channel).reduce((sum, o) => sum + o.total, 0);
  // Adımlar toplamın yanında küçük: eksen kırpılır, grafik bunu altında yazar.
  const DAY = 86_400_000;
  /** Dönemin gün gün biriken cirosu: iki dönem aynı ölçekte yan yana. */
  const pile = (list: readonly { date: Date; total: number }[], window: { start: Date; end: Date }) => {
    const days = Math.max(2, Math.round((window.end.getTime() - window.start.getTime()) / DAY));
    const steps = Math.min(days, 48);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const until = window.start.getTime() + (i / steps) * (window.end.getTime() - window.start.getTime());
      return list.reduce((sum, o) => (o.date.getTime() <= until ? sum + o.total : sum), 0);
    });
  };
  const from = Math.floor((Math.min(s.revenue, s.prevRevenue) * 0.7) / 50_000) * 50_000;
  return (
    <>
      <DataLandscape
        summary={`Bu dönem ${tl.format(s.revenue)}, önceki dönem ${tl.format(s.prevRevenue)} ciro birikti`}
        className="h-120 rounded-xl ring-1 ring-line-soft lg:col-span-2"
        sun={[0.86, 0.84]}
        ridges={[
          { id: "simdi", values: pile(s.orders, s.window), front: true, tone: 1, label: "Bu Dönem", value: tl.format(s.revenue) },
          { id: "once", values: pile(before, s.prevWindow), front: true, tone: 4, label: "Önceki Dönem", value: tl.format(s.prevRevenue) },
        ]}
      >
        <h3 className="max-w-md p-5 text-title font-semibold tracking-tight text-balance sm:p-7 sm:text-display">Ciro Nasıl Birikti</h3>
      </DataLandscape>
      <ChartCard className={CARD} id="rapor-kopru" label="Ciro Köprüsü · Kanal Kanal" value={tl.format(s.revenue)} change={s.revenueChange}>
        <WaterfallChart
          title="Önceki dönemden bu döneme ciro"
          valueFormat={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }}
          start={{ label: "Önceki Dönem", value: s.prevRevenue }}
          steps={CHANNELS.map((channel) => ({ label: channel, value: by(s.orders, channel) - by(before, channel) }))}
          endLabel="Bu Dönem"
          from={from}
        />
      </ChartCard>
      <ChartCard className={CARD} id="rapor-yuzlira" label="Her 100 Liranın Kanalı" value={`${s.orderCount} sipariş`}>
        <WaffleChart title="Cironun kanallara payı" items={CHANNELS.map((channel) => ({ label: channel, value: by(s.orders, channel), series: CHANNEL_SERIES[channel], note: tl.format(by(s.orders, channel)) }))} />
      </ChartCard>
    </>
  );
}

const KEYS: readonly ApiKey[] = [
  { id: "a1", name: "Web Mağaza", prefix: "psl_canli", lastFour: "7KQ2", env: "live", scopes: ["Sipariş Oku", "Sipariş Yaz"], lastUsed: "2 dk önce", idleDays: 0, created: "Can, 4 Mart 2026", requests: Array.from({ length: 30 }, (_, i) => 900 + ((i * 137) % 420) + i * 14) },
  { id: "a2", name: "Muhasebe Aktarımı", prefix: "psl_canli", lastFour: "M4TD", env: "live", scopes: ["Fatura Oku"], lastUsed: "dün 18.20", idleDays: 1, created: "Burak, 12 Mayıs 2026", requests: Array.from({ length: 30 }, (_, i) => (i % 7 < 5 ? 60 + ((i * 31) % 40) : 4)) },
  { id: "a3", name: "Eski Rapor Aracı", prefix: "psl_deneme", lastFour: "91AB", env: "test", scopes: ["Sipariş Oku"], idleDays: 134, created: "Mert, 2 Ocak 2026" },
];

export function ApiKeysWell() {
  const { notify } = useApp();
  const [keys, setKeys] = useState(KEYS);
  const [fresh, setFresh] = useState<{ name: string; secret: string } | null>(null);
  return (
    <Well labelledBy="ayar-anahtar" className="lg:col-span-2">
    <WellTitle id="ayar-anahtar" hint="Kendi uygulaman siparişleri bu anahtarla okur; her uygulamaya ayrı anahtar ver.">
      API Anahtarları
    </WellTitle>
    <ApiKeyList
      title="Verilen Anahtarlar"
      keys={keys}
      fresh={fresh}
      onCreate={() => setFresh({ name: "Yeni", secret: sampleKey("psl_deneme", "4F2C") })}
      onFreshDone={() => {
        setFresh(null);
        setKeys((all) => (all.some((k) => k.id === "a4") ? all : [{ id: "a4", name: "Yeni Anahtar", prefix: "psl_deneme", lastFour: "4F2C", env: "test", created: `${ME.name.split(" ")[0]}, bugün` }, ...all]));
      }}
      onRevoke={async (id) => {
        await wait(350);
        setKeys((all) => all.filter((k) => k.id !== id));
        notify({ tone: "info", title: "Anahtar İptal Edildi", body: KEYS.find((k) => k.id === id)?.name });
      }}
    />
    </Well>
  );
}

/** Dönemin dört göstergesi; basılanın çizgisi altta. Sayılar aynı sipariş listesinden. */
export function SalesMetrics({ s, className }: { s: PeriodStats; className?: string }) {
  const n = new Intl.NumberFormat("tr-TR");
  const visits = s.funnel.visits;
  // ₺ adda durur, eksende yalnız sayı: "₺100 bin" telefonda eksen payına sığmıyor.
  const money: Intl.NumberFormatOptions = { compactDisplay: "long", maximumFractionDigits: 0 };
  const views = {
    ciro: { title: "Ciro (₺)", values: s.revenueSeries, format: money },
    siparis: { title: "Sipariş", values: s.orderSeries, format: undefined },
    sepet: { title: "Ortalama Sepet (₺)", values: s.basketSeries, format: money },
    ziyaret: { title: "Mağaza Ziyareti", values: s.visitSeries, format: undefined },
  } as const;
  return (
    <MetricTabs
      label="Satış Göstergeleri"
      className={className}
      items={[
        { id: "ciro", label: "Ciro", value: tl.format(s.revenue), change: s.revenueChange ?? undefined, trend: s.revenueSeries },
        { id: "siparis", label: "Sipariş", value: n.format(s.orderCount), change: s.orderChange ?? undefined, trend: s.orderSeries },
        { id: "sepet", label: "Ortalama Sepet", value: tl.format(Math.round(s.basket)), change: s.basketChange ?? undefined, trend: s.basketSeries },
        { id: "ziyaret", label: "Mağaza Ziyareti", value: n.format(visits), change: s.prevFunnel.visits ? ((visits - s.prevFunnel.visits) / s.prevFunnel.visits) * 100 : 0, trend: s.visitSeries },
      ]}
    >
      {(id) => {
        const view = views[id as keyof typeof views];
        return <AreaChart key={id} title={view.title} labels={s.window.buckets.map((b) => b.label)} valueFormat={view.format} series={[{ label: view.title, values: view.values, series: 2 }]} height="h-52 lg:h-64" />;
      }}
    </MetricTabs>
  );
}

/** Kargo gideri firma firma; ay başında ayrılan bütçeyle. */
export function CarrierBudget() {
  return (
    <BudgetBars
      title="Kargo Bütçesi"
      items={[
        { label: "Hızlı Kargo", spent: 48200, budget: 42000, note: "2 ek sefer" },
        { label: "Soğuk Zincir", spent: 31400, budget: 36000 },
        { label: "Şehir İçi Kurye", spent: 12750, budget: 15000 },
      ]}
    />
  );
}

const SESSIONS: readonly Session[] = [
  { id: "o1", device: "MacBook Pro", kind: "computer", client: "Chrome", place: "İstanbul", lastSeen: "Şimdi açık", current: true },
  { id: "o2", device: "iPhone", kind: "phone", client: "Pusula Uygulaması", place: "İstanbul", lastSeen: "18 dk önce" },
  { id: "o3", device: "iPad", kind: "tablet", client: "Safari", place: "Bursa", lastSeen: "3 gün önce" },
  { id: "o4", device: "Windows Bilgisayar", kind: "computer", client: "Edge", place: "Ankara", lastSeen: "dün 23.48", unusual: true },
];

export function SessionsWell() {
  const [sessions, setSessions] = useState(SESSIONS);
  return (
    <Well labelledBy="ayar-oturum" className="lg:col-span-2">
      <WellTitle id="ayar-oturum" hint="Hesabına girilmiş cihazlar. Tanımadığını hemen kapat.">
        Oturumlar
      </WellTitle>
      <SessionList
        title="Açık Cihazlar"
        sessions={sessions}
        onEnd={async (id) => {
          await wait(350);
          setSessions((all) => all.filter((x) => x.id !== id));
        }}
        onEndOthers={async () => {
          await wait(350);
          setSessions((all) => all.filter((x) => x.current));
        }}
      />
    </Well>
  );
}

const DELIVERIES: readonly Delivery[] = [
  { id: "d1", status: 200, event: "talep.acildi", duration: "142 ms", time: "14.31" },
  { id: "d2", status: 500, event: "talep.kapandi", duration: "3,1 sn", time: "14.08" },
  { id: "d3", status: 200, event: "talep.atandi", duration: "118 ms", time: "13.52" },
  { id: "d4", status: 200, event: "talep.acildi", duration: "131 ms", time: "13.40" },
];
const HOURS = Array.from({ length: 24 }, (_, i) => ({ ok: i < 7 ? 1 + (i % 3) : 9 + ((i * 7) % 13), failed: i === 11 ? 2 : i === 22 ? 1 : 0 }));

/** Webhook teslimatı: son 24 saat ve son denemeler. */
export function WebhookDeliveries() {
  const { notify } = useApp();
  const [list, setList] = useState(DELIVERIES);
  return (
    <DeliveryLog
      title="Son 24 Saatin Teslimatı"
      target="api.ornek.com/pusula"
      hours={HOURS}
      deliveries={list}
      onRetry={async (id) => {
        await wait(600);
        setList((all) => all.map((d) => (d.id === id ? { ...d, status: 200, duration: "164 ms", time: "şimdi" } : d)));
        notify({ tone: "success", title: "Olay Ulaştı", body: list.find((d) => d.id === id)?.event });
      }}
    />
  );
}
