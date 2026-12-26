"use client";

import { BarChart3, CalendarClock, LifeBuoy, Search, Wallet } from "lucide-react";
import { FocusStack, type FocusItem } from "@/components/ui/focus-stack";
import { ToneText } from "@/components/ui/tone-text";
import { PRIMARY_BTN, SECOND_BTN } from "./_heroes-shared";

/* 3 — Odak yığını --------------------------------------------------------- */

const AGENTS: readonly FocusItem[] = [
  { id: "satis", icon: <Search />, title: "Satış Ajanı", subtitle: "Aday araştırır, ilk teması kurar" },
  { id: "destek", icon: <LifeBuoy />, title: "Destek Ajanı", subtitle: "Talepleri etiketler ve yönlendirir" },
  { id: "fatura", icon: <Wallet />, title: "Fatura Ajanı", subtitle: "Gelen faturaları eşleştirir" },
  { id: "takvim", icon: <CalendarClock />, title: "Takvim Ajanı", subtitle: "Toplantı saatlerini bulur" },
  { id: "rapor", icon: <BarChart3 />, title: "Rapor Ajanı", subtitle: "Haftalık özeti hazırlar" },
];

export function FocusStackHero() {
  // A clean page ground with one soft light behind the stack; the full mesh turned grey-blue in dark.
  return (
    <section className="min-h-dvh bg-page bg-[radial-gradient(44rem_34rem_at_78%_50%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]">
      <div className="mx-auto grid min-h-dvh max-w-6xl content-center items-center gap-10 px-6 py-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <ToneText as="h1" className="text-hero font-medium">
            Elle Yaptığın Tekrar Eden İşleri <em className="font-display">Ajanlara</em> Bırak
          </ToneText>
          <p className="mt-5 max-w-lg text-lead text-body">İş birikiyor, ekip bir işten ötekine koşuyor. Tekrarlayan akışları otomatiğe bağla.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#ozellikler" className={PRIMARY_BTN}>
              Ajanları İncele
            </a>
            <a href="#fiyat" className={SECOND_BTN}>
              Bize Yaz
            </a>
          </div>
        </div>
        {/* Five items show one neighbour on each side. Neighbours dim a little and
            never blur: ghosted, blurred cards read as a rendering fault. */}
        <div className="mx-auto w-full max-w-md [&_.ui-focus-item]:![filter:none] [&_.ui-focus-item:not([aria-current]):not([aria-hidden])]:!opacity-85">
          <FocusStack label="Hazır Ajanlar" items={AGENTS} />
        </div>
      </div>
    </section>
  );
}
