"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Portrait, type Look } from "@/components/demos/Portrait";
import { StatStrip } from "@/components/ui/stat-strip";
import { ToneText } from "@/components/ui/tone-text";

/* 4 — Numbers and a voice: one month of money, before and after ----------- */

const CATEGORIES = [
  { name: "Kira ve Fatura", color: "var(--chart-2)" },
  { name: "Market", color: "var(--chart-5)" },
  { name: "Abonelik", color: "var(--chart-4)" },
  { name: "Birikim", color: "var(--chart-1)" },
] as const;

type Voice = { name: string; role: string; look: Look; quote: string; income: number; before: readonly number[]; after: readonly number[] };

/* Shares of the month in percent, in the order of CATEGORIES. Made up. */
const VOICES: readonly Voice[] = [
  { name: "Nil Aras", role: "Kullanıcı", look: { hair: "long", tone: 3, skin: 0, hairTone: 1 }, income: 42_000, before: [48, 33, 15, 4], after: [46, 28, 6, 20], quote: "Her kuruşun nereye gittiğini görüyorum. Ay sonunda bütçem artık sürpriz çıkarmıyor." },
  { name: "Baran Ateş", role: "Serbest Tasarımcı", look: { hair: "swoop", tone: 2, skin: 1, beard: true }, income: 56_000, before: [39, 42, 17, 2], after: [39, 31, 8, 22], quote: "Unuttuğum üç aboneliği ilk hafta buldum. O para artık her ay kenara gidiyor." },
  { name: "Lale Sönmez", role: "Öğretmen", look: { hair: "bob", tone: 6, skin: 2, glasses: true }, income: 38_000, before: [55, 34, 9, 2], after: [53, 30, 5, 12], quote: "Market harcamasını haftaya bölünce ay sonunu beklemek zorunda kalmadım." },
];

const money = (value: number) => `₺${value.toLocaleString("tr-TR")}`;

function Segmented<T>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex w-fit gap-1 rounded-full bg-surface-raised p-1">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 rounded-full px-4 text-base font-semibold text-muted transition-[background-color,color,scale] duration-200 hover:text-strong active:scale-[0.96] aria-pressed:bg-overlay aria-pressed:text-strong aria-pressed:shadow-raised"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Month() {
  const card = useRef<HTMLDivElement>(null);
  const inView = useInView(card, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [person, setPerson] = useState(0);
  const [after, setAfter] = useState(true);
  const chosen = useRef(false);

  // Shows the old month until it is seen, then lets it become the new one.
  useEffect(() => {
    if (reduced || chosen.current) return;
    if (!inView) {
      setAfter(false);
      return;
    }
    const timer = setTimeout(() => setAfter(true), 700);
    return () => clearTimeout(timer);
  }, [inView, reduced]);

  const voice = VOICES[person];
  const shares = after ? voice.after : voice.before;

  return (
    <div ref={card} className="flex flex-col gap-6 rounded-2xl bg-surface p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-semibold text-strong">
          Bir Ayın Parası <span className="ml-1 rounded-full bg-warning-wash px-2 py-0.5 text-micro text-warning">Örnek</span>
        </p>
        <Segmented
          label="Dönem"
          value={after}
          onChange={(next) => {
            chosen.current = true;
            setAfter(next);
          }}
          options={[{ value: false, label: "Önce" }, { value: true, label: "Sonra" }]}
        />
      </div>

      <div>
        {/* Each slice is a full-width bar moved and narrowed with transforms. */}
        <div aria-hidden className="relative h-10 overflow-hidden rounded-lg bg-surface-raised">
          {CATEGORIES.map((category, index) => (
            <span
              key={category.name}
              className="absolute inset-0 origin-left border-r-2 border-page transition-transform duration-700 ease-brand motion-reduce:transition-none"
              style={{ background: category.color, transform: `translateX(${shares.slice(0, index).reduce((sum, share) => sum + share, 0)}%) scaleX(${shares[index] / 100})` } as CSSProperties}
            />
          ))}
        </div>
        <dl className="mt-4 divide-y divide-line-soft">
          {CATEGORIES.map((category, index) => (
            <div key={category.name} className="flex min-h-11 items-center gap-3 py-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: category.color }} />
              <dt className="flex-1 text-base text-body">{category.name}</dt>
              <dd className="text-small text-muted tabular-nums">%{shares[index]}</dd>
              <dd className="w-20 text-right text-base font-semibold text-strong tabular-nums">{money((voice.income * shares[index]) / 100)}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Stacked in one cell so the card keeps the height of the longest voice. */}
      <div className="grid border-t border-line pt-6">
        {VOICES.map((item, index) => (
          <figure
            key={item.name}
            aria-hidden={index !== person || undefined}
            className="col-start-1 row-start-1 flex flex-col gap-4 transition-[opacity,translate,visibility] duration-500 ease-brand data-[on=false]:invisible data-[on=false]:translate-y-2 data-[on=false]:opacity-0 motion-reduce:transition-none"
            data-on={index === person}
          >
            <blockquote className="text-lead font-medium text-pretty text-strong">“{item.quote}”</blockquote>
            <figcaption className="flex items-center gap-3">
              <Portrait look={item.look} className="size-12 rounded-full" />
              <span>
                <span className="block text-base font-semibold text-strong">{item.name}</span>
                <span className="block text-small text-muted">{item.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div role="group" aria-label="Kişi Seç" className="flex gap-2">
        {VOICES.map((item, index) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={index === person}
            aria-label={item.name}
            onClick={() => setPerson(index)}
            className="grid size-12 place-items-center rounded-full opacity-60 ring-primary transition-[opacity,scale,box-shadow] duration-200 hover:opacity-100 active:scale-95 aria-pressed:opacity-100 aria-pressed:ring-2"
          >
            <Portrait look={item.look} className="size-10 rounded-full" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function NumbersAndQuote() {
  return (
    <section className="@container mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-2">
        <div className="flex flex-col justify-center gap-12">
          <div>
            <ToneText as="h2" className="text-display font-medium">
              Paranın Nereye <ToneText.Soft>Gittiğini</ToneText.Soft> Görenler
            </ToneText>
            <p className="mt-4 max-w-md text-lead text-muted">Hesapları bağladıktan üç ay sonra aynı maaş, başka bir ay.</p>
          </div>
          <StatStrip
            divided={false}
            numberClassName="font-sans whitespace-nowrap"
            className="!grid-cols-2 gap-x-4 gap-y-8 [&>div]:items-start [&>div]:border-t [&>div]:border-line [&>div]:px-0 [&>div]:pt-4 [&>div]:text-left"
            items={[
              { value: "%98,6", label: "İşlem Başarı Oranı" },
              { value: "₺11.840", label: "Ortalama Tasarruf" },
              { value: "%81", label: "Birikimi Artan Kullanıcı" },
              { value: "47.320", label: "Dünya Genelinde Kullanıcı" },
            ]}
          />
        </div>
        <Month />
      </div>
      <p className="mt-6 text-small text-muted">Bu sayılar ve kişiler örnektir; yayına çıkmadan önce kaynaklı gerçek bilgiyle değiştir.</p>
    </section>
  );
}
