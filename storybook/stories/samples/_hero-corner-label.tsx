"use client";

import { ArrowRight } from "lucide-react";
import { CornerLabel } from "@/components/ui/corner-label";
import { DockingNav } from "@/components/ui/docking-nav";
import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { cn } from "@/lib/utils";
import { PRIMARY_BTN, Brand } from "./_heroes-shared";

/* 4 — Köşe etiketi -------------------------------------------------------- */

export function CornerLabelHero() {
  return (
    <section className="relative isolate flex min-h-dvh flex-col justify-end overflow-hidden bg-strong">
      <Wallpaper scene="summit" className="absolute inset-0 -z-20" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim/35" />
      <DockingNav
        brand={<Brand>Netiz</Brand>}
        links={[
          { href: "#ozellikler", label: "Ürün" },
          { href: "#fiyat", label: "Fiyat" },
        ]}
        action={
          <a href="#fiyat" className="inline-flex h-9 items-center rounded-full bg-cta px-4 text-small font-medium text-on-brand shadow-cta">
            Demo İste
          </a>
        }
      />
      <div className="px-6 pb-14 sm:px-16 sm:pb-20">
        <CornerLabel tone="media">Ortak Karar Katmanı</CornerLabel>
        <ToneText as="h1" tone="media" className="mt-8 max-w-4xl text-hero font-medium">
          Önemli Olanı Gör.
          <br />
          Kesinlikle Karar Ver.
        </ToneText>
        <p className="mt-6 max-w-lg text-lead text-on-brand/85">Dağınık veriyi tek katmanda topla; ekip aynı sayıya bakıp aynı kararı versin.</p>
        <a href="#fiyat" className={cn(PRIMARY_BTN, "mt-8")}>
          Demo İste
          <ArrowRight aria-hidden className="size-4" />
        </a>
      </div>
    </section>
  );
}
