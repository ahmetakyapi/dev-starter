"use client";

import { ArrowRight } from "lucide-react";
import { Announcement } from "@/components/ui/announcement";
import { Badge } from "@/components/ui/badge";
import { FloatCard, FloatCards } from "@/components/ui/float-cards";
import { PatternBackground } from "@/components/ui/pattern-bg";
import { Sparkline } from "@/components/ui/sparkline";
import { Stat } from "@/components/ui/stat";
import { ToneText } from "@/components/ui/tone-text";
import { cn } from "@/lib/utils";
import { PRIMARY_BTN, SECOND_BTN } from "./_heroes-shared";

/* 2 — Süzülen kartlar ----------------------------------------------------- */

const CARD = "rounded-2xl border border-line bg-overlay p-4 shadow-floating";

export function FloatCardsHero() {
  return (
    <section className="relative isolate bg-page">
      <PatternBackground pattern="dot-grid" fade="center" glow="spotlight" tone="primary" className="-z-10" />
      <div className="flex justify-center px-6 pt-8">
        <Announcement href="#ozellikler" tag="Yeni">
          Dört Yeni Rapor Şablonu Yayında
        </Announcement>
      </div>
      <FloatCards className="md:min-h-[38rem]">
        <FloatCard at={{ left: "7%", top: "12%" }} rotate={-5} depth={1} className={cn(CARD, "w-64")}>
          <Stat label="Aylık Gelir" value="1.240.000" unit="₺" change={2.4} changeLabel="Geçen Aya Göre" />
        </FloatCard>
        <FloatCard at={{ right: "6%", top: "9%" }} rotate={4} depth={2} delay={1.2} className={cn(CARD, "w-60")}>
          <p className="text-small text-muted">Kampanya Durumu</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone="success" dot>
              Yayında
            </Badge>
            <Badge tone="warning" dot>
              Onay Bekliyor
            </Badge>
          </div>
        </FloatCard>
        <FloatCard at={{ left: "9%", bottom: "9%" }} rotate={3} depth={2} delay={0.6} className={cn(CARD, "w-72")}>
          <p className="text-small text-muted">Son 30 Gün</p>
          <Sparkline values={[12, 18, 14, 22, 20, 28, 26, 34, 31, 40]} title="Son 30 Gün Satış Eğrisi, Örnek Veri" width={220} height={48} className="mt-2" />
        </FloatCard>
        <FloatCard at={{ right: "8%", bottom: "11%" }} rotate={-3} depth={1} delay={1.8} className={cn(CARD, "w-64")}>
          <Stat label="Açık Talep" value="38" change={-6} changeLabel="Dünden" positiveIsGood={false} />
        </FloatCard>
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center justify-center px-6 pt-14 pb-8 text-center md:min-h-[38rem] md:py-16">
          <ToneText as="h1" className="text-hero font-medium">
            Satışın İşletim Sistemi, <em className="font-display">Tek</em> Panoda
          </ToneText>
          <p className="mt-5 max-w-lg text-lead text-muted">Aday, kampanya ve gelir takibini tek yerde topla; ekip aynı sayıya bakar.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#fiyat" className={PRIMARY_BTN}>
              Ücretsiz Dene
              <ArrowRight aria-hidden className="size-4" />
            </a>
            <a href="#ozellikler" className={SECOND_BTN}>
              Nasıl Çalışır
            </a>
          </div>
        </div>
        <ul aria-label="Panodan Örnekler" className="relative z-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-10 md:hidden [scrollbar-width:none]">
          <li className={cn(CARD, "w-64 shrink-0 snap-center")}>
            <Stat label="Aylık Gelir" value="1.240.000" unit="₺" change={2.4} changeLabel="Geçen Aya Göre" />
          </li>
          <li className={cn(CARD, "w-64 shrink-0 snap-center")}>
            <Stat label="Açık Talep" value="38" change={-6} changeLabel="Dünden" positiveIsGood={false} />
          </li>
          <li className={cn(CARD, "w-64 shrink-0 snap-center")}>
            <p className="text-small text-muted">Son 30 Gün</p>
            <Sparkline values={[12, 18, 14, 22, 20, 28, 26, 34, 31, 40]} title="Son 30 Gün Satış Eğrisi, Örnek Veri" width={200} height={48} className="mt-2" />
          </li>
        </ul>
      </FloatCards>
    </section>
  );
}
