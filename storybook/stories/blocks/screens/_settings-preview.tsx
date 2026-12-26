"use client";

import { Inbox, Plus, Sparkles } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A miniature of the same app beside its appearance settings: palette and theme
 * follow the page tokens, density and text size are applied here, and a new
 * ticket can be dropped in to see whether motion is on.
 */

const TICKETS = [
  { who: "BŞ", title: "Siparişim 6 gündür şubede", tag: "Yüksek" },
  { who: "AD", title: "İade onaylandı, para gelmedi", tag: "Yüksek" },
  { who: "CÖ", title: "Şifre e-postası gelmiyor", tag: "Orta" },
  { who: "SA", title: "Fatura adresimi değiştir", tag: "Düşük" },
  { who: "EK", title: "Ürün kutusu hasarlı", tag: "Orta" },
  { who: "DA", title: "Toplu sipariş teklifi", tag: "Düşük" },
  { who: "MK", title: "Kupon kodu çalışmıyor", tag: "Orta" },
  { who: "ZT", title: "Teslimat adresi yanlış", tag: "Yüksek" },
];

export function AppPreview({ compact, size, calm }: { compact: boolean; size: number; calm: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [added, setAdded] = useState(0);
  const still = calm || reduced;
  const rows = [
    ...(added ? [{ who: "YT", title: "Yeni talep: teslimat saati", tag: "Orta" }] : []),
    ...TICKETS,
  ].slice(0, compact ? 8 : 5);
  return (
    <figure aria-label="Görünüm Önizlemesi" className="overflow-hidden rounded-xl bg-page shadow-floating ring-1 ring-line">
      <div className="flex">
        <div aria-hidden className="flex w-11 shrink-0 flex-col items-center gap-2.5 border-r border-line-soft bg-surface py-3">
          <span className="size-6 rounded-md bg-primary" />
          <span className="grid size-7 place-items-center rounded-md bg-overlay text-strong shadow-raised">
            <Inbox className="size-3.5" />
          </span>
          <span className="size-5 rounded-md bg-surface-sunken" />
          <span className="size-5 rounded-md bg-surface-sunken" />
        </div>
        <div className="min-w-0 flex-1 p-3" style={{ fontSize: size }}>
          <p className="mb-2 flex items-center justify-between gap-2 leading-tight font-semibold text-strong">
            Gelen Kutusu
            <span className="rounded-full bg-primary-wash px-2 py-0.5 text-[0.75em] text-primary-ink">{rows.length} Açık</span>
          </p>
          <ul className="grid h-40 content-start @2xl:h-56 overflow-hidden" data-density={compact ? "compact" : "comfortable"}>
            {rows.map((row) => (
              <m.li
                key={row.who === "YT" ? `new-${added}` : row.who}
                layout={!still}
                initial={still || row.who !== "YT" ? false : { opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: still ? 0 : 0.45, ease: EASE }}
                className={cn("flex items-center gap-2 border-b border-line-soft last:border-b-0", compact ? "py-1" : "py-2.5")}
              >
                <span aria-hidden className="grid size-[1.9em] shrink-0 place-items-center rounded-full bg-primary-wash text-[0.62em] font-semibold text-primary-ink">
                  {row.who}
                </span>
                <span className="min-w-0 flex-1 truncate text-[0.8125em] text-strong">{row.title}</span>
                <span className={cn("size-1.5 shrink-0 rounded-full", row.tag === "Yüksek" ? "bg-danger" : row.tag === "Orta" ? "bg-warning-fill" : "bg-line-strong")}>
                  <span className="sr-only">{row.tag} öncelik</span>
                </span>
              </m.li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
            <span className="flex items-center gap-1 text-[0.75em] text-muted">
              <Sparkles aria-hidden className="size-[1em]" />
              {still ? "Hareket kapalı" : "Hareket açık"}
            </span>
            <button
              type="button"
              onClick={() => setAdded((n) => n + 1)}
              className="ml-auto flex min-h-11 items-center gap-1.5 rounded-md whitespace-nowrap bg-primary px-3 text-[0.8125em] font-semibold text-on-primary transition-transform duration-150 active:scale-95 pointer-fine:min-h-9"
            >
              <Plus aria-hidden className="size-[1.1em]" />
              Yeni Talep Dene
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
