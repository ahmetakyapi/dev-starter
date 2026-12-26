"use client";

import { Mail, Plus } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { APPS, AppGlyph, type AppId } from "./_p3-shared";

/**
 * What flows where: apps that send data into the product on the left, apps that
 * receive it on the right. A connected app has a solid wire; a new one draws
 * itself in and carries a few packets, and so does the one being pointed at.
 */

const IN: readonly [AppId, string][] = [
  ["odeme", "ücretli aboneler ve iadeler"],
  ["site", "yeni kayıtlar"],
  ["kargo", "alıcılar ve siparişler"],
  ["notlar", "taslak yazılar"],
  ["video", "son videolar"],
  ["takvim", "yayın tarihleri"],
];
const OUT: readonly [AppId, string][] = [
  ["sohbet", "yeni abone bildirimi"],
  ["webhook", "abone ve kampanya olayları"],
  ["analiz", "kampanya etiketleri"],
  ["tablo", "abone listesi"],
  ["rapor", "aylık rapor"],
  ["muhasebe", "gelir kayıtları"],
];

const CSS = `
@keyframes wire-packets { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
.wire-packets { stroke-dasharray: 2 10; animation: wire-packets .6s linear 8 both; }
@media (prefers-reduced-motion: reduce) { .wire-packets { display: none; } }
`;

const wire = (side: "in" | "out", row: number) => {
  const y = ((row + 0.5) / 6) * 100;
  // Both directions are drawn in the direction the data travels.
  return side === "in" ? `M0 ${y} C 30 ${y}, 22 50, 50 50` : `M50 50 C 78 50, 70 ${y}, 100 ${y}`;
};

export function FlowMap({
  states,
  fresh,
  onPick,
}: {
  states: Record<string, { connected: boolean; syncing: boolean }>;
  fresh: AppId | null;
  onPick: (id: AppId, connected: boolean) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const [pointed, setPointed] = useState<AppId | null>(null);
  const all = [...IN.map(([id, what], row) => ({ id, what, row, side: "in" as const })), ...OUT.map(([id, what], row) => ({ id, what, row, side: "out" as const }))];
  const open = all.filter((n) => states[n.id]?.connected).length;
  const told = all.find((n) => n.id === (pointed ?? fresh));

  const node = (n: (typeof all)[number]) => {
    const on = states[n.id]?.connected ?? false;
    const name = APPS[n.id].name;
    return (
      <li key={n.id} className="min-w-0">
        <button
          type="button"
          aria-label={`Akışta ${name}: ${on ? "ayrıntıları aç" : "bağla"}`}
          onClick={() => onPick(n.id, on)}
          onPointerEnter={() => setPointed(n.id)}
          onPointerLeave={() => setPointed(null)}
          onFocus={() => setPointed(n.id)}
          onBlur={() => setPointed(null)}
          className={cn(
            "flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-small max-[22rem]:gap-1 max-[22rem]:px-1.5 sm:text-base transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.97] sm:px-3 [&_svg]:size-4 [&_svg]:shrink-0",
            n.side === "out" ? "flex-row-reverse text-right" : "text-left",
            on ? "border border-line bg-overlay font-semibold text-strong shadow-raised" : "border border-dashed border-line-strong text-muted hover:bg-overlay hover:text-strong",
            fresh === n.id && "ring-2 ring-primary",
          )}
        >
          <span aria-hidden className={cn("max-[22rem]:hidden", on && "text-primary-ink")}>
            <AppGlyph id={n.id} />
          </span>
          <span className="min-w-0 flex-1 truncate">{name}</span>
          {on ? null : <Plus aria-hidden className="max-sm:hidden" />}
        </button>
      </li>
    );
  };

  return (
    <section aria-labelledby="flow-title" className="rounded-xl bg-surface p-3 sm:p-5">
      <style href="integration-map" precedence="default">
        {CSS}
      </style>
      <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-baseline gap-2 text-small font-semibold text-muted">
        <span>Bültenci&apos;ye Gelen</span>
        <h2 id="flow-title" className="sr-only">
          Veri Akışı
        </h2>
        <span />
        <span className="text-right">Bültenci&apos;den Giden</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_14rem_minmax(0,1fr)]">
        <ul className="grid grid-cols-1 grid-rows-6 gap-1.5">{all.filter((n) => n.side === "in").map(node)}</ul>
        <div className="relative">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full">
            {all.map((n) => {
              const state = states[n.id];
              const d = wire(n.side, n.row);
              if (!state?.connected) return <path key={n.id} d={d} className="stroke-line-strong" strokeWidth="1" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />;
              const lively = (fresh === n.id || pointed === n.id) && state.syncing;
              return (
                <g key={n.id}>
                  <m.path
                    d={d}
                    className={state.syncing ? "stroke-primary" : "stroke-line-strong"}
                    strokeWidth={pointed === n.id ? 3 : 1.75}
                    vectorEffect="non-scaling-stroke"
                    initial={fresh === n.id && !reduced ? { opacity: 0 } : false}
                    animate={{ opacity: pointed && pointed !== n.id ? 0.3 : 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                  {lively ? <path key={`${n.id}-${fresh}`} d={d} className="wire-packets stroke-primary" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" /> : null}
                </g>
              );
            })}
          </svg>
          <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl bg-primary text-on-primary shadow-floating sm:size-20">
            <Mail aria-hidden className="size-6 sm:size-8" />
            <span className="sr-only">Bültenci</span>
          </span>
        </div>
        <ul className="grid grid-cols-1 grid-rows-6 gap-1.5">{all.filter((n) => n.side === "out").map(node)}</ul>
      </div>
      <p aria-live="polite" className="mt-3 min-h-10 text-center text-base text-body">
        {told ? (
          <>
            <strong className="font-semibold text-strong">{told.side === "in" ? `${APPS[told.id].name} → Bültenci` : `Bültenci → ${APPS[told.id].name}`}</strong>: {told.what}
            {!states[told.id]?.connected ? " (bağlı değil)" : states[told.id].syncing ? "" : " (duraklatıldı)"}
          </>
        ) : (
          `${open} bağlantı açık. Bir uygulamayı seç, ne taşıdığını gör.`
        )}
      </p>
    </section>
  );
}
