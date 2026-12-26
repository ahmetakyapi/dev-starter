"use client";

import { ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { ToneText } from "@/components/ui/tone-text";
import { Ad, HOOKS } from "./_hero-horizon-art";
import { PRIMARY_BTN, Brand } from "./_heroes-shared";

/* 5 — Ufuk ---------------------------------------------------------------- */

/** Monthly ad spend and what the studio makes for it (sample figures). */
const PLANS = [
  { spend: "₺250.000", concepts: 6, pages: 1, mails: 2 },
  { spend: "₺500.000", concepts: 9, pages: 2, mails: 4 },
  { spend: "₺1.000.000", concepts: 12, pages: 3, mails: 6 },
  { spend: "₺2.000.000", concepts: 16, pages: 4, mails: 8 },
  { spend: "₺4.000.000", concepts: HOOKS.length, pages: 5, mails: 10 },
] as const;

/* The first ads stand on the horizon; every further one rises into the sky above them. */
const CSS = `
.ad-wall { --per: 4; display: flex; flex-wrap: wrap-reverse; justify-content: center; align-content: flex-start; gap: .5rem; }
.ad-wall > li { width: calc((100% - (var(--per) - 1) * .5rem) / var(--per)); container-type: inline-size; animation: ad-rise .5s cubic-bezier(.22,1,.36,1) both; }
@media (min-width: 64rem) { .ad-wall { --per: var(--wide); gap: .75rem; max-width: min(72rem, calc(var(--wide) * var(--cap) + (var(--wide) - 1) * .75rem + 3rem)); } .ad-wall > li { max-width: var(--cap); width: calc((100% - (var(--per) - 1) * .75rem) / var(--per)); } }
.ad-face { position: relative; aspect-ratio: 4 / 5; overflow: hidden; border-radius: .625rem; box-shadow: var(--shadow-sm); }
.ad-hook { position: relative; z-index: 1; display: block; padding: max(.5rem, 8cqw) max(.5rem, 8cqw) 0; font-size: max(.6875rem, 11cqw); font-weight: 700; line-height: 1.1; letter-spacing: -.01em; }
.ad-range { appearance: none; width: 100%; height: 2.75rem; background: transparent; cursor: pointer; }
.ad-range::-webkit-slider-runnable-track { height: .5rem; border-radius: 999px; background: linear-gradient(to right, var(--primary) var(--done), var(--chart-track) var(--done)); }
.ad-range::-moz-range-track { height: .5rem; border-radius: 999px; background: linear-gradient(to right, var(--primary) var(--done), var(--chart-track) var(--done)); }
.ad-range::-webkit-slider-thumb { appearance: none; width: 1.75rem; height: 1.75rem; margin-top: -.625rem; border-radius: 999px; border: .375rem solid var(--primary); background: var(--page-bg); box-shadow: var(--shadow-md); }
.ad-range::-moz-range-thumb { width: 1rem; height: 1rem; border-radius: 999px; border: .375rem solid var(--primary); background: var(--page-bg); }
.ad-range:focus-visible { outline: 2px solid var(--line-focus); outline-offset: 2px; border-radius: 999px; }
@keyframes ad-rise { from { transform: translateY(1.5rem); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ad-wall > li { animation: none; } }`;

export function HorizonHero() {
  const [level, setLevel] = useState(2);
  const plan = PLANS[level];
  const summary = `Ayda ${plan.spend} harcamaya ${plan.concepts} reklam kavramı, ${plan.pages} açılış sayfası ve ${plan.mails} e-posta`;

  return (
    <div className="bg-page">
      <style href="sample-ad-wall" precedence="default">
        {CSS}
      </style>
      <header className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-5">
        <nav aria-label="Ana Menü" className="flex gap-5 text-base text-body">
          <a href="#ozellikler" className="inline-flex h-11 items-center">Hizmetler</a>
          <a href="#fiyat" className="inline-flex h-11 items-center max-[22.5rem]:hidden">Fiyat</a>
        </nav>
        <Brand>Statik</Brand>
        <div className="flex justify-end">
          <a href="#fiyat" className="inline-flex h-11 items-center rounded-full border border-line bg-overlay px-4 text-small font-medium whitespace-nowrap text-strong shadow-raised">
            Bize Yaz
          </a>
        </div>
      </header>

      <section aria-label="Giriş">
        <div className="mx-auto max-w-3xl px-4 pt-4 text-center sm:px-6">
          <ToneText as="h1" className="text-display font-medium sm:text-hero">
            Harcama Büyüdükçe <em className="font-display">Kreatif</em> Büyür
          </ToneText>
          <p className="mx-auto mt-4 max-w-xl text-lead text-muted">Aynı ürüne her ay yeni açılar: reklam kavramı, açılış sayfası ve e-posta.</p>
        </div>

        <div className="mx-auto mt-6 grid max-w-4xl items-center gap-x-8 gap-y-3 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="flex items-baseline justify-between gap-3 text-base text-muted">
              <label htmlFor="ad-spend">Aylık Reklam Harcaması</label>
              <span className="text-title font-semibold text-strong tabular-nums">{plan.spend}</span>
            </p>
            <input
              id="ad-spend"
              type="range"
              min={0}
              max={PLANS.length - 1}
              value={level}
              onChange={(event) => setLevel(Number(event.target.value))}
              aria-valuetext={summary}
              className="ad-range"
              style={{ "--done": `${(level / (PLANS.length - 1)) * 100}%` } as CSSProperties}
            />
            <p role="status" className="text-base text-body">
              <strong className="font-semibold text-strong">{plan.concepts} kavram</strong>, {plan.pages} açılış sayfası, {plan.mails} e-posta
              <span className="text-muted max-sm:block"><span className="max-sm:hidden"> · </span>Kaydır, üretim büyüsün</span>
            </p>
          </div>
          <a href="#fiyat" className={`${PRIMARY_BTN} justify-center`}>
            Görüşme Ayarla
            <ArrowRight aria-hidden className="size-4" />
          </a>
        </div>

        <div className="relative mt-6 overflow-hidden">
          {/* Sky behind the ads, ground under them: the horizon they rise from. */}
          <div aria-hidden className="absolute inset-x-0 top-0 bottom-12 bg-linear-to-b from-transparent to-primary-wash" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 border-t border-line bg-surface" />
          <ul
            aria-label={`Örnek Marka için ${plan.concepts} Reklam Kavramı`}
            className="ad-wall relative mx-auto max-w-6xl px-4 pb-9 sm:px-6 lg:min-h-[23rem]"
            style={{ "--wide": plan.concepts > 6 ? Math.ceil(plan.concepts / 2) : 6, "--cap": plan.concepts > 6 ? "9rem" : "11rem" } as CSSProperties}
          >
            {HOOKS.slice(0, plan.concepts).map((hook, i) => (
              <li key={hook}>
                <Ad index={i} />
              </li>
            ))}
          </ul>
        </div>
        <p className="bg-surface pb-3 text-center text-micro text-muted">Marka, sayılar ve reklamlar örnektir.</p>
      </section>
    </div>
  );
}
