"use client";

import { Check, CircleHelp, Send } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* What each agent does, drawn as a small piece of its real work. Sample records. */

const STYLE = `
.job-hatch { background: repeating-linear-gradient(135deg, var(--line) 0 4px, transparent 4px 9px); }
@media (prefers-reduced-motion: no-preference) {
  .job-in { animation: job-in 0.45s var(--ease-brand) both; animation-delay: calc(var(--i, 0) * 180ms + 120ms); }
  .job-wire { animation: job-wire 0.5s var(--ease-brand) both; animation-delay: calc(var(--i, 0) * 280ms + 400ms); transform-origin: left; }
  .job-bar { animation: job-bar 0.6s var(--ease-brand) both; animation-delay: calc(var(--i, 0) * 60ms + 120ms); transform-origin: bottom; }
}
@keyframes job-in { from { opacity: 0; transform: translateY(0.5rem); } }
@keyframes job-wire { from { transform: scaleX(0); } }
@keyframes job-bar { from { transform: scaleY(0); } }
`;

const at = (i: number) => ({ "--i": i }) as CSSProperties;
const row = "job-in flex min-h-12 items-center gap-3 rounded-lg bg-surface px-3 py-1.5";

function Result({ children, i, tone = "success" }: { children: ReactNode; i: number; tone?: "success" | "primary" }) {
  return (
    <p style={at(i)} className={cn("job-in mt-auto flex items-start gap-2 rounded-lg px-3 py-2 text-small font-medium", tone === "success" ? "bg-success-wash text-success" : "bg-primary-wash text-primary-ink")}>
      <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

function Sales() {
  const leads = [
    ["Ege Lojistik", "40 araçlık filo, rota yazılımı arıyor"],
    ["Meşe Mobilya", "İki yeni şube açtı"],
    ["Liman Gıda", "Depo müdürü ilanı yayında"],
  ];
  return (
    <>
      {leads.map(([name, note], i) => (
        <div key={name} style={at(i)} className={row}>
          <Check aria-hidden className="size-4 shrink-0 text-success" />
          <p className="min-w-0">
            <span className="block text-base font-semibold text-strong">{name}</span>
            <span className="block text-small text-muted">{note}</span>
          </p>
        </div>
      ))}
      <div style={at(3)} className="job-in flex items-start gap-3 rounded-lg border border-line p-3">
        <Send aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-ink" />
        <p className="text-small text-body">
          Merhaba Selim Bey, filonuzdaki boş dönüşleri azaltmak için on beş dakikanız olur mu?
        </p>
      </div>
      <Result i={4} tone="primary">Taslak hazır, göndermek için onayını bekliyor.</Result>
    </>
  );
}

function Support() {
  const tickets = [
    ["Faturam iki kez çekilmiş", "Muhasebe", "NA"],
    ["Şifre bağlantısı gelmiyor", "Hesap", "OT"],
    ["Kargom hasarlı geldi", "İade", "EK"],
    ["Ekip üyesi nasıl eklenir?", "Kendi Yanıtladı", "AJ"],
  ];
  return (
    <>
      {tickets.map(([text, tag, who], i) => (
        <div key={text} style={at(i)} className={row}>
          <span className="min-w-0 flex-1 text-base text-strong">{text}</span>
          <span style={at(i + 1)} className="job-in shrink-0 rounded-full bg-primary-wash px-2.5 py-0.5 text-small font-medium text-primary-ink">{tag}</span>
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-overlay text-micro font-semibold text-body ring-1 ring-line max-sm:hidden">{who}</span>
        </div>
      ))}
      <Result i={5}>Dört talep etiketlendi, biri yanıtlandı.</Result>
    </>
  );
}

function Invoice() {
  const pairs = [
    ["Kuzey Kağıt", "₺4.820", "Havale 4.820"],
    ["Bulut Sunucu", "₺1.190", "Kart 1.190"],
    ["Meydan Kargo", "₺960", "Havale 690"],
  ];
  return (
    <>
      <p className="flex justify-between px-1 text-small text-muted">
        <span>Gelen Fatura</span>
        <span>Banka Hareketi</span>
      </p>
      {pairs.map(([name, sum, bank], i) => {
        const bad = i === 2;
        return (
          <div key={name} style={at(i)} className="job-in grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,0.8fr)] items-center">
            <p className="rounded-lg bg-surface px-3 py-1.5">
              <span className="block truncate text-base font-semibold text-strong">{name}</span>
              <span className="block text-small text-muted tabular-nums">{sum}</span>
            </p>
            <span aria-hidden className={cn("job-wire h-0.5", bad ? "border-t-2 border-dashed border-warning" : "bg-success")} style={at(i)} />
            <p className={cn("rounded-lg px-3 py-3.5 text-small font-medium tabular-nums", bad ? "bg-warning-wash text-warning" : "bg-surface text-strong")}>{bank}</p>
          </div>
        );
      })}
      <p style={at(4)} className="job-in mt-auto flex items-start gap-2 rounded-lg bg-warning-wash px-3 py-2 text-small font-medium text-warning">
        <CircleHelp aria-hidden className="mt-0.5 size-4 shrink-0" />
        Meydan Kargo tutarı tutmuyor. Ödemeden önce sana soruyor.
      </p>
    </>
  );
}

function Calendar() {
  const days = ["Pzt", "Sal", "Çar", "Per", "Cum"];
  const hours = ["10.00", "11.00", "14.00", "15.00"];
  /* The result names the FIRST shared free slot, so every slot before it (day by day) is taken. */
  const [firstDay, firstHour] = [3, 2];
  const isBusy = (d: number, h: number) => d < firstDay || (d === firstDay && h < firstHour) || (d === 4 && h !== 1);
  return (
    <>
      <div className="grid grid-cols-[3rem_repeat(5,minmax(0,1fr))] gap-1 text-small">
        <span />
        {days.map((day) => (
          <span key={day} className="text-center text-muted">{day}</span>
        ))}
        {hours.map((hour, h) => (
          <div key={hour} className="contents">
            <span className="self-center text-muted tabular-nums">{hour}</span>
            {days.map((day, d) => {
              const found = d === firstDay && h === firstHour;
              return (
                <span
                  key={day}
                  style={at(found ? 4 : (d + h) % 3)}
                  className={cn("job-in grid h-12 place-items-center rounded-md", found ? "bg-primary text-on-primary" : isBusy(d, h) ? "job-hatch bg-surface" : "bg-surface")}
                >
                  {found ? <Check aria-hidden className="size-4" /> : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <Result i={5}>Üç takvimde de boş ilk saat: Perşembe 14.00.</Result>
    </>
  );
}

function Report() {
  const bars = [42, 58, 51, 74, 66, 30, 22];
  const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  return (
    <>
      <p className="flex items-baseline justify-between">
        <span className="text-small text-muted">Kapanan İş</span>
        <span className="text-heading font-semibold text-strong tabular-nums">343</span>
      </p>
      <div role="img" aria-label="Günlere göre kapanan iş: en yüksek gün Perşembe" className="flex h-40 items-end gap-2">
        {bars.map((value, i) => (
          <div key={days[i]} className="flex h-full flex-1 flex-col justify-end gap-1">
            <span style={{ height: `${value}%`, ...at(i) }} className={cn("job-bar rounded-t-md", i === 3 ? "bg-primary" : "bg-primary-soft")} />
            <span className="text-center text-micro text-muted">{days[i]}</span>
          </div>
        ))}
      </div>
      <p style={at(3)} className="job-in text-small text-body">Takılan üç işin ikisi müşteri onayı bekliyor.</p>
      <Result i={4}>Özet pazartesi 08.30'da ekibe gidecek.</Result>
    </>
  );
}

const JOBS: Record<string, () => ReactNode> = { satis: Sales, destek: Support, fatura: Invoice, takvim: Calendar, rapor: Report };

export function AgentJob({ id }: { id: string }) {
  const Job = JOBS[id] ?? Report;
  return (
    <div className="flex h-[21rem] flex-col gap-2 sm:h-[20rem]">
      <style href="focus-jobs" precedence="default">
        {STYLE}
      </style>
      <Job />
    </div>
  );
}
