"use client";

import { RefreshCw } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The bank card the form is writing on: it fills as the fields are typed, marks
 * the field in focus and turns over for the security code. A fictional card, no network mark.
 */

export type CardSpot = "card" | "expiry" | "cvc" | "cardName" | null;

const FACE = "absolute inset-0 overflow-hidden rounded-xl p-[6%] text-on-primary shadow-floating [backface-visibility:hidden]";
const paint = { background: "linear-gradient(135deg, var(--primary), color-mix(in oklab, var(--primary) 72%, black))" };

function Spot({ on, children, className }: { on: boolean; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("rounded-md px-1.5 py-0.5 ring-2 ring-transparent transition-[box-shadow,background-color] duration-200", on && "bg-on-primary/15 ring-on-primary/80", className)}>
      {children}
    </span>
  );
}

export function PayCard({
  number,
  expiry,
  cvc,
  name,
  spot,
  declined,
  flipped,
  onFlip,
}: {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
  spot: CardSpot;
  declined: boolean;
  flipped: boolean;
  onFlip: () => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const plain = number.replace(/\s/g, "");
  const groups = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, k) => plain[i * 4 + k] ?? "•").join(""));
  return (
    <m.div
      key={declined ? "declined" : "ok"}
      className="mx-auto w-full max-w-80 [perspective:60rem]"
      animate={declined && !reduced ? { x: [0, -10, 9, -6, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div
        className="relative aspect-[1.586] w-full transition-transform duration-500 ease-brand [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transform: flipped ? "rotateY(180deg)" : undefined }}
      >
        <div aria-hidden className={cn(FACE, "flex flex-col justify-between")} style={paint}>
          <span className="absolute -top-1/3 -right-1/4 aspect-square w-3/4 rounded-full bg-on-primary/10" />
          <span className="absolute -bottom-2/5 left-1/4 aspect-square w-2/3 rounded-full bg-on-primary/8" />
          <div className="relative flex items-center justify-between">
            <span className="text-base font-semibold">Örnek Kart</span>
            {declined ? (
              <span className="rounded-full bg-danger px-2 py-0.5 text-small font-semibold text-on-primary">Onaylanmadı</span>
            ) : (
              <svg viewBox="0 0 24 24" className="size-6 opacity-80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 9a5 5 0 0 1 0 6M10 6.5a9 9 0 0 1 0 11M14 4a13 13 0 0 1 0 16" />
              </svg>
            )}
          </div>
          <svg viewBox="0 0 44 32" className="relative h-[16%] w-auto self-start">
            <rect width="44" height="32" rx="6" className="fill-warning-fill" />
            <path d="M0 11h13v10H0M44 11H31v10h13M13 4v24M31 4v24M13 16h18" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1.5" />
          </svg>
          <p className="relative flex justify-between font-mono text-[clamp(0.95rem,4.6cqw,1.2rem)] tracking-wider tabular-nums">
            {groups.map((group, i) => (
              <Spot key={i} on={spot === "card" && Math.min(3, Math.floor(plain.length / 4)) === i} className="px-0.5">
                {group}
              </Spot>
            ))}
          </p>
          <div className="relative flex items-end justify-between gap-3">
            <Spot on={spot === "cardName"} className="min-w-0 -ml-1.5">
              <span className="block text-micro opacity-70">Kart Sahibi</span>
              <span className="block truncate text-base font-semibold">{name.trim() ? name.toLocaleUpperCase("tr-TR") : "AD SOYAD"}</span>
            </Spot>
            <Spot on={spot === "expiry"} className="shrink-0 text-right">
              <span className="block text-micro opacity-70">Son Kullanma</span>
              <span className="block font-mono text-base tabular-nums">{expiry || "AA/YY"}</span>
            </Spot>
          </div>
        </div>
        <div aria-hidden className={cn(FACE, "px-0 [transform:rotateY(180deg)]")} style={paint}>
          <span className="block h-[18%] bg-chart-ink" />
          <div className="mt-[7%] flex items-center gap-2 px-[6%]">
            <span className="h-9 flex-1 rounded-sm bg-on-primary/80 [background-image:repeating-linear-gradient(-45deg,transparent_0_5px,color-mix(in_oklab,var(--primary)_22%,transparent)_5px_7px)]" />
            <Spot on={spot === "cvc"} className="shrink-0 bg-on-primary/15">
              <span className="font-mono text-read font-semibold tabular-nums">{cvc.padEnd(3, "•")}</span>
            </Spot>
          </div>
          <p className="mt-[5%] px-[6%] text-small opacity-80">Güvenlik kodu kartın arkasındaki 3 rakam.</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onFlip}
        className="mx-auto mt-2 flex min-h-11 items-center gap-2 rounded-full px-4 text-small font-semibold text-muted transition-colors hover:bg-surface hover:text-strong active:scale-[0.98]"
      >
        <RefreshCw aria-hidden className="size-3.5" />
        {flipped ? "Ön Yüzü Gör" : "Arka Yüzü Gör"}
      </button>
    </m.div>
  );
}
