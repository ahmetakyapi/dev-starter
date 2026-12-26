"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DigitRoll } from "@/components/ui/digit-roll";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/**
 * Usage based price calculator: inputs on the left third, the breakdown on the
 * right two thirds, tier thresholds drawn on a scale. Above the limit no price
 * is invented; the screen offers a conversation instead. All prices are example
 * data for a made-up messaging product.
 */

const BASE = 750;
const INCLUDED = 100_000;
const LIMIT = 1_000_000;
const MAX = 1_200_000;
/** Price per 1.000 messages between `from` and `to`. */
const TIERS = [
  { from: INCLUDED, to: 500_000, per: 4 },
  { from: 500_000, to: LIMIT, per: 3 },
] as const;
const SEATS_INCLUDED = 3;
const SEAT = 180;
const RETENTION = { "30": 0, "90": 240, "365": 900 } as const;
type Retention = keyof typeof RETENTION;
const SUPPORT = 1_200;

const count = new Intl.NumberFormat("tr-TR");
const lira = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

export function quote(messages: number, seats: number, retention: Retention, support: boolean) {
  const lines = [{ label: "Temel Paket", note: `${count.format(INCLUDED)} mesaj ve ${SEATS_INCLUDED} kullanıcı dahil`, amount: BASE }];
  for (const tier of TIERS) {
    const used = Math.min(messages, tier.to) - tier.from;
    if (used > 0) lines.push({ label: "Ek Mesaj", note: `${count.format(used)} mesaj, her 1.000 için ${lira.format(tier.per)}`, amount: (used / 1000) * tier.per });
  }
  const extra = seats - SEATS_INCLUDED;
  if (extra > 0) lines.push({ label: "Ek Kullanıcı", note: `${count.format(extra)} kişi, kişi başı ${lira.format(SEAT)}`, amount: extra * SEAT });
  if (RETENTION[retention] > 0) lines.push({ label: "Kayıt Saklama", note: `${retention} gün`, amount: RETENTION[retention] });
  if (support) lines.push({ label: "Öncelikli Destek", note: "İlk yanıt 1 saat içinde", amount: SUPPORT });
  return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0), custom: messages > LIMIT };
}

/** Three segments sized by their share of the limit, filled up to the chosen volume. */
function TierScale({ messages }: { messages: number }) {
  const segments = [{ from: 0, to: INCLUDED, label: "Pakette" }, ...TIERS.map((t) => ({ from: t.from, to: t.to, label: `1.000 mesaj ${lira.format(t.per)}` }))];
  return (
    <ol aria-label="Mesaj Kademeleri" className="flex gap-1">
      {segments.map((segment, index) => {
        const share = Math.max(0, Math.min(1, (messages - segment.from) / (segment.to - segment.from)));
        const active = messages > segment.from && messages <= segment.to;
        return (
          <li key={segment.from} aria-current={active ? "step" : undefined} style={{ flexGrow: index === 0 ? 2 : segment.to - segment.from > 450_000 ? 5 : 4 }} className="min-w-0 basis-0">
            <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-surface-raised">
              <span className="block h-full origin-left bg-primary transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${share})` }} />
            </span>
            <span className={cn("mt-2 block text-micro", active ? "font-semibold text-strong" : "text-muted")}>{segment.label}</span>
            <span className="block text-micro text-muted tabular-nums">
              {index === 0 ? "" : "≤ "}
              {segment.to >= LIMIT ? "1 milyon" : `${count.format(segment.to / 1000)} bin`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function UsagePricing({
  defaultMessages = 250_000,
  defaultSeats = 5,
  defaultRetention = "90",
}: {
  defaultMessages?: number;
  defaultSeats?: number;
  defaultRetention?: Retention;
}) {
  const [messages, setMessages] = useState(defaultMessages);
  const [seats, setSeats] = useState(defaultSeats);
  const [retention, setRetention] = useState<Retention>(defaultRetention);
  const [support, setSupport] = useState(false);
  const [sent, setSent] = useState(false);
  const { lines, total, custom } = quote(messages, seats, retention, support);

  return (
    <section aria-labelledby="usage-title" className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-20">
      <h2 id="usage-title" className="text-display font-medium text-balance">
        Temel Paket ve Kullandığın Kadarı
      </h2>
      <p className="mt-2 max-w-xl text-read text-muted">Haberci ile e-posta ve SMS gönderiminin aylık tutarı. Fiyatlar örnektir, KDV hariçtir.</p>

      <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <form aria-label="Kullanımın" onSubmit={(e) => e.preventDefault()} className="flex min-w-0 flex-col divide-y divide-line rounded-2xl bg-surface px-5 md:px-6 *:flex *:flex-auto *:flex-col *:justify-center *:py-5">
          <div>
            <Slider label="Aylık Mesaj" value={messages} onValueChange={(v) => { setMessages(v as number); setSent(false); }} min={0} max={MAX} step={10_000} marks={[INCLUDED, 500_000, LIMIT]} />
          </div>
          <div>
            <NumberField label="Kullanıcı Sayısı" value={seats} onValueChange={(v) => setSeats(v ?? 1)} min={1} max={500} />
          </div>
          <div className="gap-1.5">
            <span className="text-small font-semibold text-strong">Kayıt Saklama Süresi</span>
            <SegmentedControl
              aria-label="Kayıt Saklama Süresi"
              value={retention}
              onValueChange={setRetention}
              options={[
                { value: "30", label: "30 Gün" },
                { value: "90", label: "90 Gün" },
                { value: "365", label: "1 Yıl" },
              ]}
            />
          </div>
          <div>
            <Switch label="Öncelikli Destek" hint={`Aylık ${lira.format(SUPPORT)}`} checked={support} onChange={(e) => setSupport(e.currentTarget.checked)} />
          </div>
        </form>

        <div className="flex min-w-0 flex-col rounded-2xl bg-overlay p-5 shadow-raised ring-1 ring-line-soft md:p-8">
          <div aria-live="polite" aria-atomic="true">
            <p className="text-base text-muted">Aylık Tahmini Tutar</p>
            {custom ? (
              <p className="mt-1 text-display font-medium text-strong">Sana Özel Fiyat</p>
            ) : (
              <p className="mt-1 text-hero font-medium text-strong">
                <DigitRoll value={total} format={{ style: "currency", currency: "TRY", maximumFractionDigits: 0 }} />
              </p>
            )}
          </div>
          <div className="mt-6">
            <TierScale messages={messages} />
          </div>
          {custom ? (
            <p className="mt-8 max-w-md text-read">
              {count.format(messages)} mesaj, liste fiyatının üst sınırı olan {count.format(LIMIT)} mesajı aşıyor. Bu hacimde fiyatı birlikte belirliyoruz.
            </p>
          ) : (
            <dl className="mt-6 divide-y divide-line-soft border-t border-line-soft">
              {lines.map((line) => (
                <div key={`${line.label}-${line.note}`} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="min-w-0">
                    <span className="block text-base font-medium text-strong">{line.label}</span>
                    <span className="block text-small text-muted">{line.note}</span>
                  </dt>
                  <dd className="shrink-0 text-base text-strong tabular-nums">{lira.format(line.amount)}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
            <Button size="lg" onClick={() => setSent(true)}>
              {custom ? "Teklif Alın" : "Bu Kullanımla Başla"}
            </Button>
            <p role="status" className="text-small text-muted">
              {sent ? (custom ? "Sırada iletişim bilgilerin var. Bir iş günü içinde ararız." : "Kullanımın kaydedildi. Sırada hesap bilgilerin var.") : "Pakete dahil olmayan mesajlar ay sonunda eklenir."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
