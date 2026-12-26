"use client";

import { BarChart3, Braces, Check, FlaskConical, PenTool, Sparkles, Star, Target } from "lucide-react";
import { useState } from "react";
import { DeviceFrame } from "@/components/ui/device-frame";
import { cn } from "@/lib/utils";

/**
 * The studio's one thing to try: pick a service and watch that layer of an app
 * land on the phone. Strategy is a sketch, design paints it, and so on. The
 * default shows a half built app, so the picture is complete without a click.
 */

const PARTS = [
  { id: "strategy", icon: Target, name: "Ürün Stratejisi" },
  { id: "design", icon: PenTool, name: "Mobil Tasarım" },
  { id: "build", icon: Braces, name: "iOS ve Android" },
  { id: "ai", icon: Sparkles, name: "Yapay Zeka" },
  { id: "test", icon: FlaskConical, name: "Test ve Kalite" },
  { id: "grow", icon: BarChart3, name: "Yayın ve Büyüme" },
] as const;

type Part = (typeof PARTS)[number]["id"];

const CSS = `
.sb-layer { transition: opacity 400ms var(--ease-brand), transform 500ms var(--ease-brand); }
.sb-layer:not([data-on]) { opacity: 0; transform: translateY(18px) scale(0.96); pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .sb-layer { transition: none; } }
`;

const layer = (on: boolean, extra?: string) => ({ "data-on": on || undefined, "aria-hidden": !on, className: cn("sb-layer", extra) });

function Tick({ on, className }: { on: boolean; className: string }) {
  return (
    <span {...layer(on, cn("absolute z-10 grid size-6 place-items-center rounded-full bg-success text-page", className))}>
      <Check aria-hidden className="size-3.5" strokeWidth={3} />
    </span>
  );
}

function Sketch({ on, label, className }: { on: boolean; label: string; className: string }) {
  return (
    <div {...layer(on, cn("absolute inset-x-3 grid place-items-center rounded-xl border border-dashed border-muted text-small text-body", className))}>
      {label}
    </div>
  );
}

function Screen({ has }: { has: (part: Part) => boolean }) {
  const sketch = has("strategy") && !has("design");
  const design = has("design");
  return (
    <div className="relative h-full text-left">
      {!has("strategy") && !design ? <p className="absolute inset-x-4 top-1/3 text-center text-small text-muted">Boş ekran. Bir hizmet seç.</p> : null}
      <Sketch on={sketch} label="Hedef: Birikim" className="top-2 h-9" />
      <Sketch on={sketch} label="Ana Değer" className="top-13 h-32" />
      <Sketch on={sketch} label="İlk Üç Akış" className="top-47 h-28" />

      <div {...layer(design, "absolute inset-x-3 top-2 flex items-center justify-between")}>
        <span className="text-base font-semibold text-strong">Kumbaram</span>
        <span className="size-7 rounded-full bg-primary-wash" />
      </div>
      <div {...layer(design, "absolute inset-x-3 top-12 h-33 rounded-2xl bg-primary p-4 text-on-primary")}>
        <p className="text-small">Tatil Kumbarası</p>
        <p className="mt-1 text-heading font-semibold tabular-nums">₺18.400</p>
        <div className="mt-4 h-2 rounded-full bg-on-primary/25">
          <div className="h-full w-[61%] rounded-full bg-on-primary" />
        </div>
        <p className="mt-2 text-micro">₺30.000 hedefin %61&rsquo;i</p>
      </div>
      <ul {...layer(design, "absolute inset-x-3 top-49 grid gap-1.5")}>
        {[
          ["Market Üstü", "+₺240"],
          ["Haftalık Otomatik", "+₺500"],
          ["Kahve Atlandı", "+₺90"],
        ].map(([name, sum]) => (
          <li key={name} className="flex justify-between rounded-xl bg-surface px-3 py-2 text-small text-strong">
            {name}
            <span className="tabular-nums">{sum}</span>
          </li>
        ))}
      </ul>

      <div {...layer(has("build"), "absolute inset-x-0 bottom-0 flex justify-around border-t border-line bg-page px-3 pt-2 pb-5")}>
        {["Ana Sayfa", "Hedefler", "Profil"].map((tab, i) => (
          <span key={tab} className={cn("grid justify-items-center gap-1 text-micro", i === 0 ? "text-primary-ink" : "text-muted")}>
            <span className={cn("size-4 rounded-md", i === 0 ? "bg-primary" : "bg-surface-raised")} />
            {tab}
          </span>
        ))}
      </div>

      <div {...layer(has("ai"), "absolute inset-x-3 bottom-16 flex gap-2 rounded-2xl bg-overlay p-3 text-small text-strong shadow-floating")}>
        <Sparkles aria-hidden className="size-4 shrink-0 text-primary-ink" />
        Haftada ₺150 daha ayırırsan tatile üç hafta erken çıkarsın.
      </div>

      <Tick on={has("test")} className="top-10 right-1" />
      <Tick on={has("test")} className="top-47 right-1" />
      <Tick on={has("test")} className="right-1 bottom-12" />
    </div>
  );
}

export function StudioBuilder() {
  const [on, setOn] = useState<ReadonlySet<Part>>(() => new Set<Part>(["strategy", "design", "build"]));
  const toggle = (part: Part) =>
    setOn((old) => {
      const next = new Set(old);
      if (!next.delete(part)) next.add(part);
      return next;
    });

  return (
    <div className="flex w-full flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
      <style href="studio-builder" precedence="default">
        {CSS}
      </style>
      <div className="relative">
        {/* The frame keeps the page's own dark tokens inside the fixed dark sky. */}
        <DeviceFrame size={256}>
          <Screen has={(part) => on.has(part)} />
        </DeviceFrame>
        <p {...layer(on.has("grow"), "absolute -top-3 -right-4 flex items-center gap-2 rounded-2xl bg-overlay px-3 py-2 text-small font-medium text-strong shadow-overlay sm:-right-10")}>
          <Star aria-hidden className="size-4 fill-current text-warning" />
          4,8 · 12.400 İndirme <span className="text-micro text-muted">örnek</span>
        </p>
      </div>
      <fieldset className="w-full max-w-sm text-left sm:w-56">
        <legend className="mb-2 text-small opacity-80">Neyi Biz Yapalım? Dokun, Telefona İnsin.</legend>
        <div className="grid grid-cols-2 gap-2 max-[22.5rem]:grid-cols-1 sm:grid-cols-1">
          {PARTS.map(({ id, icon: Icon, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={on.has(id)}
              onClick={() => toggle(id)}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-xl px-3 text-small font-medium ring-1 transition-[background-color,transform] active:scale-[0.97]",
                on.has(id) ? "bg-horizon-light text-horizon-dark ring-horizon-light" : "ring-horizon-light/25 hover:bg-horizon-light/10",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {name}
            </button>
          ))}
        </div>
        <p role="status" className="mt-3 text-small opacity-80">
          {on.size === PARTS.length ? "Uygulaman yayına hazır." : `${on.size} hizmet seçili, ${PARTS.length - on.size} parça bekliyor.`}
        </p>
      </fieldset>
    </div>
  );
}
