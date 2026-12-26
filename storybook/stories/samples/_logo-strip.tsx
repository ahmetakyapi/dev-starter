"use client";

import { Marquee } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

/** Kurgusal kelime işaretleri: farklı ağırlık ve harf aralığı, hepsi metin. */
const MARKS = [
  { name: "Kuzeyenerji", cls: "font-display text-lg italic" },
  { name: "VOLTİS", cls: "text-base font-extrabold tracking-wider" },
  { name: "Yeşilakış", cls: "text-lg font-bold tracking-tight" },
  { name: "terravolt", cls: "font-mono text-base tracking-tight" },
  { name: "Akarsu Grid", cls: "text-base font-light tracking-[0.2em] uppercase" },
] as const;

export function LogoStrip({ tone = "default", label = "Güvenen Kuruluşlar" }: { tone?: "default" | "media"; label?: string }) {
  return (
    <div className="w-full">
      <p className={cn("text-center text-small", tone === "media" ? "text-on-brand/80" : "text-muted")}>{label}</p>
      <Marquee label={`${label}, örnek markalar`} duration={36} control tone={tone} className={cn("mt-4", tone === "media" ? "text-on-brand/80" : "text-soft")}>
        {MARKS.map((mark) => (
          <span key={mark.name} className={cn("whitespace-nowrap", mark.cls)}>
            {mark.name}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
