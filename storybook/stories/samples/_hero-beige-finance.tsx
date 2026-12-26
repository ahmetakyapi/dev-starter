"use client";

import { BarChart3 } from "lucide-react";
import { AppWindow } from "@/components/ui/app-window";
import { Sparkline } from "@/components/ui/sparkline";
import { Stat, StatGrid } from "@/components/ui/stat";
import { StatStrip } from "@/components/ui/stat-strip";
import { ToneText } from "@/components/ui/tone-text";
import { PRIMARY_BTN, SECOND_BTN, Brand, INK_FAMILY } from "./_heroes-shared";
import { LogoStrip } from "./_logo-strip";

/* 6 — Bej finans ---------------------------------------------------------- */

export function BeigeFinanceHero() {
  return (
    <section
      className="relative isolate min-h-dvh overflow-hidden"
      style={{
        ...INK_FAMILY,
        background:
          "radial-gradient(46rem 30rem at 100% -8%, color-mix(in srgb, var(--accent-warm) 34%, transparent), transparent 62%), radial-gradient(40rem 28rem at -6% 62%, color-mix(in srgb, var(--accent-warm) 18%, transparent), transparent 60%), color-mix(in srgb, var(--accent-warm) 9%, var(--page-bg))",
      }}
    >
      <div className="mx-auto max-w-6xl px-6 pb-20">
        <header className="flex justify-center pt-6">
          <div className="flex w-full max-w-lg items-center justify-between rounded-full bg-overlay py-2 pr-2 pl-5 shadow-raised">
            <Brand>Sinais</Brand>
            <a href="#fiyat" className="inline-flex h-9 items-center rounded-full bg-cta px-4 text-small font-medium text-on-brand shadow-cta">
              Uygulamayı Aç
            </a>
          </div>
        </header>
        <div className="mx-auto mt-16 max-w-3xl text-center">
          <ToneText as="h1" className="text-hero font-medium">
            Herkes için <ToneText.Soft>Sade Finans</ToneText.Soft> Yönetimi
          </ToneText>
          <p className="mx-auto mt-5 max-w-lg text-lead text-body">Gelirini ve giderini tek ekranda gör, ay sonunu tahmin etme.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#ozellikler" className={PRIMARY_BTN}>
              Özellikleri Gör
            </a>
            <a href="#fiyat" className={SECOND_BTN}>
              Demo İste
            </a>
          </div>
        </div>
        <AppWindow title="Raporlar" icon={<BarChart3 />} className="mx-auto mt-14 max-w-4xl shadow-floating">
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-4">
              <StatGrid>
                <Stat label="Toplam Gider" value="678,23" unit="₺" change={10.5} changeLabel="Geçen Aya Göre" positiveIsGood={false} />
              </StatGrid>
              <Sparkline values={[8, 6, 9, 7, 12, 10, 14]} title="Gider Eğrisi, Örnek Veri" width={240} height={40} className="mt-3" />
            </div>
            <div className="rounded-xl border border-line p-4">
              <StatGrid>
                <Stat label="Toplam Gelir" value="15.000" unit="₺" change={9.5} changeLabel="Geçen Aya Göre" />
              </StatGrid>
              <Sparkline values={[10, 11, 11, 13, 12, 15, 16]} title="Gelir Eğrisi, Örnek Veri" width={240} height={40} className="mt-3" />
            </div>
          </div>
        </AppWindow>
        <div className="mx-auto mt-14 max-w-4xl">
          <LogoStrip label="Birlikte Çalıştığımız Kurumlar" />
        </div>
        <div className="mx-auto mt-14 max-w-4xl">
          <StatStrip
            items={[
              { value: "480+", label: "Şirket" },
              { value: "%72", label: "Daha Hızlı Raporlama" },
              { value: "₺2,4 Mr", label: "İşlem Hacmi" },
            ]}
          />
          <p className="mt-4 text-center text-small text-muted">Kurum adları ve sayılar örnektir; yayına çıkmadan gerçekleriyle değiştir.</p>
        </div>
      </div>
    </section>
  );
}
