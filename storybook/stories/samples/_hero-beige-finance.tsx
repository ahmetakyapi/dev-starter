"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { BrandNav } from "./_hero-brand-nav";
import { Jar } from "./_hero-jars";
import { CTA_BTN, GHOST_BTN } from "./_exhibit-shared";

/* Bej Finans: one month on warm paper. Walk the days: receipts print, jars empty, the rest is in plain sight. */

const PAY = 42000;
const JARS = [
  { key: "rent", name: "Kira", budget: 16000 },
  { key: "food", name: "Mutfak", budget: 12000 },
  { key: "bills", name: "Faturalar", budget: 5000 },
  { key: "fun", name: "Keyif", budget: 9000 },
] as const;
type Key = (typeof JARS)[number]["key"];
// Sample month: day, jar, shop, lira.
const SPEND: [number, Key, string, number][] = [
  [2, "food", "Pazar", 1150], [3, "fun", "Sinema", 640], [5, "rent", "Ev Kirası", 16000], [6, "food", "Market", 2340],
  [8, "bills", "Elektrik", 1180], [9, "fun", "Kahveci", 380], [11, "food", "Manav", 860], [12, "bills", "İnternet", 590],
  [14, "fun", "Akşam Yemeği", 1850], [16, "food", "Market", 2110], [18, "bills", "Doğalgaz", 1420], [20, "fun", "Kitapçı", 520],
  [21, "food", "Pazar", 1240], [23, "bills", "Su", 460], [25, "fun", "Konser", 1600], [26, "food", "Market", 1980],
  [28, "bills", "Telefon", 520], [29, "fun", "Hediye", 900],
];
const tl = (value: number) => value.toLocaleString("tr-TR");
const END = PAY - SPEND.reduce((sum, s) => sum + s[3], 0);
/** Where a day sits on the strip: the centre of the range thumb, which is inset by half its width. */
const at = (day: number) => `calc(0.6rem + (100% - 1.2rem) * ${(day - 1) / 29})`;
// Torn paper: a zigzag bottom edge.
const TORN = `polygon(0 0, 100% 0, ${Array.from({ length: 25 }, (_, i) => `${100 - (i * 100) / 24}% ${i % 2 ? "100%" : "calc(100% - 7px)"}`).join(", ")})`;

