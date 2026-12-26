"use client";

import { m, AnimatePresence, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { ValueDiff } from "@/components/ui/value-diff";
import { cn } from "@/lib/utils";
import { DUR, EASE } from "@/lib/motion";

/**
 * The evidence of the exception: the invoice itself, drawn with tokens, and a
 * lens under it. Picking a reason (chip or the marked zone on the paper) dims
 * the rest of the document and zooms the two values that disagree.
 */

export type Zone = "vkn" | "tutar" | "iban";

const ZONES: readonly { id: Zone; label: string; short: string }[] = [
  { id: "vkn", label: "Vergi Numarası", short: "Uyuşmuyor" },
  { id: "tutar", label: "Tutar", short: "3 Katı" },
  { id: "iban", label: "Banka Hesabı", short: "Değişmiş" },
];

const LINES = [
  ["Konteyner Taşıma, İzmir–Ambarlı", "4 sefer", "29.000,00"],
  ["Liman Elleçleme", "4 adet", "8.600,00"],
  ["Yükleme Bekleme", "1 adet", "2.608,33"],
] as const;

function Mark({ zone, active, onPick, tone, label, className, children }: { zone: Zone; active: Zone; onPick: (z: Zone) => void; tone: "danger" | "warning" | "success"; label: string; className?: string; children: ReactNode }) {
  const ring = tone === "danger" ? "bg-danger-wash ring-danger/50" : tone === "success" ? "bg-success-wash ring-success/50" : "bg-warning-wash ring-warning/50";
  return (
    <button type="button" data-zone={zone} aria-pressed={active === zone} onClick={() => onPick(zone)} className={cn("exc-mark relative flex min-h-11 w-full items-center rounded-md px-2.5 py-1.5 text-start transition-[background-color,box-shadow] hover:ring-2", active === zone ? cn("ring-2", ring) : "bg-surface ring-1 ring-line-strong", className)}>
      {children}
      <span className="sr-only">{`, ${label}: faturada işaretli alanı incele`}</span>
    </button>
  );
}

function Swapped({ value, mark }: { value: string; mark: boolean }) {
  // "2560": the two middle digits are the swapped pair.
  return (
    <>
      {value.slice(0, 1)}
      <span className={cn(mark && "rounded-[3px] px-px underline decoration-2 underline-offset-4")}>{value.slice(1, 3)}</span>
      {value.slice(3)}
    </>
  );
}

export function InvoiceDocument({ zone, onPick, fixed }: { zone: Zone; onPick: (z: Zone) => void; fixed: boolean }) {
  return (
    <div className="rounded-lg bg-surface p-3 ring-1 ring-line sm:p-5">
      <style href="exc-invoice" precedence="default">{`
        /* Recede by colour, not opacity: the rest of the paper stays readable. */
        .exc-paper [data-dim], .exc-paper [data-dim] * { transition: color .28s; }
        .exc-paper [data-dim="true"], .exc-paper [data-dim="true"] * { color: var(--text-muted); }
        @media (prefers-reduced-motion: reduce) { .exc-paper [data-dim], .exc-paper [data-dim] * { transition: none; } }
      `}</style>
      <article aria-label="Fatura F-2026-0481, Mavi Liman Ticaret" className="exc-paper mx-auto grid max-w-[38rem] gap-3 rounded-md bg-overlay p-4 text-small text-body shadow-raised ring-1 ring-line sm:p-6">
        <header data-dim={false} className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-3">
            <svg aria-hidden viewBox="0 0 40 40" className="size-10 shrink-0">
              <rect width="40" height="40" rx="9" style={{ fill: "color-mix(in oklab, var(--primary) 16%, var(--page-bg))" }} />
              <path d="M9 24h22l-3.500 7H12.500z" fill="var(--primary)" />
              <path d="M19 9v13h-8zM22 13l7 9h-7z" style={{ fill: "color-mix(in oklab, var(--primary) 55%, var(--page-bg))" }} />
              <path d="M7 34q4-3 8 0t8 0 8 0 6 0" fill="none" stroke="var(--primary)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <div>
              <p className="text-base font-semibold text-strong">Mavi Liman Ticaret</p>
              <p className="text-micro text-muted">Rıhtım Caddesi 12, Kıyı</p>
            </div>
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-3 text-micro">
            <dt className="text-muted">Fatura No</dt>
            <dd className="text-end font-mono text-strong">F-2026-0481</dd>
            <dt className="text-muted">Tarih</dt>
            <dd className="text-end text-strong">18 Kasım 2026</dd>
            <dt className="text-muted">Vade</dt>
            <dd className="text-end text-strong">2 Aralık 2026</dd>
          </dl>
        </header>

        <Mark zone="vkn" active={zone} onPick={onPick} tone={fixed ? "success" : "danger"} label="Vergi numarası">
          <span className="flex flex-wrap items-center gap-x-3">
            <span className="text-micro font-medium text-muted">Vergi Numarası</span>
            <span className={cn("font-mono text-base font-semibold", fixed ? "text-success" : "text-danger")}>
              100 3847 <Swapped value={fixed ? "2650" : "2560"} mark /> 0003
            </span>
          </span>
        </Mark>

        <table data-dim={zone !== "tutar"} className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line text-micro text-muted">
              <th className="py-1.5 text-start font-medium">Hizmet</th>
              <th className="py-1.5 text-start font-medium max-sm:hidden">Miktar</th>
              <th className="py-1.5 text-end font-medium">Tutar (₺)</th>
            </tr>
          </thead>
          <tbody>
            {LINES.map(([name, qty, sum]) => (
              <tr key={name} className="border-b border-line-soft">
                <td className="py-1.5 text-strong">{name}</td>
                <td className="py-1.5 max-sm:hidden">{qty}</td>
                <td className="py-1.5 text-end font-mono tabular-nums">{sum}</td>
              </tr>
            ))}
            <tr>
              <td className="pt-2 text-muted max-sm:hidden" />
              <td className="pt-2 text-muted">Ara Toplam</td>
              <td className="pt-2 text-end font-mono tabular-nums">40.208,33</td>
            </tr>
            <tr>
              <td className="max-sm:hidden" />
              <td className="text-muted">KDV %20</td>
              <td className="text-end font-mono tabular-nums">8.041,67</td>
            </tr>
          </tbody>
        </table>

        <Mark zone="tutar" active={zone} onPick={onPick} tone="warning" label="Tutar" className="justify-end">
          <span className="flex w-full items-baseline justify-between gap-3">
            <span className="text-small font-semibold text-strong">Ödenecek Toplam</span>
            <span className="font-mono text-read font-semibold text-strong tabular-nums">₺48.250,00</span>
          </span>
        </Mark>

        <Mark zone="iban" active={zone} onPick={onPick} tone="warning" label="Banka hesabı">
          <span className="flex flex-wrap items-center gap-x-3">
            <span className="text-micro font-medium text-muted">IBAN</span>
            <span className="font-mono text-small font-semibold text-strong">TR00 0000 0000 0041 7726 8801</span>
          </span>
        </Mark>
      </article>
    </div>
  );
}

function Amounts() {
  const bars = [
    { label: "Aylık Ortalama", value: "₺16.100", part: 1 / 3, tone: "bg-line-strong" },
    { label: "Bu Fatura", value: "₺48.250", part: 1, tone: "bg-warning" },
  ];
  return (
    <div className="grid gap-3">
      {bars.map((b) => (
        <div key={b.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
          <span className="text-small font-medium text-muted">{b.label}</span>
          <span className="font-mono text-base font-semibold text-strong tabular-nums">{b.value}</span>
          <span aria-hidden className="col-span-2 h-2.5 rounded-full bg-surface-raised">
            <span className={cn("block h-full rounded-full", b.tone)} style={{ width: `${b.part * 100}%` }} />
          </span>
        </div>
      ))}
      <p className="text-small text-muted">Son 12 ayın ortalaması. Sefer sayısı ayda 1-2 iken bu faturada 4.</p>
    </div>
  );
}

export function EvidenceLens({ zone, onPick, fixed }: { zone: Zone; onPick: (z: Zone) => void; fixed: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid gap-4">
      <div role="group" aria-label="İncelenen neden" className="flex flex-wrap gap-2">
        {ZONES.map((z) => (
          <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => onPick(z.id)} className={cn("inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-small font-semibold ring-1 transition-colors", zone === z.id ? "bg-primary text-on-primary ring-primary" : "bg-overlay text-strong ring-line hover:bg-surface-raised")}>
            {z.label}
            <span className={cn("text-micro font-medium", zone === z.id ? "" : "text-muted")}>{z.id === "vkn" && fixed ? "Eşleşti" : z.short}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <m.div key={zone} role="region" aria-live="polite" aria-label="Karşılaştırma" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: DUR.fast } }} transition={{ duration: DUR.base, ease: EASE }} className="rounded-lg bg-surface p-4 ring-1 ring-line sm:[&_dl]:grid-cols-2">
          {zone === "vkn" ? (
            <ValueDiff
              rows={[
                { label: "Faturada Yazan", groups: ["100", "3847", fixed ? "2650" : "2560", "0003"], tone: fixed ? "good" : "bad", note: fixed ? "Düzeltilmiş faturadan" : "Tedarikçi faturaya elle yazmış: 5 ile 6 yer değiştirmiş" },
                { label: "Doğrulanmış Kayıt", groups: ["100", "3847", "2650", "0003"], tone: "good", note: "Vergi sicilinden 3 Mart'ta doğrulandı" },
              ]}
            />
          ) : zone === "iban" ? (
            <ValueDiff
              rows={[
                { label: "Bu Faturada", groups: ["TR00", "0000 0000", "0041 7726 8801"], tone: "bad", note: "İlk kez bu faturada görülüyor" },
                { label: "Son 14 Faturada", groups: ["TR00", "0000 0000", "0090 1254 3307"], tone: "good", note: "Son ödeme 2 Ekim'de bu hesaba gitti" },
              ]}
            />
          ) : (
            <Amounts />
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
