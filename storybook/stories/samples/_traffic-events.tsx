"use client";

import type { ChartBand } from "@/components/ui/area-chart";
import { cn } from "@/lib/utils";

/**
 * What happened on the timeline. Picking an event draws its band on the chart
 * and compares those days with the average of the whole range.
 */

export type TrafficEvent = { id: string; label: string; short: string; from: Date; to: Date };

export const EVENTS: readonly TrafficEvent[] = [
  { id: "bulten", label: "Fidan Bülteni Gönderildi", short: "Bülten", from: new Date(2026, 10, 29), to: new Date(2026, 10, 30) },
  { id: "kampanya", label: "Kış Dikimi Kampanyası", short: "Kampanya", from: new Date(2026, 11, 12), to: new Date(2026, 11, 13) },
  { id: "dergi", label: "Bahçe Dergisinde Haber", short: "Dergi", from: new Date(2026, 11, 19), to: new Date(2026, 11, 20) },
];

export function eventBands(dates: readonly Date[], picked: string | null): ChartBand[] {
  const event = EVENTS.find((e) => e.id === picked);
  if (!event) return [];
  const hits = dates.flatMap((d, i) => (d >= event.from && d <= event.to ? [i] : []));
  return hits.length ? [{ from: hits[0], to: hits[hits.length - 1], label: event.short }] : [];
}

export function EventPicker({ dates, values, picked, onPick }: { dates: readonly Date[]; values: readonly number[]; picked: string | null; onPick: (id: string | null) => void }) {
  const inRange = EVENTS.filter((e) => dates.some((d) => d >= e.from && d <= e.to));
  if (!inRange.length) return null;
  const event = inRange.find((e) => e.id === picked);
  const avg = values.reduce((a, v) => a + v, 0) / Math.max(1, values.length);
  const during = event ? values.filter((_, i) => dates[i] >= event.from && dates[i] <= event.to) : [];
  const lift = during.length && avg ? Math.round((during.reduce((a, v) => a + v, 0) / during.length / avg - 1) * 100) : 0;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Zaman Çizelgesi Olayları" className="flex flex-wrap gap-2">
        {inRange.map((e) => (
          <button key={e.id} type="button" aria-pressed={picked === e.id} onClick={() => onPick(picked === e.id ? null : e.id)} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-small ring-1 transition-colors pointer-fine:min-h-8", picked === e.id ? "bg-success-wash font-semibold text-strong ring-success/50" : "text-body ring-line hover:bg-surface")}>
            <span aria-hidden className={cn("size-2 rounded-full", picked === e.id ? "bg-success" : "bg-line-strong")} />
            {e.label}
          </button>
        ))}
      </div>
      <p className="text-small text-muted" aria-live="polite">
        {event ? `O günlerde günlük ortalama, dönem ortalamasının %${Math.abs(lift)} ${lift >= 0 ? "üstünde" : "altında"}.` : "Bir olaya basınca grafikte işaretlenir."}
      </p>
    </div>
  );
}
