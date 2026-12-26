"use client";

import { Marquee } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

/** Fictional customer word marks, all text: weight and tracking tell them apart. */
const MARKS = [
  { name: "VOLTİS", cls: "text-base font-extrabold tracking-wider" },
  { name: "Yeşilakış", cls: "text-lg font-bold tracking-tight" },
  { name: "terravolt", cls: "font-mono text-base tracking-tight" },
  { name: "AKARSU GRİD", cls: "text-base font-light tracking-[0.2em]" },
  { name: "Mandalin Gıda", cls: "font-display text-lg italic" },
  { name: "Sarpdağ Çelik", cls: "text-base font-semibold" },
  { name: "BUZHAN", cls: "text-base font-extrabold tracking-[0.14em]" },
  { name: "Liman Market", cls: "text-lg font-medium tracking-tight" },
] as const;

export function LogoStrip({ tone = "default", label = "Güvenen Kuruluşlar" }: { tone?: "default" | "media"; label?: string }) {
  return (
    <div className="w-full">
      <p className={cn("text-center text-small", tone === "media" ? "text-on-brand/80" : "text-muted")}>{label}</p>
      <Marquee label={`${label}, örnek markalar`} duration={48} control tone={tone} gap={3} className={cn("mt-2 gap-1", tone === "media" ? "text-on-brand/80" : "text-soft")}>
        {MARKS.map((mark) => (
          <span key={mark.name} className={cn("whitespace-nowrap", mark.cls)}>
            {mark.name}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
