"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/checkbox";
import { DigitRoll } from "@/components/ui/digit-roll";
import { SortableList, type SortableItem } from "@/components/ui/sortable-list";
import { StatusPicker, type Status } from "@/components/ui/status-icon";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/**
 * Feature section without cards: cells are separated only by 1px rules and by
 * proportion (2:1, then 1:1). Every cell holds a small scene that works, built
 * from catalogue components. Customers and prices are made up (repair service).
 */

function Cell({ title, text, wide = false, children }: { title: string; text: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-8 px-4 py-8 md:px-8 md:py-10 lg:min-h-[32rem]">
      <div className="flex flex-1 flex-col justify-center">
        <div className={cn("mx-auto w-full", wide ? "max-w-xl" : "max-w-md")}>{children}</div>
      </div>
      <div>
        <h3 className="text-title font-medium">{title}</h3>
        <p className="mt-1 max-w-md text-base text-muted">{text}</p>
      </div>
    </div>
  );
}

const JOBS: readonly { id: string; time: string; customer: string; job: string; status: Status }[] = [
  { id: "a", time: "09:00", customer: "Nihan Erdem", job: "Kombi yıllık bakımı", status: "done" },
  { id: "b", time: "10:30", customer: "Çınar Apartmanı", job: "Asansör boşluğunda su kaçağı", status: "progress" },
  { id: "c", time: "13:00", customer: "Umut Kurt", job: "Klima montajı", status: "todo" },
  { id: "d", time: "15:30", customer: "Ada Fırını", job: "Fırın bacası temizliği", status: "todo" },
  { id: "e", time: "17:00", customer: "Sevgi Tan", job: "Radyatör vanası değişimi", status: "blocked" },
];

function JobBoard() {
  const [status, setStatus] = useState<Record<string, Status>>(() => Object.fromEntries(JOBS.map((j) => [j.id, j.status])));
  const done = JOBS.filter((j) => status[j.id] === "done").length;
  return (
    <div>
      <p className="mb-2 text-small text-muted" aria-live="polite">
        Bugün <span className="font-semibold text-strong tabular-nums">{done}</span> / {JOBS.length} iş tamamlandı
      </p>
      <ul>
        {JOBS.map((job) => (
          <li key={job.id} className="flex items-center gap-3 py-2">
            <StatusPicker label={`Durum, ${job.customer}`} value={status[job.id]} onValueChange={(next) => setStatus((s) => ({ ...s, [job.id]: next }))} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-medium text-strong">{job.customer}</span>
              <span className="block truncate text-small text-muted">{job.job}</span>
            </span>
            <time className="text-small text-muted">{job.time}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Notices() {
  const [onWay, setOnWay] = useState(true);
  const [survey, setSurvey] = useState(false);
  return (
    <div>
      <Switch label="Yola Çıkınca Haber Ver" checked={onWay} onChange={(e) => setOnWay(e.currentTarget.checked)} />
      <Switch label="İş Bitince Puan İste" checked={survey} onChange={(e) => setSurvey(e.currentTarget.checked)} />
      <div aria-live="polite" className="mt-5 grid min-h-36 content-start gap-2">
        {onWay ? <p className="w-fit max-w-[18rem] rounded-xl rounded-bl-sm bg-surface-raised px-4 py-2.5 text-base text-strong">Ustamız yola çıktı. Tahmini varış 10:25.</p> : null}
        {survey ? <p className="w-fit max-w-[18rem] rounded-xl rounded-bl-sm bg-surface-raised px-4 py-2.5 text-base text-strong">İşimiz bitti. Bizi puanlar mısın?</p> : null}
        {!onWay && !survey ? <p className="text-small text-muted">Müşteriye mesaj gitmeyecek.</p> : null}
      </div>
    </div>
  );
}

const PARTS = [
  { id: "visit", label: "Servis Ücreti", price: 600 },
  { id: "valve", label: "Termostatik Vana", price: 850 },
  { id: "labor", label: "Bir Saat İşçilik", price: 750 },
  { id: "flush", label: "Tesisat Yıkama", price: 1400 },
];
const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

function QuoteBuilder() {
  const [picked, setPicked] = useState<readonly string[]>(["visit", "valve"]);
  const total = PARTS.filter((p) => picked.includes(p.id)).reduce((sum, p) => sum + p.price, 0);
  return (
    <div>
      <div className="grid">
        {PARTS.map((part) => (
          <Checkbox
            key={part.id}
            label={part.label}
            hint={lira.format(part.price)}
            checked={picked.includes(part.id)}
            onChange={(e) => {
              const on = e.currentTarget.checked;
              setPicked((list) => (on ? [...list, part.id] : list.filter((id) => id !== part.id)));
            }}
          />
        ))}
      </div>
      <p className="mt-4 flex items-baseline justify-between border-t border-line pt-3" aria-live="polite">
        <span className="text-base text-muted">Teklif Toplamı</span>
        <DigitRoll value={total} format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }} className="text-heading font-medium text-strong" />
      </p>
    </div>
  );
}

const STOPS: readonly SortableItem[] = [
  { id: "1", label: "Bostanlı, Nihan Erdem" },
  { id: "2", label: "Karşıyaka, Çınar Apartmanı" },
  { id: "3", label: "Alsancak, Ada Fırını" },
  { id: "4", label: "Göztepe, Umut Kurt" },
];

export function RuledFeatures() {
  const [started, setStarted] = useState(false);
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
          <Cell wide title="İşin Durumu Tek Dokunuşla Değişir" text="Ekip sahadan günceller, ofis aynı anda görür.">
            <JobBoard />
          </Cell>
          <Cell title="Müşteri Aramadan Bilir" text="Hangi mesajın gideceğine sen karar verirsin.">
            <Notices />
          </Cell>
        </div>
        <div className="grid divide-y divide-line border-t border-line md:grid-cols-2 md:divide-x md:divide-y-0">
          <Cell title="Teklif Kapıda Çıkar" text="Parçayı işaretle, tutar hazır olsun.">
            <QuoteBuilder />
          </Cell>
          <Cell title="Yarının Rotasını Sen Sırala" text="Durakları sürükle ya da klavyeyle taşı.">
            <SortableList label="Yarının Durakları" defaultItems={STOPS} undoable />
          </Cell>
        </div>
      </div>
    </section>
  );
}
