"use client";

import { useEffect, useState } from "react";
import { Portrait, type Look } from "@/components/demos/Portrait";
import { cn } from "@/lib/utils";

/* Who answers, whether the office is open right now, and where it is (all made up). */

const PEOPLE: Record<"support" | "sales" | "other", { name: string; role: string; line: string; look: Look }> = {
  support: { name: "Ece Yalın", role: "Destek", line: "Sipariş ve fatura sorularına ben bakıyorum.", look: { hair: "long", tone: 4, skin: 0, hairTone: 2 } },
  sales: { name: "Baran Sezer", role: "Satış", line: "İşletmene uyan planı birlikte seçelim.", look: { hair: "swoop", tone: 2, skin: 1, beard: true } },
  other: { name: "Selin Ekinci", role: "Genel", line: "Mesajını doğru kişiye ben ulaştırıyorum.", look: { hair: "curls", tone: 5, skin: 2, glasses: true } },
};

/** Office status in İstanbul for the hours listed beside it: weekdays 9-18, Saturday 10-14. */
export function officeStatus(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = get("weekday");
  const time = Number(get("hour")) * 60 + Number(get("minute"));
  const [from, to] = day === "Sun" ? [0, 0] : day === "Sat" ? [600, 840] : [540, 1080];
  if (time >= from && time < to) return { open: true, text: `Şu An Açık · ${to / 60}.00'e kadar` };
  if (time < from) return { open: false, text: `Şu An Kapalı · bugün ${from / 60 < 10 ? "0" : ""}${from / 60}.00'da açılıyor` };
  const next = day === "Fri" ? "yarın 10.00'da" : day === "Sat" ? "pazartesi 09.00'da" : "yarın 09.00'da";
  return { open: false, text: `Şu An Kapalı · ${next} açılıyor` };
}

export function Answerer({ topic }: { topic: keyof typeof PEOPLE }) {
  const person = PEOPLE[topic];
  // The clock only exists in the browser; rendering it on the server would not match.
  const [status, setStatus] = useState<ReturnType<typeof officeStatus> | null>(null);
  useEffect(() => setStatus(officeStatus(new Date())), []);
  return (
    <div className="rounded-2xl bg-surface p-5">
      <div className="flex items-center gap-4">
        <Portrait look={person.look} className="size-20 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <p className="text-small text-muted">Mesajını Okuyacak Kişi</p>
          <p className="text-title font-medium text-strong">{person.name}</p>
          <p className="text-small text-muted">{person.role} Ekibi</p>
        </div>
      </div>
      <p className="mt-3 text-base text-body">“{person.line}”</p>
      <p className="mt-3 flex min-h-6 items-center gap-2 text-base font-medium text-strong">
        {status ? (
          <>
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", status.open ? "bg-success" : "bg-warning")} />
            {status.text}
          </>
        ) : null}
      </p>
    </div>
  );
}

const mix = (color: string, amount: number) => `color-mix(in oklab, ${color} ${amount}%, var(--page-bg))`;

export function OfficeMap() {
  return (
    <svg viewBox="0 0 360 170" role="img" aria-label="Ofisin haritası: iskeleden üç dakika" className="block w-full rounded-2xl">
      <rect width="360" height="170" fill={mix("var(--text-strong)", 5)} />
      <path d="M0 0h92c-6 34 20 52 6 86S60 140 66 170H0Z" fill={mix("var(--primary)", 22)} />
      <path d="M96 46h264M84 110h276M150 0v170M236 0l20 170M316 0v170" stroke="var(--page-bg)" strokeWidth="11" fill="none" />
      <rect x="164" y="58" width="60" height="40" rx="6" fill={mix("var(--success)", 24)} />
      <rect x="54" y="96" width="44" height="10" rx="3" fill={mix("var(--text-strong)", 30)} />
      <path d="M96 101h54v9h106V92" stroke="var(--primary)" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
      <path d="M256 92c-14-18-20-26-20-36a20 20 0 0 1 40 0c0 10-6 18-20 36Z" fill="var(--primary)" />
      <circle cx="256" cy="56" r="7" fill="var(--on-primary)" />
      <text x="54" y="90" fontSize="12" fontWeight="600" fill="var(--text-strong)">İskele</text>
      <text x="160" y="134" fontSize="12" fill="var(--text-body)">Yürüyerek 3 dakika</text>
    </svg>
  );
}
