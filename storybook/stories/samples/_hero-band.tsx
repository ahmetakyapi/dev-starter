"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useId, useRef, useState } from "react";
import { EASE_MOVE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { BrandNav } from "./_hero-brand-nav";
import { AwayShore, Ferry, HomeShore } from "./_hero-strait-art";
import { CTA_BTN, GHOST_BTN } from "./_exhibit-shared";

/* Daralan Bant: money crosses a strait. The band starts edge to edge and narrows into a card on scroll. */

// Sample rate and fee.
const RATE = 50;
const FEE = 45;
const AMOUNTS = [10000, 25000, 50000];
const HOME = 184000;
const AWAY = 1240;
const n = (value: number) => value.toLocaleString("tr-TR");
const COLUMN = "mx-auto w-full max-w-6xl";

type Phase = "ready" | "sailing" | "arrived";

function Balance({ place, owner, value, className }: { place: string; owner: string; value: string; className?: string }) {
  return (
    <div className={cn("min-w-0 rounded-lg bg-overlay px-3 py-2 shadow-raised sm:px-4 sm:py-3", className)}>
      <p className="text-small text-muted">
        <span className="font-medium text-strong">{place}</span> · {owner}
      </p>
      <p className="text-title font-semibold text-strong tabular-nums sm:text-heading">{value}</p>
    </div>
  );
}

/** Sun by day, the same disc reads as a moon at night; two gulls over the water. */
function Sky() {
  return (
    <svg aria-hidden viewBox="0 0 320 90" className="absolute inset-x-0 top-0 mx-auto h-20 sm:-top-10 sm:h-28">
      <circle cx="160" cy="36" r="20" style={{ fill: "color-mix(in oklab, var(--accent-warm) 55%, var(--page-bg))" }} />
      <path d="M84 40q7-8 14 0q7-8 14 0M214 58q5-6 10 0q5-6 10 0" fill="none" strokeWidth="2" strokeLinecap="round" style={{ stroke: "var(--text-muted)" }} />
    </svg>
  );
}

function Crossing() {
  const reduce = useReducedMotion();
  const id = useId();
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState<Phase>("ready");
  const [ledger, setLedger] = useState({ home: HOME, away: AWAY });
  const amount = AMOUNTS[step]!;
  const arrives = amount / RATE;
  const across = phase !== "ready";
  const short = phase === "ready" && ledger.home < amount + FEE;

  function send() {
    setLedger((l) => ({ home: l.home - amount - FEE, away: l.away }));
    setPhase("sailing");
    if (reduce) land();
  }
  function land() {
    setLedger((l) => ({ ...l, away: l.away + arrives }));
    setPhase("arrived");
  }

  const status = short ? `Bakiye yetmiyor: ₺${n(ledger.home)} kaldı.${ledger.home < AMOUNTS[0]! + FEE ? "" : " Daha küçük bir tutar seç."}` : {
    ready: `Vapura yüklendi: ₺${n(amount)}, karşıda ${n(arrives)} € olur.`,
    sailing: "Vapur boğazda. Kur sabit kaldı.",
    arrived: `Yanaştı. Tedarikçine ${n(arrives)} € ulaştı.`,
  }[phase];

  return (
    // The sky, the hills and the water run edge to edge; what can be read or pressed stays in the card width.
    <div className="relative">
        <div className={cn(COLUMN, "relative z-10 flex items-start justify-between gap-3 px-6 pt-3 sm:pt-6")}>
          <Balance place="İzmir" owner="Sen" value={`₺${n(ledger.home)}`} />
          <Balance place="Midilli" owner="Tedarikçin" value={`${n(ledger.away)} €`} className="text-right" />
        </div>

        <div className="relative h-48 sm:h-72">
          <Sky />
          <svg aria-hidden viewBox="0 0 800 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[3.25rem] h-20 w-full sm:bottom-16">
            <path d="M0 100V62Q70 30 140 52T300 58T440 36T600 62T800 30V100Z" style={{ fill: "color-mix(in oklab, var(--primary) 18%, var(--page-bg))" }} />
          </svg>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-14 sm:h-[4.5rem]" style={{ background: "linear-gradient(color-mix(in oklab, var(--primary) 42%, var(--page-bg)), color-mix(in oklab, var(--primary) 58%, var(--page-bg)))" }} />
          <div className={cn(COLUMN, "@container relative h-full px-3 [--fw:clamp(6.5rem,21cqw,15rem)]")}>
          <HomeShore className="absolute bottom-0 left-0 h-32 w-[31%] sm:h-64 sm:w-[29%]" />
          <AwayShore className="absolute right-0 bottom-0 h-32 w-[31%] sm:h-64 sm:w-[29%]" />
          <div className="absolute bottom-2 left-[22%] right-[calc(22%+var(--fw))] sm:left-[28%] sm:right-[calc(28%+var(--fw))]">
            <m.div
              initial={false}
              animate={{ x: across ? "100%" : "0%" }}
              transition={{ duration: reduce ? 0 : across ? 3.2 : 1.2, ease: EASE_MOVE }}
              onAnimationComplete={() => phase === "sailing" && land()}
              data-phase={phase}
            >
              <div className="w-[var(--fw)]">
                <Ferry crates={step + 1} />
              </div>
            </m.div>
          </div>
          </div>
          <svg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full">
            <defs>
              <pattern id={id} width="56" height="20" patternUnits="userSpaceOnUse">
                <path d="M4 8Q12 3 20 8M32 16Q40 11 48 16" fill="none" strokeWidth="2" strokeLinecap="round" style={{ stroke: "color-mix(in oklab, var(--page-bg) 60%, transparent)" }} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
          </svg>
        </div>

        <div className="relative px-5 py-3 sm:px-10 sm:py-5" style={{ background: "color-mix(in oklab, var(--primary) 58%, var(--page-bg))" }}>
          <div className="mx-auto grid max-w-[69rem] gap-3 rounded-xl bg-overlay p-3 shadow-floating sm:p-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-6">
            <fieldset>
              <legend className="sr-only">Gönderilecek Tutar</legend>
              <div className="flex gap-1.5">
                {AMOUNTS.map((value, i) => (
                  <label key={value} className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-4 text-base font-medium whitespace-nowrap text-body tabular-nums ring-1 ring-line ring-inset has-checked:bg-primary has-checked:text-on-primary has-checked:ring-primary has-disabled:cursor-default has-focus-visible:ring-2 has-focus-visible:ring-line-focus">
                    <input type="radio" name="strait-amount" className="sr-only" checked={i === step} disabled={phase === "sailing"} onChange={() => { setStep(i); setPhase("ready"); }} />
                    ₺{n(value)}
                  </label>
                ))}
              </div>
            </fieldset>
            <p role="status" className="text-base text-body">
              <span className="block font-medium text-strong">{status}</span>
              <span className="block text-small text-muted">1 € = ₺{n(RATE)} · Ücret ₺{n(FEE)} · Örnek tutarlar</span>
            </p>
            <button
              type="button"
              aria-disabled={phase === "sailing"}
              onClick={() => (short ? setLedger({ home: HOME, away: AWAY }) : phase === "ready" ? send() : phase === "arrived" ? setPhase("ready") : undefined)}
              className={cn(CTA_BTN, "w-full justify-center lg:w-48", phase === "sailing" && "opacity-70")}
            >
              {short ? "Örneği Sıfırla" : phase === "ready" ? "Karşıya Gönder" : phase === "sailing" ? "Yolda" : "Yeni Gönderim"}
            </button>
          </div>
        </div>
    </div>
  );
}

/** Edge to edge at first, a card once scrolled. Reduced motion shows the card. */
function NarrowingBand() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.32", "start 0"] });
  const clip = useTransform(scrollYProgress, (p) => `inset(0 calc(${p} * max(0.75rem, 50% - 36rem)) round ${p * 1.75}rem)`);
  return (
    <m.div
      ref={ref}
      style={{ clipPath: reduce ? "inset(0 max(0.75rem, 50% - 36rem) round 1.75rem)" : clip, background: "linear-gradient(color-mix(in oklab, var(--primary) 5%, var(--page-bg)), color-mix(in oklab, var(--primary) 14%, var(--page-bg)))" }}
    >
      <Crossing />
    </m.div>
  );
}

export function BandHero() {
  return (
    <section className="relative isolate overflow-x-clip pb-16">
      <div className="mx-auto max-w-6xl px-6">
        <BrandNav brand="İskele" mark={<path d="M3 17q3 3 6 0t6 0t6 0M5 14l1-5h12l1 5M9 9V5h6v4" />} links={["Ürünler", "Ücretler", "Güvenlik"]} cta="Hesap Aç" />
        <div className="grid gap-4 pt-6 pb-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pt-10">
          <h1 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-medium tracking-[-0.04em] text-strong">
            <span className="block">Paran Karşıya</span>
            <span className="block text-primary-ink">Aynı Gün Geçsin</span>
          </h1>
          <div className="grid max-w-[40ch] gap-3">
            <p className="text-read text-body">Yurt dışındaki tedarikçine lira gönder, euro olarak yanaşsın. Kuru onayladığın an sabitlenir.</p>
            <div>
              <a href="#fiyat" className={GHOST_BTN}>
                Ücretleri Gör
              </a>
            </div>
          </div>
        </div>
      </div>
      <NarrowingBand />
    </section>
  );
}
