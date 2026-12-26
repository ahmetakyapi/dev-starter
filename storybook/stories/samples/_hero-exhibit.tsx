"use client";

import { ArrowRight, Box, Globe2, Layers3, MapPinned, PencilRuler, Ruler, Users } from "lucide-react";
import type { ReactNode } from "react";
import { AppWindow } from "@/components/ui/app-window";
import { ArtMat } from "@/components/ui/art-mat";
import { HeadMark } from "@/components/ui/head-mark";
import { cn } from "@/lib/utils";
import { CTA_BTN, GHOST_BTN, Nav } from "./_exhibit-shared";

/** Plan çizimi: ızgara üstünde odalar; ürün penceresinin içi. Süs, metni okunur. */
function PlanCanvas() {
  const rooms = [
    { x: 6, y: 10, w: 34, h: 38, label: "Mutfak", area: "32 m²" },
    { x: 40, y: 10, w: 26, h: 38, label: "Toplantı", area: "18 m²" },
    { x: 66, y: 10, w: 28, h: 62, label: "Açık Ofis", area: "54 m²" },
    { x: 6, y: 48, w: 60, h: 24, label: "Giriş", area: "49 m²" },
  ];
  return (
    <div className="grid content-start justify-items-start gap-2 rounded-lg bg-surface p-2">
      <span className="rounded-md bg-overlay px-2 py-1 text-small text-strong shadow-raised">Zemin Kat</span>
      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]">
      <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 80" preserveAspectRatio="none">
        <defs>
          <pattern id="sergi-plan-grid" width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M4 0H0V4" fill="none" className="stroke-line" strokeWidth="0.15" />
          </pattern>
        </defs>
        <rect width="100" height="80" fill="url(#sergi-plan-grid)" />
        {rooms.map((r) => (
          <rect key={r.label} x={r.x} y={r.y} width={r.w} height={r.h} fill="none" className="stroke-strong" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
        ))}
        <rect x="6" y="10" width="88" height="62" fill="none" className="stroke-primary" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {rooms.map((r) => (
        <span key={r.label} className="absolute font-mono text-micro text-muted" style={{ left: `${r.x + 2}%`, top: `${(r.y / 80) * 100 + 4}%` }}>
          <span className="block">{r.label}</span>
          <span className="block whitespace-nowrap">{r.area}</span>
        </span>
      ))}
      </div>
    </div>
  );
}

function Tool({ icon, active }: { icon: ReactNode; active?: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-8 place-items-center rounded-md [&_svg]:size-4", active ? "bg-strong text-page" : "text-muted")}>
      {icon}
    </span>
  );
}

/* Sergi */

export function ExhibitHero() {
  return (
    <section className="relative isolate overflow-x-clip">
      <div className="relative mx-auto max-w-6xl px-6">
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-2 hidden border-l border-dashed border-line-strong lg:block" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-2 hidden border-r border-dashed border-line-strong lg:block" />
        <Nav brand="Taslak" links={["Ürün", "Çözümler", "Fiyat", "Kaynaklar"]} cta="Giriş Yap" />
        <div className="grid gap-12 pt-14 pb-14 lg:pt-20">
          <h1 className="max-w-[16ch] font-display text-[clamp(2.75rem,7.5vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.06em] text-strong">
            <HeadMark variant="highlight" icon={<MapPinned />}>
              Arsadan
            </HeadMark>{" "}
            <span className="text-[color-mix(in_srgb,currentColor_52%,transparent)]">Sunuma Hazır Projeye</span>
          </h1>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <div className="grid gap-6">
              <div className="grid max-w-[52ch] gap-2">
                <p className="text-title font-medium text-strong">Mimarlar için Tasarım ve Çizim Yazılımı</p>
                <p className="text-lead text-pretty text-body">Bir plan, bir arsa ya da kısa bir tarifle başla. Elinde düzenlenebilir bir model olur; bir kez değiştir, plan, kesit ve görünüşler güncellensin.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="#fiyat" className={CTA_BTN}>
                  Ücretsiz Dene
                </a>
                <a href="#ozellikler" className={GHOST_BTN}>
                  Nasıl Çalışır
                </a>
              </div>
              <p className="text-small text-muted">7 gün ücretsiz, istediğin an bırak. Sayılar örnektir.</p>
            </div>
            <dl className="grid grid-cols-3 gap-6 lg:justify-self-end">
              {[
                [<Globe2 key="g" />, "43", "Ülke"],
                [<Box key="b" />, "118 Bin", "Proje"],
                [<Users key="u" />, "8.214", "Mimar"],
              ].map(([icon, value, label]) => (
                <div key={label as string} className="grid gap-2">
                  <span aria-hidden className="text-muted [&_svg]:size-5 [&_svg]:stroke-[1.5]">{icon}</span>
                  <dt className="order-3 font-mono text-small tracking-[0.12em] text-muted">{(label as string).toLocaleUpperCase("tr-TR")}</dt>
                  <dd className="order-2 font-mono text-read text-strong tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <ArtMat variant="grid" edge="torn" crop pad="lg" className="h-[26rem] sm:h-[34rem]" contentClassName="max-w-5xl">
          <AppWindow title="Taslak · Kat Planı" icon={<PencilRuler className="size-3.5" />} focused>
            <div className="@container">
            <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 p-3 @max-[18rem]:grid-cols-1 sm:grid-cols-[13rem_2.5rem_minmax(0,1fr)]">
              <div className="hidden content-start gap-3 rounded-lg bg-surface p-3 sm:grid">
                <p className="text-small font-medium text-strong">Yapı</p>
                <div className="grid grid-cols-2 gap-2 text-small">
                  <span className="rounded-md bg-overlay px-2 py-1.5 tabular-nums shadow-raised">27,07 m</span>
                  <span className="rounded-md bg-overlay px-2 py-1.5 tabular-nums shadow-raised">31,57 m</span>
                </div>
                <p className="mt-2 text-small font-medium text-strong">Kesitler</p>
                {["Kesit A-A", "Kesit C-C", "Görünüş 01"].map((s) => (
                  <span key={s} className="rounded-md bg-overlay px-2 py-1.5 text-small shadow-raised">{s}</span>
                ))}
              </div>
              <div className="grid content-start gap-1 rounded-lg bg-surface p-1 @max-[18rem]:grid-flow-col @max-[18rem]:justify-start">
                <Tool icon={<ArrowRight />} active />
                <Tool icon={<MapPinned />} />
                <Tool icon={<Ruler />} />
                <Tool icon={<Layers3 />} />
              </div>
              <PlanCanvas />
            </div>
            </div>
          </AppWindow>
        </ArtMat>
      </div>
    </section>
  );
}
