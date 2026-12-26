"use client";

import { LiquidGlassLink } from "@/components/ui/liquid-glass";
import { ToneText } from "@/components/ui/tone-text";
import { Brand, SCENE_BTN } from "./_heroes-shared";
import { LoadSky } from "./_hero-load-sky";
import { LogoStrip } from "./_logo-strip";

/* 1 — Atmosfer ------------------------------------------------------------ */

/* A dusk sky that owns its colours: the accent sinks into ink, and the page tone lifts
   it a little in the light theme and deepens it in the dark one. */
const CSS = `
.load-air {
  --sky-high: color-mix(in oklab, color-mix(in oklab, var(--primary) 24%, var(--chart-ink)) 94%, var(--page-bg));
  --sky-low: color-mix(in oklab, color-mix(in oklab, var(--primary) 58%, var(--chart-ink)) 92%, var(--page-bg));
  background:
    radial-gradient(70% 24% at 50% 90%, color-mix(in oklab, var(--warning-fill) 16%, transparent), transparent),
    linear-gradient(var(--sky-high) 30%, var(--sky-low) 90%, var(--sky-high));
}`;

/* A seeded scatter, so server and client draw the same sky. */
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 619) % 1000, y: (i * 277 + (i % 7) * 31) % 400, r: i % 9 === 0 ? 1.6 : 0.8 }));

function Stars() {
  return (
    <svg aria-hidden viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-1/2 w-full fill-on-brand/45">
      {STARS.map((star) => (
        <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} />
      ))}
    </svg>
  );
}

export function AtmosphereHero() {
  return (
    <section className="load-air relative isolate flex min-h-dvh flex-col overflow-hidden">
      <style href="hero-load-air" precedence="default">
        {CSS}
      </style>
      <Stars />
      <header className="flex items-center justify-between px-6 py-4 sm:px-10">
        <Brand tone="media">Kuzeyenerji</Brand>
        <a href="#fiyat" className={SCENE_BTN}>
          Demo İste
        </a>
      </header>
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 pt-[min(2vh,1.5rem)] text-center">
        <ToneText as="h1" tone="media" fade="in" className="text-hero font-medium max-sm:text-[2.125rem]">
          Sınır Aşılmadan <em className="font-display">Önce</em> Haberin Olsun
        </ToneText>
        <p className="mt-4 max-w-xl text-lead text-on-brand">Bütün tesislerin sayaçları tek günde toplanır. Ağır işi kaydır, tepe yük sözleşme gücünün altında kalsın.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a href="#fiyat" className={SCENE_BTN}>
            Demo İste
          </a>
          <LiquidGlassLink tone="media" href="#ozellikler" className="h-11 bg-on-brand/10 px-5 text-base font-medium">
            Nasıl Çalışır
          </LiquidGlassLink>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pt-6 sm:px-10">
        <LoadSky />
      </div>
      <div className="px-6 pt-3 pb-2 sm:px-10">
        <LogoStrip tone="media" />
      </div>
    </section>
  );
}
