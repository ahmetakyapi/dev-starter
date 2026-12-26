"use client";

import { ArrowRight, CalendarClock, Check, FileText, ReceiptText, Target } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Announcement } from "@/components/ui/announcement";
import { FloatCards } from "@/components/ui/float-cards";
import { PatternBackground } from "@/components/ui/pattern-bg";
import { ToneText } from "@/components/ui/tone-text";
import { cn } from "@/lib/utils";
import { PRIMARY_BTN, SECOND_BTN } from "./_heroes-shared";

/* 2 — Süzülen kartlar ----------------------------------------------------- */

/** One sample deal, told by four parts of the product. Index = stage. */
const STAGES = [
  { name: "Görüşme", next: "Teklifi Gönder", date: "14 Ocak", quote: "Taslak", weight: 0.2, invoice: "Teklif Bekleniyor", said: "Görüşme kaydedildi" },
  { name: "Teklif", next: "Onay için Ara", date: "17 Ocak", quote: "Gönderildi", weight: 0.4, invoice: "Taslak Hazır", said: "Teklif gönderildi" },
  { name: "Onay", next: "Ödemeyi Hatırlat", date: "1 Şubat", quote: "Onaylandı", weight: 1, invoice: "Kesildi", said: "Teklif onaylandı" },
  { name: "Tahsilat", next: "Yenilemeyi Konuş", date: "12 Mart", quote: "Onaylandı", weight: 1, invoice: "Ödendi", said: "Tahsilat işlendi" },
] as const;
const AMOUNT = 180_000;
const BOOKED = 1_160_000;
const GOAL = 1_500_000;
const money = (value: number) => `₺${value.toLocaleString("tr-TR")}`;

/* Cards drift into place once; the one the stage is about then straightens and lifts. */
const CSS = `
@keyframes deal-drift { from { translate: var(--dx) var(--dy); } to { translate: 0 0; } }
.deal-card { rotate: var(--r); transition: rotate .45s cubic-bezier(.22,1,.36,1), transform .45s cubic-bezier(.22,1,.36,1), box-shadow .3s; animation: deal-drift 1.4s cubic-bezier(.22,1,.36,1) both; }
.deal-card[data-now] { rotate: 0deg; transform: translateY(-6px); box-shadow: 0 0 0 2px var(--primary), var(--shadow-overlay); }
@media (min-width: 80rem) { .deal-card { position: absolute; width: 16rem; } }
@media (max-width: 47.99rem) { .deal-card { rotate: 0deg; } .deal-card[data-now] { transform: none; } }
@media (prefers-reduced-motion: reduce) { .deal-card { animation: none; transition: none; } }`;

function DealCard({ now, icon, title, className, at, children }: { now: boolean; icon: ReactNode; title: string; className: string; at: [r: string, dx: string, dy: string]; children: ReactNode }) {
  return (
    <li
      data-now={now || undefined}
      className={cn("deal-card flex min-w-0 flex-col rounded-2xl border border-line bg-overlay p-3 text-left shadow-floating sm:p-4", className)}
      style={{ "--r": at[0], "--dx": at[1], "--dy": at[2] } as CSSProperties}
    >
      <p className="flex items-center gap-2 text-small text-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-primary-ink">
        {icon}
        {title}
      </p>
      {children}
    </li>
  );
}

const Chip = ({ done, children }: { done: boolean; children: ReactNode }) => (
  <span className={cn("mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-small font-medium", done ? "bg-success-wash text-success" : "bg-surface-raised text-body")}>
    {done ? <Check aria-hidden className="size-3.5" /> : null}
    {children}
  </span>
);

