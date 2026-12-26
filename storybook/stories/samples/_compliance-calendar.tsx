"use client";

import { Mail, MailCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Stamp } from "@/components/ui/stamp";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/**
 * Legal deadlines on a five-week wall calendar: each notice sits on its last
 * day, sent ones are sealed. Picking a notice type elsewhere lights its
 * envelopes here; "Gönder" seals one.
 */

export type Notice = { id: string; type: string; short: string; unit: string; day: number; sent: boolean; due: string };

/* Day 0 is Monday 2 November 2026; today is Saturday 21 November. */
const TODAY = 19;
export const NOTICES: readonly Notice[] = [
  { id: "b5", type: "Bakım Ziyareti Bildirimi", short: "Bakım", unit: "Meşe Sokak 31", day: 3, sent: true, due: "5 Kas" },
  { id: "b4", type: "Sözleşme Yenileme Bildirimi", short: "Yenileme", unit: "Rıhtım Caddesi 2", day: 10, sent: true, due: "12 Kas" },
  { id: "b1", type: "Kira Artış Bildirimi", short: "Kira Artış", unit: "Çınarlı Sitesi, 4B", day: 25, sent: false, due: "Cuma 17:00, 27 Kas" },
  { id: "b2", type: "Tahliye İhtarı", short: "Tahliye", unit: "Tuz Sokak 8, 2A", day: 28, sent: false, due: "30 Kas" },
  { id: "b3", type: "Depozito İade Bildirimi", short: "Depozito", unit: "Kavak Sokak 9", day: 32, sent: false, due: "4 Ara" },
];

const LETTER: Record<string, string> = {
  b1: "Sayın kiracı, sözleşmenizin yenileme döneminde kira bedeliniz yeniden belirlenmiştir. Yeni tutar ve dayanağı ektedir.",
  b2: "Sayın kiracı, ödenmeyen kira bedelleri için yasal süre başlamıştır. Ödeme planı seçenekleri ektedir.",
  b3: "Sayın kiracı, depozitonuzun iade hesabı ve kesinti dökümü ektedir.",
  b4: "Sayın kiracı, yenilenen sözleşmeniz imzaya hazırdır.",
  b5: "Sayın kiracı, bakım ziyareti için önerilen gün ve saat ektedir.",
};

const dayNo = (i: number) => (i < 29 ? i + 2 : i - 28);
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function DeadlineCalendar({ focus, sent, onSend }: { focus: string | null; sent: ReadonlySet<string>; onSend: (id: string) => void }) {
  const [picked, setPicked] = useState("b1");
  // Lighting a type also opens its letter (state adjusted during render).
  const [seen, setSeen] = useState(focus);
  if (seen !== focus) {
    setSeen(focus);
    const match = NOTICES.find((n) => n.type === focus);
    if (match) setPicked(match.id);
  }
  const notice = NOTICES.find((n) => n.id === picked) ?? NOTICES[0];
  const done = sent.has(notice.id);
  const left = notice.day - TODAY;

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0">
        <div aria-hidden className="grid grid-cols-7 gap-1 pb-1 text-center text-micro text-muted">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div role="group" aria-label="Yasal Süre Takvimi" className="grid grid-cols-7 gap-1">
          {Array.from({ length: 35 }, (_, i) => {
            const n = NOTICES.find((x) => x.day === i);
            const today = i === TODAY;
            const inWindow = i > TODAY && i <= 25;
            const sealed = n ? sent.has(n.id) : false;
            const dimmed = focus !== null && n && n.type !== focus;
            return (
              <div key={i} className={cn("flex min-h-14 flex-col gap-1 rounded-md p-1 sm:min-h-16", i < TODAY ? "bg-surface/60" : inWindow ? "bg-warning-wash" : "bg-surface", today && "ring-2 ring-primary")}>
                <span className={cn("text-micro tabular-nums", today ? "font-semibold text-strong" : "text-muted")}>
                  {dayNo(i)}
                  {i === 0 || i === 29 ? ` ${i ? "Ara" : "Kas"}` : ""}
                  {today ? <span className="max-sm:sr-only"> · Bugün</span> : null}
                </span>
                {n ? (
                  <button
                    type="button"
                    aria-pressed={picked === n.id}
                    aria-label={`${n.type}, ${n.unit}, son gün ${n.due}, ${sealed ? "gönderildi" : "gönderilecek"}`}
                    onClick={() => setPicked(n.id)}
                    className={cn(
                      "flex min-h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md px-1 text-micro font-semibold shadow-raised ring-1 transition-[opacity,transform] hover:-translate-y-0.5 motion-reduce:transition-none sm:flex-row sm:gap-1.5",
                      sealed ? "bg-overlay text-body ring-line" : n.id === "b1" ? "bg-warning-fill text-on-warning-fill ring-warning" : "bg-overlay text-strong ring-line-strong",
                      picked === n.id && "ring-2 ring-strong",
                      dimmed && "opacity-30",
                      focus === n.type && "scale-105",
                    )}
                  >
                    {sealed ? <MailCheck aria-hidden className="size-4 text-success" /> : <Mail aria-hidden className="size-4" />}
                    <span className="max-sm:sr-only">{n.short}</span>
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* The picked notice as a letter waiting for its postmark. */}
      <article aria-label="Seçili Bildirim" className="relative flex flex-col gap-3 overflow-hidden rounded-lg bg-surface p-4 ring-1 ring-line">
        <svg aria-hidden viewBox="0 0 288 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-7 w-full">
          <path d="M0 0 L144 36 L288 0" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="mt-6">
          <p className="text-small text-muted">{notice.unit}</p>
          <h3 className="text-read font-semibold text-strong">{notice.type}</h3>
          <p className="mt-1 text-small text-body">Son gün {notice.due} · Kayıtlı e-posta</p>
        </div>
        <p className="rounded-md bg-overlay p-3 text-small text-body ring-1 ring-line-soft">{LETTER[notice.id]}</p>
        <div className="mt-auto flex min-h-14 items-end justify-between gap-3">
          {done ? (
            <Stamp tone="success" label="Gönderildi" size="sm" />
          ) : (
            <>
              <p className={cn("text-title font-semibold tabular-nums", left <= 6 ? "text-warning" : "text-strong")}>
                {left}
                <span className="ms-1 text-small font-medium text-muted">gün kaldı</span>
              </p>
              <Button
                variant="brand"
                size="sm"
                onClick={() => {
                  onSend(notice.id);
                  toast.success("Bildirim Gönderildi", { description: `${notice.type}: ${notice.unit}` });
                }}
              >
                Gönder
              </Button>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
