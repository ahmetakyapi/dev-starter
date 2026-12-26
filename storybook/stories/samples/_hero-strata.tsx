"use client";

import { CreditCard } from "lucide-react";
import { AppWindow } from "@/components/ui/app-window";
import { ArtMat } from "@/components/ui/art-mat";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/ui/bar-list";
import { HeadMark } from "@/components/ui/head-mark";
import { StackedBarChart } from "@/components/ui/stacked-bar-chart";
import { Nav } from "./_exhibit-shared";
import { INK_FAMILY } from "./_heroes-shared";

/* Boya Katmanı */

export function StrataHero() {
  return (
    <section className="relative isolate overflow-x-clip" style={INK_FAMILY}>
      <div className="mx-auto max-w-6xl px-6">
        <Nav brand="Kement" links={["Platform", "Ödemeler", "Yönlendirme", "Fiyat"]} cta="Başla" center />
        <div className="mx-auto grid max-w-4xl justify-items-center gap-5 pt-16 pb-14 text-center">
          <h1 className="font-display text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance text-strong">
            Online Satışta <HeadMark icon={<CreditCard />}>Yeni</HeadMark> <em className="font-normal italic">Dönem</em>
          </h1>
          <p className="text-lead text-body">Her satış kanalında tek ödeme ekranı.</p>
          <a href="#fiyat" className="inline-flex h-11 items-center rounded-full bg-cta px-6 text-base font-medium text-on-brand shadow-cta outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2">
            Hemen Başla
          </a>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        <ArtMat variant="strata" tone="earth" edge="torn" pad="md" className="max-[22rem]:p-2">
          <AppWindow title="Ödeme Yöntemine Göre Satış (Örnek)" icon={<CreditCard className="size-3.5" />}>
            <div className="grid grid-cols-1 gap-6 p-3 sm:p-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-small text-muted">Dönüşüm</p>
                    <p className="font-display text-display font-medium tracking-[-0.03em] text-strong">%7,35</p>
                  </div>
                  <Badge tone="success">+%2,65</Badge>
                </div>
                <StackedBarChart
                  title="Gün ve Ödeme Yöntemine Göre Satış, Örnek Veri"
                  height="h-48"
                  series={[{ name: "Kart", color: 1 }, { name: "Cüzdan", color: 3 }]}
                  data={[
                    { label: "12 Nis", values: [5, 3] },
                    { label: "13 Nis", values: [3, 2] },
                    { label: "14 Nis", values: [8, 4] },
                    { label: "15 Nis", values: [6, 4] },
                    { label: "16 Nis", values: [4, 2] },
                    { label: "17 Nis", values: [7, 3] },
                  ]}
                />
              </div>
              <BarList
                title="Ürüne Göre"
                items={[
                  { label: "Kaktüs Tişört", value: 1342 },
                  { label: "Kapüşonlu", value: 1200 },
                  { label: "Kot Ceket", value: 1022 },
                  { label: "Termos", value: 456 },
                ]}
              />
            </div>
          </AppWindow>
        </ArtMat>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-12">
        <p className="max-w-[24ch] text-read text-muted">Müşterin nasıl ödemek isterse istesin, hepsi aynı ekranda.</p>
        <ul className="flex flex-wrap items-center gap-x-10 gap-y-3 text-title text-soft" aria-label="Örnek Ödeme Yöntemleri">
          {["Kart", "Cüzdan", "Havale", "Taksit", "Kripto"].map((m) => (
            <li key={m} className="font-semibold tracking-tight">{m}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
