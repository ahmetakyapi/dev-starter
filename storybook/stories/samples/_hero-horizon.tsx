"use client";

import { ArrowRight, Inbox, PenLine } from "lucide-react";
import { AppWindow } from "@/components/ui/app-window";
import { Badge } from "@/components/ui/badge";
import { HorizonScene } from "@/components/ui/horizon-scene";
import { ToneText } from "@/components/ui/tone-text";
import { Wallpaper } from "@/components/ui/wallpaper";
import { cn } from "@/lib/utils";
import { PRIMARY_BTN, Brand } from "./_heroes-shared";

/* 5 — Ufuk ---------------------------------------------------------------- */

export function HorizonHero() {
  return (
    <div className="bg-page">
      <header className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-5">
        <nav aria-label="Ana Menü" className="flex gap-5 text-base text-body">
          <a href="#ozellikler">Hizmetler</a>
          <a href="#fiyat" className="max-[22.5rem]:hidden">Fiyat</a>
        </nav>
        <Brand>Statik</Brand>
        <div className="flex justify-end">
          <a href="#fiyat" className="inline-flex h-10 items-center rounded-full bg-cta px-4 text-small font-medium whitespace-nowrap text-on-brand shadow-cta">
            Görüşme Ayarla
          </a>
        </div>
      </header>
      <HorizonScene
        peek="lg"
        fade="lg"
        frame={
          <AppWindow title="Onay Kuyruğu" icon={<Inbox />} focused>
            <div className="grid gap-4 p-4 sm:grid-cols-[1fr_16rem]">
              <ul className="grid gap-2">
                {["Bahar kampanyası, kare 1", "Bahar kampanyası, kare 2", "İndirim bülteni"].map((item) => (
                  <li key={item} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2.5 text-base text-strong">
                    {item}
                    <Badge tone="success" dot>
                      Onaylandı
                    </Badge>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl border border-line p-4 text-center">
                <PenLine aria-hidden className="mx-auto size-5 text-primary-ink" />
                <p className="mt-2 text-base font-medium text-strong">İnceleme Tamamlandı</p>
                <p className="mt-1 text-small text-muted">10 kavram onaylandı. Özete geçilebilir.</p>
              </div>
            </div>
          </AppWindow>
        }
        scene={
          <div
            className="size-full [[data-theme=dark]_&]:brightness-50"
            style={{ maskImage: "linear-gradient(to bottom, transparent 0%, transparent 38%, black 80%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, transparent 38%, black 80%)" }}
          >
            <Wallpaper scene="paper" className="size-full" />
          </div>
        }
      >
        <ToneText as="h1" className="text-hero font-medium">
          Harcamayla Birlikte Büyüyen <em className="font-display">Kreatif</em> Üretim
        </ToneText>
        <p className="mx-auto mt-5 max-w-xl text-lead text-muted">Veriye dayalı reklam kavramları, açılış sayfaları ve e-postalar. İstek üzerine yeni açılar.</p>
        <a href="#fiyat" className={cn(PRIMARY_BTN, "mt-8")}>
          Görüşme Ayarla
          <ArrowRight aria-hidden className="size-4" />
        </a>
      </HorizonScene>
    </div>
  );
}
