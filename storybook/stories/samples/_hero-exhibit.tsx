"use client";

import { Box, Globe2, MapPinned, Users } from "lucide-react";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import { HeadMark } from "@/components/ui/head-mark";
import { EASE_LOOP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Drawing } from "./_exhibit-drawing";
import { CTA_BTN, GHOST_BTN, Nav } from "./_exhibit-shared";

/* Sergi: one drawing that the visitor turns from floor plan to section to model. */

const STOPS = [
  { at: 0, name: "Plan", note: "Kat planı, 1,25 m kotundan kesit" },
  { at: 0.5, name: "Kesit", note: "A-A kesiti, kat yüksekliği 3,00 m" },
  { at: 1, name: "Model", note: "Aynı duvarlardan üç boyutlu model" },
] as const;

const STATS = [
  { Icon: Globe2, value: "43", label: "Ülke" },
  { Icon: Box, value: "118 Bin", label: "Proje" },
  { Icon: Users, value: "8.214", label: "Mimar" },
];

function useTurn() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const run = useRef<{ stop: () => void } | null>(null);
  const now = useRef(0);

  function set(value: number) {
    now.current = Math.min(1, Math.max(0, value));
    setT(now.current);
  }

  function stop() {
    run.current?.stop();
    run.current = null;
  }

  function goTo(target: number, duration = 1.1, delay = 0) {
    stop();
    if (reduce) return set(target);
    run.current = animate(now.current, target, { duration, delay, ease: EASE_LOOP, onUpdate: set });
  }

  const arrive = useEffectEvent(() => goTo(1, 3.4, 0.9));
  const leave = useEffectEvent(stop);

  // Once, on arrival: the plan stands up into the model, then rests.
  useEffect(() => {
    arrive();
    return () => leave();
  }, [reduce]);

  return {
    t,
    goTo,
    scrub(value: number) {
      stop();
      set(value);
    },
    now,
  };
}

function Sheet() {
  const { t, goTo, scrub, now } = useTurn();
  const drag = useRef<{ x: number; from: number } | null>(null);
  const current = STOPS[t < 0.25 ? 0 : t < 0.75 ? 1 : 2];

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, from: now.current };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (drag.current) scrub(drag.current.from + (event.clientX - drag.current.x) / event.currentTarget.clientWidth);
  }

  return (
    <div className="exhibit-sheet min-w-0 rounded-[1.75rem] p-2 sm:p-3">
      <style href="exhibit-sheet" precedence="default">{`
.exhibit-sheet { background: color-mix(in oklab, var(--primary) 12%, var(--surface)); }
.exhibit-paper { background: linear-gradient(to right, var(--line-soft) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, linear-gradient(to bottom, var(--line-soft) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, var(--overlay); }
`}</style>
      <div className="exhibit-paper overflow-hidden rounded-2xl shadow-raised">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 pt-3">
          <span className="text-base font-semibold text-strong">{current.name}</span>
          <span className="text-small text-body">{current.note}</span>
        </p>
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          className="aspect-[1000/840] w-full cursor-ew-resize touch-pan-y select-none sm:aspect-[1000/720]"
        >
          <Drawing t={t} label={`Örnek evin ${current.name.toLocaleLowerCase("tr-TR")} görünümü`} />
        </div>
      </div>
      <div className="px-2 pt-2 pb-1">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(t * 100)}
          onChange={(event) => scrub(Number(event.target.value) / 100)}
          aria-label="Çizimi Plandan Modele Çevir"
          aria-valuetext={current.name}
          className="h-11 w-full cursor-pointer accent-primary"
        />
        <div className="flex items-center justify-between gap-2">
          {STOPS.map((stop) => (
            <button
              key={stop.name}
              type="button"
              aria-pressed={current.name === stop.name}
              onClick={() => goTo(stop.at)}
              className={cn(
                "min-h-11 min-w-24 rounded-full px-4 text-base font-medium outline-none transition-[background-color,scale] focus-visible:ring-2 focus-visible:ring-line-focus active:scale-95",
                current.name === stop.name ? "bg-primary text-on-primary" : "bg-overlay text-strong shadow-raised",
              )}
            >
              {stop.name}
            </button>
          ))}
        </div>
        <p className="pt-2 text-center text-small text-body">Çizimi yana sürükle ya da kaydırıcıyı kullan</p>
      </div>
    </div>
  );
}

export function ExhibitHero() {
  return (
    <section className="relative isolate overflow-x-clip">
      <div className="relative mx-auto flex min-h-dvh max-w-7xl flex-col px-4 sm:px-6">
        <Nav brand="Taslak" links={["Ürün", "Çözümler", "Fiyat", "Kaynaklar"]} cta="Giriş Yap" />
        {/* On a phone the drawing comes right after the headline, so the first screen shows it. */}
        <div className="grid flex-1 content-center gap-6 pb-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-x-10">
          <div className="min-w-0 lg:self-end">
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-strong">
              <HeadMark variant="highlight" icon={<MapPinned />}>
                Arsadan
              </HeadMark>{" "}
              <span className="text-[color-mix(in_srgb,currentColor_52%,transparent)]">Sunuma Hazır Projeye</span>
            </h1>
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <Sheet />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:self-start">
            <p className="text-title font-medium text-strong">Mimarlar için Tasarım ve Çizim Yazılımı</p>
            <p className="mt-2 max-w-[48ch] text-lead text-pretty text-body">
              Bir plan, bir arsa ya da kısa bir tarifle başla. Elinde düzenlenebilir bir model olur; plan, kesit ve görünüş aynı duvardan çıkar.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#fiyat" className={CTA_BTN}>
                Ücretsiz Dene
              </a>
              <a href="#ozellikler" className={GHOST_BTN}>
                Nasıl Çalışır
              </a>
            </div>
            <p className="mt-4 text-small text-muted">7 gün ücretsiz, istediğin an bırak. Sayılar örnektir.</p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-5">
              {STATS.map(({ Icon, value, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon aria-hidden className="size-5 stroke-[1.5] text-muted" />
                  <div className="flex flex-col-reverse">
                    <dt className="text-small text-muted">{label}</dt>
                    <dd className="font-mono text-read text-strong tabular-nums">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
