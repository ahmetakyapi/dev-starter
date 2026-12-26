"use client";

import { LiquidGlassLink } from "@/components/ui/liquid-glass";
import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { Brand, PRIMARY_BTN } from "./_heroes-shared";
import { LogoStrip } from "./_logo-strip";

/* 1 — Atmosfer ------------------------------------------------------------ */

export function AtmosphereHero() {
  return (
    <section className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-strong">
      <Wallpaper scene="alpine" className="absolute inset-0 -z-20" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim/70" />
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Brand tone="media">Kuzeyenerji</Brand>
        <a href="#fiyat" className="rounded-full bg-overlay px-4 py-2 text-small font-medium text-strong shadow-raised">
          Demo İste
        </a>
      </header>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <ToneText as="h1" tone="media" className="text-hero font-medium">
          Modern İşletmeler için <em className="font-display">Enerji</em> Takibi
        </ToneText>
        <p className="mt-5 max-w-xl text-lead text-on-brand/85">Tüketimi izle, maliyeti düşür, anlık veriyle daha akıllı sürdürülebilirlik kararları ver.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#fiyat" className={PRIMARY_BTN}>
            Demo İste
          </a>
          <LiquidGlassLink tone="media" href="#ozellikler" className="h-11 px-5 text-base font-medium">
            Nasıl Okunur
          </LiquidGlassLink>
        </div>
      </div>
      <div className="px-6 pb-10 sm:px-10">
        <LogoStrip tone="media" />
      </div>
    </section>
  );
}
