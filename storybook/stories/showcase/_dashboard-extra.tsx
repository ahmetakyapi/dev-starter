"use client";

import { Avatar } from "@/components/ui/avatar";
import { ChartCard } from "@/components/ui/chart-card";
import { ScheduleList, type ScheduleItem } from "@/components/ui/schedule-list";
import { StackedBarChart } from "@/components/ui/stacked-bar-chart";
import { TickMeter } from "@/components/ui/tick-meter";
import { cn } from "@/lib/utils";
import {
  FIRST_REPLY_GOAL,
  TICKET_CHANNELS,
  TODAY,
  clock,
  dayKey,
  member,
  num,
  pct,
  type CalendarEvent,
  type PeriodStats,
  WEEKDAY_NAMES,
} from "./_data";
import { CARD, Well, useApp } from "./_ui";

/**
 * Pano eki (Plotline, baobun ve Axon turları): talepleri haftanın gününe ve
 * kanala göre yığan sütun grafiği, takvimden "Sıradakiler" listesi ve
 * hedeflerin çentikli gidişatı. Hepsi `periodStats` ve takvim verisinden
 * türer; elle yazılmış sayı yok.
 */

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;
const DAY = new Intl.DateTimeFormat("tr-TR", { weekday: "short", day: "numeric" });
const KIND_SERIES: Record<CalendarEvent["kind"], 1 | 2 | 3 | 4> = { Teslimat: 1, Görüşme: 2, Numune: 3, "İç Toplantı": 4 };

/** Haftanın gününe göre talep, kanallara yığılı; bugün doygun. */
export function TicketStackCard({ s, className }: { s: PeriodStats; className?: string }) {
  const data = WEEKDAYS.map((label, i) => ({
    label,
    values: TICKET_CHANNELS.map((ch) => s.tickets.filter((t) => (t.date.getDay() + 6) % 7 === i && t.channel === ch).length),
  }));
  const totals = data.map((d) => d.values.reduce((a, b) => a + b, 0));
  // Eşit günler birlikte yazılır; biri seçilip öteki saklanmaz.
  const busiest = totals.flatMap((n, i) => (n > 0 && n === Math.max(...totals) ? [WEEKDAY_NAMES[i]] : []));
  return (
    <ChartCard className={cn(CARD, className)} id="pano-gun-kanal" label="Gün ve Kanala Göre Talep" value={busiest.length === 0 ? "Talep Yok" : busiest.length <= 2 ? `${busiest.join(" ve ")} En Yoğun` : `${busiest.length} Gün Eşit Yoğun`}>
      {/* Üst boşluk: en yüksek sütunun toplam balonu başlığa binmesin. */}
      <div className="pt-6">
        <StackedBarChart
          title="Haftanın Gününe ve Kanala Göre Talep"
          data={data}
          series={s.ticketChannels.map((c) => ({ name: c.channel, color: c.series }))}
          highlight={(TODAY.getDay() + 6) % 7}
          unit=" talep"
          height="h-48"
        />
      </div>
    </ChartCard>
  );
}

/** Takvimden bugünden sonraki ilk beş etkinlik. */
export function UpcomingCard({ className }: { className?: string }) {
  const { events } = useApp();
  const items: ScheduleItem[] = [...events]
    .filter((e) => e.date >= TODAY)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 5)
    .map((e) => ({
      id: e.id,
      at: `${dayKey(e.date)}T${clock.format(e.date).replace(".", ":")}`,
      time: clock.format(e.date),
      day: DAY.format(e.date),
      // Dar kartta kesilmesin: ad ikinci satıra iner.
      title: <span className="whitespace-normal">{e.title}</span>,
      detail: `${e.kind} · ${e.place}`,
      color: KIND_SERIES[e.kind],
      apps: <Avatar name={member(e.owner).name} size="sm" />,
    }));
  return (
    <Well labelledBy="pano-siradakiler" className={className}>
      <h3 id="pano-siradakiler" className="text-read font-semibold text-strong">
        Sıradaki Etkinlikler
      </h3>
      <ScheduleList label="Takvimdeki sıradaki etkinlikler" items={items} className="mt-1" />
    </Well>
  );
}

/**
 * Kanala göre "30 dakikada yanıt": panodaki "Dönem Hedefleri" halkasının
 * kanal kırılımı (aynı ölçü, başka kesit; halka toplamı gösterir, çentik hangi
 * kanalın hedefin altında kaldığını). Her kanal kendi talepleri içinde ölçülür,
 * işaretçi hedef oranıdır.
 */
export function GoalTicksCard({ s, className }: { s: PeriodStats; className?: string }) {
  const rows = TICKET_CHANNELS.map((channel) => {
    const own = s.tickets.filter((t) => t.channel === channel);
    const fast = own.filter((t) => (t.firstResponseMin ?? 999) <= 30).length;
    return { label: channel, value: fast, max: Math.max(own.length, 1), detail: `${num.format(fast)} / ${num.format(own.length)}` };
  });
  const onTarget = rows.filter((r) => r.value >= r.max * FIRST_REPLY_GOAL).length;
  return (
    <ChartCard className={cn(CARD, className)} id="pano-hedef-cenik" label="Kanala Göre 30 Dakikada Yanıt" value={`${onTarget} / ${rows.length} kanal hedefte`}>
      <ul className="grid gap-6 px-1 pb-2 sm:grid-cols-2 lg:grid-cols-1">
        {rows.map((r) => {
          const ratio = pct(r.value, r.max, 0);
          return (
            <li key={r.label} className="grid gap-2">
              <p className="flex items-baseline justify-between gap-2 text-small">
                <span className="font-medium text-strong">{r.label}</span>
                <span className="text-muted tabular-nums">{r.detail}</span>
              </p>
              <TickMeter label={r.label} value={r.value} max={r.max} ticks={20} marker={FIRST_REPLY_GOAL} text={`%${ratio}`} valueText={`${r.label}: ${r.detail}, %${ratio}, hedef %${FIRST_REPLY_GOAL * 100}`} size="md" />
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