function Month() {
  const [day, setDay] = useState(12);
  const uid = useId().replace(/:/g, "");
  const done = SPEND.filter((s) => s[0] <= day);
  const left = (key: Key, budget: number) => budget - done.filter((s) => s[1] === key).reduce((sum, s) => sum + s[3], 0);
  const inHand = PAY - done.reduce((sum, s) => sum + s[3], 0);
  const slip = done.slice(-4).reverse();

  return (
    <div className="rounded-2xl bg-overlay p-3 shadow-floating sm:p-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8">
        <ul className="grid grid-cols-4 items-end gap-2 sm:gap-6">
          {JARS.map((j) => {
            const rest = left(j.key, j.budget);
            return (
              <li key={j.key} className="grid gap-1 text-center">
                <Jar id={`${uid}-${j.key}`} fill={rest / j.budget} paid={j.key === "rent" && rest === 0} />
                <p className="text-small text-muted">{j.name}</p>
                <p className="text-base font-semibold text-strong tabular-nums sm:text-title">₺{tl(rest)}</p>
              </li>
            );
          })}
        </ul>
        <div className="drop-shadow-sm">
          <div className="h-full px-4 pt-3 pb-5 font-mono text-small text-body" style={{ clipPath: TORN, background: "color-mix(in oklab, var(--accent-warm) 10%, var(--page-bg))" }}>
            <p className="border-b border-dashed border-line-strong pb-2 text-center font-medium text-strong">Son Fişler · {day}. Gün</p>
            <ul aria-label="Son Harcamalar" className="min-h-24">
              {slip.map(([d, , shop, lira]) => (
                <li key={d} className="flex justify-between gap-2 pt-1.5">
                  <span className="truncate">{d}. gün {shop}</span>
                  <span className="shrink-0 tabular-nums">{tl(lira)}</span>
                </li>
              ))}
              {slip.length === 0 ? <li className="pt-1.5">Maaş yattı, henüz harcama yok.</li> : null}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div aria-hidden className="relative h-14 border-t-2 border-line-strong">
          {SPEND.map(([d, key, , lira], i) => (
            <span
              key={d}
              className={cn("absolute top-0 w-3 -translate-x-1/2 transition-colors sm:w-6", d <= day ? "" : "rounded-b-sm border border-dashed border-line-strong")}
              style={{
                left: at(d),
                height: `${Math.min(52, (key === "rent" ? 52 : 18 + lira / 70) - (i % 2) * 4)}px`,
                background: d <= day ? "color-mix(in oklab, var(--accent-warm) 26%, var(--page-bg))" : "transparent",
                clipPath: d <= day ? "polygon(0 0,100% 0,100% 100%,75% calc(100% - 4px),50% 100%,25% calc(100% - 4px),0 100%)" : undefined,
              }}
            >
              {d <= day ? [6, 11, 16].map((y) => <span key={y} className="absolute inset-x-0.5 h-0.5 rounded-full bg-muted opacity-50" style={{ top: y }} />) : null}
            </span>
          ))}
        </div>
        <input
          type="range"
          min={1}
          max={30}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          aria-label="Ayın Günü"
          aria-valuetext={`Ayın ${day}. günü, kavanozlarda ${tl(inHand)} lira`}
          className="block h-11 w-full cursor-grab accent-primary active:cursor-grabbing"
        />
        <p className="flex justify-between text-small text-muted">
          <span>1. Gün · Maaş ₺{tl(PAY)}</span>
          <span>30. Gün</span>
        </p>
        <p className="mt-1 text-center text-small text-muted">Günü sürükle ya da ok tuşlarıyla ilerlet.</p>
      </div>

      <div role="status" className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
        <p>
          <span className="block text-small text-muted">Bugün Elinde</span>
          <span className="text-heading font-semibold text-strong tabular-nums sm:text-display">₺{tl(inHand)}</span>
        </p>
        <p className="text-right">
          <span className="block text-small text-muted">Ay Sonunda Artacak (Tahmin)</span>
          <span className="text-heading font-semibold text-success tabular-nums sm:text-display">₺{tl(END)}</span>
        </p>
      </div>
    </div>
  );
}

export function BeigeFinanceHero() {
  return (
    <section className="min-h-dvh relative isolate overflow-hidden pb-16" style={{ background: "color-mix(in oklab, var(--accent-warm) 11%, var(--page-bg))" }}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <BrandNav brand="Kavanoz" mark={<path d="M8 3h8M7 6h10M7 9q-2 1-2 3v7q0 2 2 2h10q2 0 2-2v-7q0-2-2-3zM9 16h6" />} links={["Nasıl Çalışır", "Fiyat", "Yardım"]} cta="Ücretsiz Başla" />
        <div className="grid gap-4 pt-6 pb-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pt-8">
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.04em] text-strong">
            <span className="block">Ay Sonu</span>
            <span className="block text-primary-ink">Sürpriz Olmasın</span>
          </h1>
          <div className="grid max-w-[38ch] gap-3">
            <p className="text-read text-body">Maaşını kavanozlara böl, fişini çek, ne kaldığını gün gün gör.</p>
            <div className="flex flex-wrap gap-3">
              <a href="#fiyat" className={CTA_BTN}>
                Kavanozunu Kur
              </a>
              <a href="#ozellikler" className={GHOST_BTN}>
                Nasıl Çalışır
              </a>
            </div>
          </div>
        </div>
        <Month />
        <p className="mt-4 text-center text-small text-muted">Harcamalar ve tutarlar örnektir.</p>
      </div>
    </section>
  );
}
