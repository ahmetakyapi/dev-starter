"use client";

import { Check } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { StatusText } from "@/components/ui/status-icon";
import { TickMeter } from "@/components/ui/tick-meter";
import { cn } from "@/lib/utils";
import { CARD } from "./_dashboards";

/** The board and workload views of the project sample: the same tasks, one question each. */

export type Task = { id: string; key: string; area: string; name: string; owner: string; est: number; spent: number; finish: string; why: string; tone: "primary" | "warning" | "neutral" | "danger"; status: string; critical?: boolean };

const DONE = [
  { name: "Ödeme Sayfası Tasarımı", owner: "Duru Er", day: "20 Kas" },
  { name: "Cüzdan Ekranı", owner: "Ayşe Ural", day: "20 Kas" },
  { name: "Kart Saklama Uyarısı", owner: "Levent Bal", day: "19 Kas" },
  { name: "Tablet Yerleşimi", owner: "Ayşe Ural", day: "19 Kas" },
  { name: "Hata Metinleri", owner: "Duru Er", day: "18 Kas" },
  { name: "Sipariş Özeti Ucu", owner: "Serkan Okur", day: "17 Kas" },
  { name: "Bildirim İzni Akışı", owner: "Cem Yıldız", day: "16 Kas" },
];

const face = (name: string) => <Avatar name={name} size="sm" className="!size-6" />;
const COLUMN = "grid content-start gap-2 rounded-xl bg-surface p-3";

function ColumnTitle({ title, count }: { title: string; count: number }) {
  return (
    <h2 className="text-base font-semibold text-strong">
      {title} <span className="font-normal text-muted tabular-nums">{count}</span>
    </h2>
  );
}

export function Board({ tasks }: { tasks: readonly Task[] }) {
  const columns = [
    { title: "Engelli ya da Aşan", items: tasks.filter((t) => t.tone === "warning" || t.tone === "danger") },
    { title: "Yolda", items: tasks.filter((t) => t.tone === "primary") },
    { title: "Boşluğu Olan ve Yeni", items: tasks.filter((t) => t.tone === "neutral") },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((c) => (
        <section key={c.title} aria-label={c.title} className={COLUMN}>
          <ColumnTitle title={c.title} count={c.items.length} />
          {c.items.length ? null : <p className="text-small text-muted">Bu sütunda iş yok.</p>}
          {c.items.map((t) => (
            <article key={t.id} className={cn(CARD, "grid gap-2 p-3")}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-micro text-muted">
                  {t.key} · {t.area}
                </span>
                {t.critical ? <Badge tone="danger">Kritik</Badge> : null}
              </div>
              <div>
                <p className="font-medium text-strong">{t.name}</p>
                <p className="text-small text-muted">{t.why}</p>
              </div>
              <TickMeter label={`${t.name}, tahmin ve harcanan`} value={t.spent} max={t.est} ticks={Math.min(t.est, 10)} text={`${t.spent}/${t.est}g`} valueText={`${t.spent} gün harcandı, tahmin ${t.est} gün`} />
              <div className="flex items-center justify-between gap-2 text-small">
                <span className="flex min-w-0 items-center gap-1.5 text-body">
                  {face(t.owner)}
                  <span className="truncate">{t.owner}</span>
                </span>
                <span className="shrink-0 font-mono text-muted">{t.finish}</span>
              </div>
              <StatusText tone={t.tone}>{t.status}</StatusText>
            </article>
          ))}
        </section>
      ))}
      <section aria-label="Bu Hafta Biten" className={COLUMN}>
        <ColumnTitle title="Bu Hafta Biten" count={DONE.length} />
        <ul className={cn(CARD, "divide-y divide-line-soft px-3")}>
          {DONE.map((d) => (
            <li key={d.name} className="flex items-center gap-2.5 py-2.5">
              <Check aria-hidden className="size-4 shrink-0 text-success" />
              <span className="min-w-0 flex-1">
                <span className="block text-base text-strong">{d.name}</span>
                <span className="block text-small text-muted">
                  {d.owner} · {d.day}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Weekly hours against a 40 hour week; splitting Mine's test rounds moves 12 of them to Duru. */
const CREW = [
  { name: "Mine Tan", role: "Test", hours: 52, after: 40 },
  { name: "Serkan Okur", role: "Arka Uç", hours: 40 },
  { name: "Devrim Malkoç", role: "Arka Uç", hours: 40 },
  { name: "Levent Bal", role: "Android", hours: 38 },
  { name: "Cem Yıldız", role: "Yayın", hours: 38 },
  { name: "Ayşe Ural", role: "iOS", hours: 36 },
  { name: "Duru Er", role: "Tasarım", hours: 22, after: 34 },
];

export function Load({ tasks, split, onSplit }: { tasks: readonly Task[]; split: boolean; onSplit: (split: boolean) => void }) {
  return (
    <div className="grid gap-4">
      <section aria-label="Yük Dengesi" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface p-4 sm:px-5">
        <div className="min-w-0" aria-live="polite">
          <p className="font-medium text-strong">{split ? "Test Turu İkiye Bölündü" : "Mine 12 Saat Fazla, Duru'da 18 Saat Boş"}</p>
          <p className="text-small text-muted">{split ? "Regresyon turu Duru'da. Çıkış 15 Ara yerine 12 Ara." : "Regresyon turunu Duru alırsa çıkış 15 Ara yerine 12 Ara olur."}</p>
        </div>
        <Button variant={split ? "ghost" : "secondary"} size="sm" onClick={() => onSplit(!split)}>
          {split ? "Geri Al" : "Turu Duru'ya Ver"}
        </Button>
      </section>
      <ul aria-label="İş Yükü" className={cn(CARD, "divide-y divide-line-soft px-4 sm:px-5")}>
        {CREW.map((p) => {
          const hours = split ? (p.after ?? p.hours) : p.hours;
          const mine = tasks.filter((t) => t.owner === p.name);
          return (
            <li key={p.name} className="grid items-center gap-x-6 gap-y-2 py-3.5 lg:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1.4fr)]">
              <span className="flex items-center gap-2.5">
                <Avatar name={p.name} size="md" />
                <span>
                  <span className="block font-medium text-strong">{p.name}</span>
                  <span className="block text-small text-muted">{p.role}</span>
                </span>
              </span>
              <TickMeter label={`${p.name}, haftalık yük`} value={hours} max={40} ticks={20} text={`${hours}/40 s`} valueText={`Bu hafta ${hours} saat, kapasite 40 saat`} />
              <ul aria-label={`${p.name} işleri`} className="flex flex-wrap gap-1.5">
                {mine.map((t) => (
                  <li key={t.id} className="rounded-lg bg-surface px-2.5 py-1.5 text-small text-strong">
                    {t.name} <span className="font-mono text-muted">· {t.finish}</span>
                  </li>
                ))}
                {mine.length ? null : <li className="py-1.5 text-small text-muted">Açık işi yok</li>}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
