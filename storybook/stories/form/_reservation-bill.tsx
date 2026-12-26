"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STAY_TAGS, TRY } from "./_data";
import { Room } from "./_reservation-room";

/** Sample prices: a base room, a charge per extra guest and per preference, each night. */
const BASE = 3200;
const EXTRA_GUEST = 600;
export const SURCHARGE: Record<string, number> = { "Deniz Manzarası": 800, "Erken Giriş": 350, "Vejetaryen Kahvaltı": 250, "Evcil Hayvan": 300 };
const MAX_TAGS = 5;

const money = new Intl.NumberFormat("tr-TR", TRY);

export function nightlyRate(tags: readonly string[], guests: number) {
  return BASE + Math.max(0, guests - 2) * EXTRA_GUEST + tags.reduce((sum, tag) => sum + (SURCHARGE[tag] ?? 0), 0);
}

export function RoomSummary({
  tags,
  onTags,
  guests,
  hour,
  nights,
  budget,
  sent,
}: {
  tags: readonly string[];
  onTags: (tags: string[]) => void;
  guests: number;
  hour: number;
  nights: number;
  budget: readonly [number, number];
  sent: boolean;
}) {
  const nightly = nightlyRate(tags, guests);
  const over = nightly - budget[1];
  const rows = [
    { label: "Oda, gecelik", value: BASE },
    ...(guests > 2 ? [{ label: `${guests - 2} ek misafir`, value: (guests - 2) * EXTRA_GUEST }] : []),
    ...tags.filter((tag) => SURCHARGE[tag]).map((tag) => ({ label: tag, value: SURCHARGE[tag] })),
  ];
  return (
    <aside aria-label="Odan ve Fiyat" className="overflow-hidden rounded-lg bg-overlay shadow-raised">
      <div className="relative">
        <Room tags={tags} guests={guests} hour={hour} />
        {sent ? (
          <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-success px-3 py-1.5 text-small font-semibold text-on-primary shadow-floating">
            <Check aria-hidden className="size-4" strokeWidth={3} />
            Talebin Otelde
          </span>
        ) : null}
      </div>
      <div className="grid gap-4 p-4 sm:p-5">
        <div>
          <p className="text-small text-muted" id="room-chips">
            Dokun, oda değişsin.
          </p>
          <div role="group" aria-labelledby="room-chips" className="mt-2 flex flex-wrap gap-1.5">
            {STAY_TAGS.map((tag) => {
              const on = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && tags.length >= MAX_TAGS}
                  onClick={() => onTags(on ? tags.filter((t) => t !== tag) : [...tags, tag])}
                  className={cn(
                    "min-h-11 rounded-full px-3.5 text-small font-semibold ring-1 transition-[background-color,color,transform] duration-150 active:scale-95 disabled:opacity-40 pointer-fine:min-h-9",
                    on ? "bg-primary text-on-primary ring-primary" : "bg-surface text-body ring-line hover:text-strong",
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <dl className="grid gap-1.5 border-t border-line-soft pt-3 text-base">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt>{row.label}</dt>
              <dd className="tabular-nums">{money.format(row.value)}</dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-3">
            <dt className="font-semibold text-strong">{nights ? `${nights} Gece Toplamı` : "Gecelik Toplam"}</dt>
            <dd className="text-title font-semibold text-strong tabular-nums">{money.format(nightly * (nights || 1))}</dd>
          </div>
        </dl>
        <p className={cn("text-small", over > 0 ? "text-strong" : "text-muted")} aria-live="polite">
          {over > 0
            ? `Gecelik fiyat bütçenin ${money.format(over)} üstünde.`
            : nights
              ? "Gecelik fiyat bütçene uyuyor. Örnek fiyatlar."
              : "Tarih seçince toplam gece sayısına göre hesaplanır. Örnek fiyatlar."}
        </p>
      </div>
    </aside>
  );
}
