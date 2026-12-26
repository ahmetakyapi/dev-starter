"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A year of renewals as a horizon: each contract is a disc on its end date,
 * sized by yearly value and toned by status. Pointing at one lights its row in
 * the table; pressing it opens the record.
 */

export type HorizonItem = { id: string; customer: string; value: number; at: string; date: string; status: string; tone: "success" | "warning" | "primary" | "danger" | "neutral" };

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const DAY = 86_400_000;
const SPAN = 365;
const FILL = { success: "bg-success", warning: "bg-warning", primary: "bg-primary", danger: "bg-danger", neutral: "bg-line-strong" } as const;

export function RenewalHorizon({ items, today, window: soon, onOpen }: { items: readonly HorizonItem[]; today: string; window: number; onOpen: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const start = Date.parse(today);
  const dated = items.filter((i) => i.at).sort((a, b) => a.at.localeCompare(b.at));
  const pos = (ms: number) => Math.min(100, Math.max(0, ((ms - start) / DAY / SPAN) * 100));
  const max = Math.max(...dated.map((i) => i.value), 1);
  const first = new Date(start);
  const ticks = Array.from({ length: 12 }, (_, i) => new Date(first.getFullYear(), first.getMonth() + i + 1, 1));
  const active = dated.find((i) => i.id === hover);
  const next = dated[0];
  const shown = active ?? next;
  const waiting = items.length - dated.length;
  const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;

  return (
    <section aria-label="Yenileme Ufku" className="min-w-0 rounded-lg border border-line p-3 sm:p-4">
      {hover && active ? <style>{`[data-desk] tr:has([aria-label="Seç: ${active.customer}"]){background:var(--primary-wash)}`}</style> : null}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold text-strong">Yenileme Ufku</h2>
        <p className="min-h-5 text-small text-body" aria-live="polite">
          {shown ? (
            <>
              {active ? "" : "Sıradaki: "}
              <span className="font-semibold text-strong">{shown.customer}</span> · {shown.date} · {tl(shown.value)} · {shown.status}
            </>
          ) : (
            "Tarihi belli sözleşme yok."
          )}
        </p>
      </div>
      <div className="mt-2 overflow-x-auto">
        <div className="relative h-32 min-w-[40rem] px-6">
          <div className="relative h-full">
            <span aria-hidden className="absolute inset-y-0 start-0 rounded-md bg-warning-wash" style={{ width: `${(soon / SPAN) * 100}%` }} />
            <span aria-hidden className="absolute top-1 start-1 text-micro font-medium text-warning">{soon} Gün</span>
            <span aria-hidden className="absolute inset-x-0 bottom-5 border-t border-line-strong" />
            {ticks.map((t) =>
              pos(t.getTime()) < 98 ? (
                <span key={t.getTime()} aria-hidden className="absolute bottom-0 -translate-x-1/2 text-micro text-muted" style={{ left: `${pos(t.getTime())}%` }}>
                  {MONTHS[t.getMonth()]}
                  {t.getMonth() === 0 ? ` ${t.getFullYear()}` : ""}
                </span>
              ) : null,
            )}
            {dated.map((item, i) => {
              const size = 14 + Math.sqrt(item.value / max) * 24;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${item.id} kaydını aç: ${item.date}, ${tl(item.value)}, ${item.status}`}
                  onClick={() => onOpen(item.id)}
                  onPointerEnter={() => setHover(item.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(item.id)}
                  onBlur={() => setHover(null)}
                  className="group absolute grid size-11 -translate-x-1/2 cursor-pointer place-items-center rounded-full outline-none"
                  style={{ left: `${pos(Date.parse(item.at))}%`, bottom: 24 + (i % 3) * 22 }}
                >
                  <span aria-hidden className={cn("rounded-full ring-2 ring-overlay transition-[transform,opacity] group-hover:scale-110 group-focus-visible:ring-line-focus motion-reduce:transition-none", FILL[item.tone], hover && hover !== item.id && "opacity-40")} style={{ width: size, height: size }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <p className="mt-1 text-small text-muted">Daire büyüklüğü yıllık değer. {waiting ? `${waiting} sözleşme tarih bekliyor.` : ""}</p>
    </section>
  );
}