export function FloatCardsHero() {
  const [stage, setStage] = useState(1);
  const now = STAGES[stage];
  const share = AMOUNT * now.weight;
  const total = BOOKED + share;

  return (
    <section className="relative isolate bg-page">
      <style href="sample-deal-cards" precedence="default">
        {CSS}
      </style>
      <PatternBackground pattern="dot-grid" fade="center" tone="primary" className="-z-10" />
      <div className="flex justify-center px-4 pt-6">
        <Announcement href="#ozellikler" tag="Yeni">
          Dört Yeni Rapor Şablonu Yayında
        </Announcement>
      </div>
      <FloatCards>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-8 pb-10 sm:px-6 xl:min-h-[38rem] xl:justify-center">
          <div className="relative z-10 max-w-2xl text-center">
            <ToneText as="h1" className="text-display font-medium sm:text-hero">
              <span className="block">Satışı Bir Kez İşle</span> <em className="font-display">Her Yerde</em> Görünsün
            </ToneText>
            <p className="mx-auto mt-4 max-w-md text-lead text-muted">Aday, teklif, hedef ve tahsilat aynı satıştan beslenir; ekip aynı sayıya bakar.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="#fiyat" className={PRIMARY_BTN}>
                Ücretsiz Dene
                <ArrowRight aria-hidden className="size-4" />
              </a>
              <a href="#ozellikler" className={SECOND_BTN}>
                Nasıl Çalışır
              </a>
            </div>
            <fieldset className="mx-auto mt-8 max-w-xl">
              <legend className="mx-auto text-small text-muted">Ege Lojistik Satışını İlerlet, Kartları İzle</legend>
              <div className="mt-2 grid grid-cols-4 gap-1 rounded-full border border-line bg-overlay p-1 shadow-raised">
                {STAGES.map((item, i) => (
                  <label
                    key={item.name}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center justify-center rounded-full px-1 text-base font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-line-focus has-focus-visible:ring-offset-2",
                      i === stage ? "bg-primary text-on-primary" : i < stage ? "bg-primary-wash text-primary-ink" : "text-body hover:bg-surface",
                    )}
                  >
                    <input type="radio" name="deal-stage" value={item.name} checked={i === stage} onChange={() => setStage(i)} className="sr-only" />
                    {item.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <p role="status" className="mt-3 min-h-12 text-base text-body">
              {now.said}. Ay sonu tahmini {money(total)}, sıradaki iş {now.date} günü.
            </p>
          </div>

          <ul aria-label="Aynı Satışın Dört Görünümü, Örnek Veri" className="mt-4 grid w-full max-w-2xl grid-cols-2 gap-3 sm:gap-5 xl:static xl:mt-0 xl:contents">
            <DealCard now={stage === 0} icon={<CalendarClock aria-hidden />} title="Aday Kartı" className="xl:top-10 xl:left-6" at={["-4deg", "3rem", "2rem"]}>
              <p className="mt-2 text-read font-semibold text-strong">Ege Lojistik</p>
              <p className="text-small text-muted">Selin Aksoy, Operasyon</p>
              <p className="mt-3 border-t border-line-soft pt-3 text-small text-muted">Sıradaki İş · {now.date}</p>
              <p className="text-base font-medium text-strong">{now.next}</p>
            </DealCard>
            <DealCard now={stage === 1} icon={<FileText aria-hidden />} title="Teklif" className="xl:top-16 xl:right-6" at={["3deg", "-3rem", "2rem"]}>
              <p className="mt-2 text-heading font-semibold text-strong tabular-nums">{money(AMOUNT)}</p>
              <p className="text-small text-muted">40 araçlık filo takibi</p>
              <Chip done={stage >= 2}>{now.quote}</Chip>
            </DealCard>
            <DealCard now={stage === 2} icon={<Target aria-hidden />} title="Ocak Hedefi" className="xl:bottom-14 xl:left-10" at={["3deg", "3rem", "-2rem"]}>
              <p className="mt-2 text-heading font-semibold text-strong tabular-nums">{money(total)}</p>
              <div aria-hidden className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-chart-track">
                <span className="bg-primary/45" style={{ width: `${(BOOKED / GOAL) * 100}%` }} />
                <span className="bg-primary transition-[width] duration-500" style={{ width: `${(share / GOAL) * 100}%` }} />
              </div>
              <p className="mt-2 text-small text-muted">Bu satıştan {money(share)}</p>
            </DealCard>
            <DealCard now={stage === 3} icon={<ReceiptText aria-hidden />} title="Fatura" className="xl:right-10 xl:bottom-10" at={["-3deg", "-3rem", "-2rem"]}>
              <p className="mt-2 text-read font-semibold text-strong tabular-nums">EL-2026-014</p>
              <p className="text-small text-muted">Vade 1 Şubat</p>
              <Chip done={stage === 3}>{now.invoice}</Chip>
            </DealCard>
          </ul>
        </div>
      </FloatCards>
    </section>
  );
}
