"use client";

import { BarChart3, CalendarClock, LifeBuoy, Mail, Search, Wallet } from "lucide-react";
import { FocusStack, type FocusItem } from "@/components/ui/focus-stack";
import { MeshGradient } from "@/components/ui/mesh-gradient";
import { ToneText } from "@/components/ui/tone-text";
import { PRIMARY_BTN, SECOND_BTN } from "./_heroes-shared";

/* 3 — Odak yığını --------------------------------------------------------- */

const AGENTS: readonly FocusItem[] = [
  { id: "satis", icon: <Search />, title: "Satış Ajanı", subtitle: "Aday araştırır, ilk teması kurar" },
  { id: "destek", icon: <LifeBuoy />, title: "Destek Ajanı", subtitle: "Talepleri etiketler ve yönlendirir" },
  { id: "fatura", icon: <Wallet />, title: "Fatura Ajanı", subtitle: "Gelen faturaları eşleştirir" },
  { id: "takvim", icon: <CalendarClock />, title: "Takvim Ajanı", subtitle: "Toplantı saatlerini bulur" },
  { id: "rapor", icon: <BarChart3 />, title: "Rapor Ajanı", subtitle: "Haftalık özeti hazırlar" },
  { id: "posta", icon: <Mail />, title: "Posta Ajanı", subtitle: "Yanıt taslaklarını yazar" },
];

export function FocusStackHero() {
  return (
    <MeshGradient tone="primary" intensity="soft" as="section" className="min-h-dvh">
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
        <div className="mx-auto w-full max-w-md">
          <FocusStack label="Hazır Ajanlar" items={AGENTS} />
        </div>
      </div>
    </MeshGradient>
  );
}
