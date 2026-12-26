"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { DigitRoll } from "@/components/ui/digit-roll";
import { SortableList } from "@/components/ui/sortable-list";
import { StatusPicker, type Status } from "@/components/ui/status-icon";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Phone, RouteMap } from "./_ruled-features-art";

/**
 * Feature section without cards: cells are separated only by 1px rules and by
 * proportion (2:1, then 1:1). All four cells read one service day: the job order
 * and statuses drive the customer's phone, the quote and the route map.
 * Customers, places and prices are made up (repair service).
 */

function Cell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6 px-4 py-8 md:px-8 md:py-9">
      <div>
        <h3 className="text-title font-medium text-strong">{title}</h3>
        <p className="mt-1 max-w-md text-base text-muted">{text}</p>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-4">{children}</div>
    </div>
  );
}

const JOBS = {
  a: { customer: "Nihan Erdem", job: "Kombi yıllık bakımı", place: "Bostanlı", x: 56, y: 40, status: "done" },
  b: { customer: "Çınar Apartmanı", job: "Asansör boşluğunda su kaçağı", place: "Karşıyaka", x: 160, y: 38, status: "progress" },
  c: { customer: "Ada Fırını", job: "Fırın bacası temizliği", place: "Alsancak", x: 296, y: 118, status: "todo" },
  d: { customer: "Umut Kurt", job: "Klima montajı", place: "Göztepe", x: 120, y: 134, status: "todo" },
} as const satisfies Record<string, { customer: string; job: string; place: string; x: number; y: number; status: Status }>;
type JobId = keyof typeof JOBS;
/* Times belong to the slot, so moving a stop gives it that slot's time. */
const SLOTS = ["09:00", "10:30", "13:00", "15:30"];

const PARTS = [
  { id: "visit", label: "Servis Ücreti", price: 600 },
  { id: "valve", label: "Termostatik Vana", price: 850 },
  { id: "labor", label: "Bir Saat İşçilik", price: 750 },
  { id: "flush", label: "Tesisat Yıkama", price: 1400 },
];
/* Every job starts with its own quote, so moving on never carries one customer's price to the next. */
const FIRST_QUOTE: Record<JobId, readonly string[]> = { a: ["visit", "labor"], b: ["visit", "valve"], c: ["visit", "flush"], d: ["visit", "labor"] };
const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

