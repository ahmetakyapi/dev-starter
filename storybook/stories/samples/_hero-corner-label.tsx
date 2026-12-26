"use client";

import { ArrowRight } from "lucide-react";
import { CornerLabel } from "@/components/ui/corner-label";
import { DockingNav } from "@/components/ui/docking-nav";
import { ToneText } from "@/components/ui/tone-text";
import { cn } from "@/lib/utils";
import { SCENE_BTN, Brand } from "./_heroes-shared";
import { ThreeReports } from "./_hero-three-reports";

/* 4 — Köşe etiketi -------------------------------------------------------- */

/* A dim room that owns its colours: a wall, a floor line where the three piles stand. */
const CSS = `
.report-room {
  --wall: color-mix(in oklab, color-mix(in oklab, var(--primary) 16%, var(--chart-ink)) 93%, var(--page-bg));
  --lamp: color-mix(in oklab, color-mix(in oklab, var(--primary) 46%, var(--chart-ink)) 93%, var(--page-bg));
  background: radial-gradient(60% 70% at 72% 46%, var(--lamp), var(--wall));
}
@media (max-width: 1023px) { .report-room { background: radial-gradient(110% 45% at 50% 70%, var(--lamp), var(--wall)); } }`;

export function CornerLabelHero() {
  return (
    <section className="report-room relative isolate flex min-h-dvh flex-col justify-end overflow-hidden">
      <style href="hero-report-room" precedence="default">
        {CSS}
      </style>
      <DockingNav
        brand={<Brand>Netiz</Brand>}
        links={[
          { href: "#ozellikler", label: "Ürün" },
          { href: "#fiyat", label: "Fiyat" },
        ]}
        action={
          <a href="#fiyat" className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-small font-medium text-on-primary">
            Demo İste
          </a>
        }
      />
      <div className="flex flex-col gap-6 px-6 pt-22 pb-4 sm:px-16 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-12">
        <div className="lg:pb-8">
          <CornerLabel tone="media">Ortak Karar Katmanı</CornerLabel>
          <ToneText as="h1" tone="media" className="mt-4 sm:mt-6 text-[clamp(3.25rem,8vw,7.5rem)] leading-[0.98] font-medium tracking-tight">
            Üç Rapordan
            <br />
            Tek Sayı
          </ToneText>
          <p className="mt-4 max-w-md sm:mt-6 text-lead text-on-brand">Satış, stok ve finans aynı tanımla hesaplasın; toplantıda sayı değil karar konuşulsun.</p>
          <a href="#fiyat" className={cn(SCENE_BTN, "mt-5 sm:mt-7")}>
            Demo İste
            <ArrowRight aria-hidden className="size-4" />
          </a>
        </div>
        <div className="flex justify-center lg:w-[52%] lg:max-w-2xl">
          <ThreeReports />
        </div>
      </div>
    </section>
  );
}
