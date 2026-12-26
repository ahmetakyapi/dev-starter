"use client";

import { BarChart3, CalendarClock, ChevronLeft, ChevronRight, LifeBuoy, Search, Wallet } from "lucide-react";
import { LazyMotion, MotionConfig, domMax, m, type PanInfo } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { ToneText } from "@/components/ui/tone-text";
import { EASE } from "@/lib/motion";
import { AgentJob } from "./_focus-jobs";
import { PRIMARY_BTN, SECOND_BTN } from "./_heroes-shared";

/* 3 — Odak yığını: the agents are folders in a stack; the front one is open and shows its job. */

const AGENTS = [
  { id: "satis", Icon: Search, title: "Satış Ajanı", subtitle: "Aday araştırır, ilk teması kurar" },
  { id: "destek", Icon: LifeBuoy, title: "Destek Ajanı", subtitle: "Talepleri etiketler ve yönlendirir" },
  { id: "fatura", Icon: Wallet, title: "Fatura Ajanı", subtitle: "Gelen faturaları eşleştirir" },
  { id: "takvim", Icon: CalendarClock, title: "Takvim Ajanı", subtitle: "Toplantı saatlerini bulur" },
  { id: "rapor", Icon: BarChart3, title: "Rapor Ajanı", subtitle: "Haftalık özeti hazırlar" },
] as const;

const ROUND =
  "grid size-11 shrink-0 place-items-center rounded-full bg-overlay text-strong shadow-raised outline-none transition-[scale] focus-visible:ring-2 focus-visible:ring-line-focus active:scale-95";

function Stack() {
  const [index, setIndex] = useState(0);
  // The front card only slides in after the first choice: the first frame is already at rest.
  const moved = useRef(false);
  const count = AGENTS.length;
  const agent = AGENTS[index]!;

  function go(next: number) {
    moved.current = true;
    setIndex((next + count) % count);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    go(index + step);
    // A pressed folder leaves the stack; keep the focus on the region so the arrows keep working.
    event.currentTarget.focus();
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) < 70) return;
    go(index + (info.offset.x < 0 ? 1 : -1));
  }

  // Back to front: the farthest folder first, the next one right behind the open card.
  const behind = [4, 3, 2, 1].map((offset) => ({ ...AGENTS[(index + offset) % count]!, offset }));

  return (
    <section
      role="region"
      aria-label="Hazır Ajanlar"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="stack-desk w-full max-w-xl min-w-0 justify-self-center rounded-[1.75rem] p-3 outline-none focus-visible:ring-2 focus-visible:ring-line-focus sm:p-5"
    >
      <style href="focus-stack-desk" precedence="default">{`
.stack-desk { background: color-mix(in oklab, var(--primary) 11%, var(--surface)); }
.stack-folder { background: color-mix(in oklab, var(--primary) calc(var(--offset) * 3%), var(--overlay)); }
`}</style>
      <ul aria-label="Sıradaki Ajanlar">
        {behind.map((item) => (
          <li key={item.id} style={{ marginInline: `${(item.offset - 1) * 0.6 + 0.6}rem`, "--offset": item.offset } as React.CSSProperties}>
            <button
              type="button"
              onClick={(event) => {
                go(index + item.offset);
                event.currentTarget.closest("section")?.focus({ preventScroll: true });
              }}
              className="stack-folder flex h-11 w-full items-center gap-2 rounded-t-xl border-b border-line px-4 text-left outline-none transition-[translate] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-inset"
            >
              <item.Icon aria-hidden className="size-4 shrink-0 text-primary-ink" />
              <span className="shrink-0 text-base font-semibold text-strong">{item.title}</span>
              <span className="truncate text-small text-body max-sm:hidden">{item.subtitle}</span>
            </button>
          </li>
        ))}
      </ul>
      <m.div
        key={agent.id}
        drag="x"
        dragSnapToOrigin
        dragElastic={0.4}
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={onDragEnd}
        initial={moved.current ? { y: -28, scale: 0.96 } : false}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative cursor-grab touch-pan-y rounded-2xl bg-overlay p-4 shadow-floating select-none active:cursor-grabbing sm:p-5"
      >
        <div className="mb-4 flex items-center gap-3">
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-on-primary">
            <agent.Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-read font-semibold text-strong">{agent.title}</p>
            <p className="text-small text-body">{agent.subtitle}</p>
          </div>
          <span className="shrink-0 rounded-full bg-success-wash px-2.5 py-0.5 text-small font-medium text-success max-sm:hidden">Çalışıyor</span>
        </div>
        <AgentJob id={agent.id} />
      </m.div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" aria-label="Önceki Ajan" onClick={() => go(index - 1)} className={ROUND}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <p className="min-w-0 flex-1 text-center text-small text-body">
          Kartı sürükle ya da ok tuşlarını kullan
          <span role="status" className="sr-only">{agent.title}</span>
        </p>
        <button type="button" aria-label="Sonraki Ajan" onClick={() => go(index + 1)} className={ROUND}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
    </section>
  );
}

export function FocusStackHero() {
  return (
    <section className="min-h-dvh bg-page">
      <div className="mx-auto grid min-h-dvh max-w-6xl content-center items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <div className="min-w-0">
          <ToneText as="h1" className="text-[clamp(2.5rem,4.3vw,3.75rem)] leading-[1.05] font-medium tracking-tight">
            Elle Yaptığın Tekrar Eden İşleri <em className="font-display">Ajanlara</em> Bırak
          </ToneText>
          <p className="mt-5 max-w-lg text-lead text-body">İş birikiyor, ekip bir işten ötekine koşuyor. Sıradaki ajanı aç, elinden ne geldiğine bak.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#ozellikler" className={PRIMARY_BTN}>
              Ajanları İncele
            </a>
            <a href="#fiyat" className={SECOND_BTN}>
              Bize Yaz
            </a>
          </div>
          <p className="mt-6 text-small text-muted">Ekrandaki kayıtlar örnektir.</p>
        </div>
        <LazyMotion features={domMax}>
          <MotionConfig reducedMotion="user">
            <Stack />
          </MotionConfig>
        </LazyMotion>
      </div>
    </section>
  );
}