export function RuledFeatures() {
  const [started, setStarted] = useState(false);
  const [order, setOrder] = useState<readonly JobId[]>(["a", "b", "c", "d"]);
  const [status, setStatus] = useState<Record<JobId, Status>>(() => ({ a: JOBS.a.status, b: JOBS.b.status, c: JOBS.c.status, d: JOBS.d.status }));
  const [onWay, setOnWay] = useState(true);
  const [survey, setSurvey] = useState(false);
  const [quotes, setQuotes] = useState<Partial<Record<JobId, readonly string[]>>>({});

  const current = order.find((id) => status[id] === "progress") ?? order.find((id) => status[id] === "todo") ?? order[order.length - 1]!;
  const slot = (id: JobId) => SLOTS[order.indexOf(id)]!;
  const quoteOf = (id: JobId) => quotes[id] ?? FIRST_QUOTE[id];
  const totalOf = (id: JobId) => PARTS.filter((p) => quoteOf(id).includes(p.id)).reduce((sum, p) => sum + p.price, 0);
  const picked = quoteOf(current);
  const total = totalOf(current);
  const done = order.filter((id) => status[id] === "done");
  const rated = done[done.length - 1];

  const messages = [
    ...(survey && rated ? [{ id: "survey", time: slot(rated), text: `${JOBS[rated].customer}, işimiz bitti. Bizi puanlar mısın?` }] : []),
    ...(onWay && status[current] !== "done" ? [{ id: "way", time: slot(current), text: status[current] === "progress" ? "Ustamız yola çıktı, birazdan kapında." : "Sıradaki durak sensin. Yola çıkınca haber vereceğiz." }] : []),
    ...(onWay && total > 0 && status[current] !== "done" ? [{ id: "quote", time: slot(current), text: `Teklifin hazır: ${lira.format(total)}` }] : []),
  ];

  return (
    <section aria-labelledby="ruled-title" className="mx-auto w-full max-w-7xl py-12 md:px-6 md:py-20">
      <div className="flex flex-col items-start gap-5 px-4 pb-8 md:px-0 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="ruled-title" className="max-w-2xl text-display font-medium text-balance">
          Ustanın Günü Tek Ekranda Akar
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={() => setStarted(true)}>
            Ücretsiz Dene
          </Button>
          <p role="status" className="text-small text-muted">
            {started ? "Deneme hesabın için sıradaki adıma geçiyoruz." : "Usta Defteri, küçük servis ekipleri için."}
          </p>
        </div>
      </div>

      <div className="border-y border-line md:border-x">
        <div className="grid divide-y divide-line lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:divide-x lg:divide-y-0">
          <Cell title="İşin Durumu Tek Dokunuşla Değişir" text="Bir işi bitir: telefon, teklif ve harita sıradaki müşteriye geçer.">
            <ol className="grid flex-1 auto-rows-fr gap-2">
              {order.map((id) => (
                <li key={id} className={cn("grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-2xl px-3 py-3 ring-1 ring-inset transition-colors sm:grid-cols-[3.25rem_minmax(0,1fr)_auto_auto] sm:px-4", id === current && status[id] !== "done" ? "bg-primary-wash ring-primary" : "ring-line-soft")}>
                  <time className="text-base font-medium text-strong tabular-nums">{slot(id)}</time>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-medium text-strong">{JOBS[id].customer}</span>
                    <span className="block truncate text-small text-muted">{JOBS[id].job}</span>
                  </span>
                  <span className="hidden text-small font-medium text-body tabular-nums sm:block">{id === current || quotes[id] || status[id] === "done" ? lira.format(totalOf(id)) : ""}</span>
                  <span className="col-start-2 justify-self-start sm:col-start-auto sm:w-36 sm:justify-self-end [&>*]:max-w-full">
                    <StatusPicker label={`Durum, ${JOBS[id].customer}`} value={status[id]} onValueChange={(next) => setStatus((s) => ({ ...s, [id]: next }))} />
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-small text-muted" aria-live="polite">
              Bugün <span className="font-semibold text-strong tabular-nums">{done.length}</span> / {order.length} iş tamamlandı
            </p>
          </Cell>
          <Cell title="Müşteri Aramadan Bilir" text="Hangi mesajın gideceğine sen karar verirsin.">
            <Phone name={JOBS[current].customer} messages={messages} />
            <div>
              <Switch label="Yola Çıkınca Haber Ver" checked={onWay} onChange={(e) => setOnWay(e.currentTarget.checked)} />
              <Switch label="İş Bitince Puan İste" checked={survey} onChange={(e) => setSurvey(e.currentTarget.checked)} />
            </div>
          </Cell>
        </div>
        <div className="grid divide-y divide-line border-t border-line lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <Cell title="Teklif Kapıda Çıkar" text={`${JOBS[current].customer} için parçayı işaretle, tutar müşteriye gitsin.`}>
            <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
              {PARTS.map((part) => (
                <Checkbox
                  key={part.id}
                  label={part.label}
                  hint={lira.format(part.price)}
                  checked={picked.includes(part.id)}
                  onChange={(e) => {
                    const on = e.currentTarget.checked;
                    setQuotes((all) => ({ ...all, [current]: on ? [...picked, part.id] : picked.filter((key) => key !== part.id) }));
                  }}
                />
              ))}
            </div>
            <div className="flex flex-1 flex-col rounded-2xl bg-surface p-5">
              <p className="flex items-baseline justify-between gap-3 text-small text-muted">
                <span className="truncate font-medium text-strong">{JOBS[current].customer}</span>
                <span className="shrink-0 tabular-nums">Teklif · {slot(current)}</span>
              </p>
              <ul className="mt-3 grid gap-2 text-base">
                {PARTS.filter((part) => picked.includes(part.id)).map((part) => (
                  <li key={part.id} className="flex items-baseline gap-2">
                    <span className="text-body">{part.label}</span>
                    <span aria-hidden className="flex-1 border-b border-dotted border-line-strong" />
                    <span className="text-strong tabular-nums">{lira.format(part.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex items-baseline justify-between gap-3 border-t border-line pt-4" aria-live="polite">
                <span className="text-base text-muted">Teklif Toplamı</span>
                <DigitRoll value={total} format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }} className="text-heading font-medium text-strong" />
              </p>
            </div>
          </Cell>
          <Cell title="Günün Rotasını Sen Sırala" text="Durağı sürükle ya da klavyeyle taşı; saatler ve harita yeniden dizilir.">
            <RouteMap stops={order.map((id) => ({ id, ...JOBS[id], done: status[id] === "done", current: id === current && status[id] !== "done" }))} />
            <SortableList
              label="Günün Durakları"
              items={order.map((id) => ({ id, label: `${JOBS[id].place}, ${JOBS[id].customer}` }))}
              onReorder={(next) => setOrder(next.map((item) => item.id as JobId))}
              undoable
            />
          </Cell>
        </div>
      </div>
    </section>
  );
}
