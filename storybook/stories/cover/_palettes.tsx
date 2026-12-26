import { Check, Moon, Sun } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";
import { palettes } from "../../../packages/@ahmet/theme/tokens";
import { PALETTES } from "../../.storybook/palettes";
import { pointOf, sweep } from "./_reveal";

type ThemeName = "light" | "dark";
export type PaletteName = keyof typeof palettes;

/**
 * Ten strips, one per palette, each drawn with that palette's own values. The strip under
 * the pointer (or in focus) opens; pressing it paints the whole catalog from that point.
 */
const CSS = `
.cv-strips { --cv-open: 8.5fr; display: grid; grid-template-columns: var(--cv-cols); transition: grid-template-columns 520ms var(--ease-brand); }
@media (min-width: 1024px) { .cv-strips { --cv-open: 5fr; } }
@media (max-width: 767px) { .cv-strips { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (prefers-reduced-motion: reduce) { .cv-strips { transition: none; } }`;

export function PaletteStrips({ palette, theme, onPick, onTheme }: { palette: PaletteName; theme: ThemeName; onPick: (value: PaletteName) => void; onTheme: (next: ThemeName) => void }) {
  const [over, setOver] = useState<string | null>(null);
  const open = over ?? palette;
  return (
    <section aria-labelledby="kapak-paletler" className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:px-8">
      <style href="cv-strips" precedence="default">
        {CSS}
      </style>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="grid gap-3">
          <h2 id="kapak-paletler" className="font-display text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-strong">
            Rengi Seç <span className="text-soft">Hepsi Birlikte Dönsün</span>
          </h2>
          <p className="max-w-[52ch] text-read text-pretty text-body">Bir şeride bas: bu sayfa, kenar çubuğu ve açtığın her örnek {PALETTES.length} paletten seçtiğine döner. Kontrast her iki temada da ölçülü.</p>
        </div>
        <button
          type="button"
          onClick={(e) => sweep(pointOf(e), palettes[palette][theme === "dark" ? "light" : "dark"].primary, () => onTheme(theme === "dark" ? "light" : "dark"))}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-5 text-base font-medium text-strong transition-colors hover:bg-surface-raised [&_svg]:size-4 [&_svg]:text-muted"
        >
          {theme === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
          {theme === "dark" ? "Açık Temaya Geç" : "Koyu Temaya Geç"}
        </button>
      </div>
      <div
        role="radiogroup"
        aria-label="Palet"
        className="cv-strips gap-2 md:h-96"
        style={{ "--cv-cols": PALETTES.map((p) => (p.value === open ? "minmax(0, var(--cv-open))" : "minmax(0, 1fr)")).join(" ") } as CSSProperties}
        onPointerLeave={() => setOver(null)}
      >
        {PALETTES.map((p) => {
          const name = p.value as PaletteName;
          const v = palettes[name][theme];
          const wide = p.value === open;
          return (
            <label
              key={p.value}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOver(p.value)}
              onClick={(e) => {
                // The click a label passes on to its input arrives here too, with the same place.
                if (e.target instanceof HTMLInputElement || name === palette) return;
                e.preventDefault();
                sweep(pointOf(e), v.primary, () => onPick(name));
              }}
              className="group relative isolate block min-h-24 min-w-0 cursor-pointer overflow-hidden rounded-2xl has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-line-focus"
              style={{ background: v.primaryWash, "--primary": v.primary, "--primary-ink": v.primaryInk } as CSSProperties}
            >
              <input
                type="radio"
                name="kapak-palet"
                value={p.value}
                checked={name === palette}
                aria-label={p.title}
                onFocus={() => setOver(p.value)}
                onBlur={() => setOver(null)}
                onChange={(e) => {
                  const box = e.currentTarget.parentElement!.getBoundingClientRect();
                  sweep({ x: box.left + box.width / 2, y: box.top + box.height / 2 }, v.primary, () => onPick(name));
                }}
                className="sr-only"
              />
              {/* The closed strip is the colour itself; the open one shows what it does on a screen. */}
              <span aria-hidden className={cn("absolute inset-0 -z-1 transition-opacity duration-500", wide ? "md:opacity-0" : "opacity-100")} style={{ background: v.primary }} />
              <span aria-hidden className={cn("absolute top-3 right-3 grid size-7 place-items-center rounded-full", name === palette ? "opacity-100" : "opacity-0")} style={{ background: v.onPrimary, color: v.primary }}>
                <Check className="size-4" strokeWidth={2.5} />
              </span>
              <span
                aria-hidden
                className={cn("absolute bottom-3 left-3.5 text-base font-semibold whitespace-nowrap transition-opacity duration-300 md:bottom-5 md:left-1/2 md:[writing-mode:vertical-rl]", wide && "md:opacity-0")}
                style={{ color: v.onPrimary }}
              >
                {p.title}
              </span>
              <span aria-hidden className={cn("absolute inset-y-0 left-0 hidden w-80 content-between p-6 lg:w-[22rem] transition-opacity md:grid", wide ? "opacity-100 delay-150 duration-300" : "opacity-0 duration-100")}>
                <span className="grid gap-1">
                  <span className="font-display text-display leading-none font-semibold tracking-[-0.035em]" style={{ color: v.primaryInk }}>
                    {p.title}
                  </span>
                  <span className="font-mono text-base" style={{ color: v.primaryInk }}>
                    {v.primary}
                  </span>
                </span>
                <span className="grid gap-3 rounded-xl bg-overlay p-4 shadow-raised">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-base text-muted">Bu Haftaki Satış</span>
                    <span className="text-title font-semibold text-strong tabular-nums">₺84.320</span>
                  </span>
                  <Sparkline values={[32, 38, 35, 47, 44, 58, 66]} title="Bu Haftaki Satış" width={320} height={56} className="h-14 w-full text-primary" />
                  <span className="inline-flex min-h-10 items-center justify-center rounded-lg text-base font-semibold" style={{ background: v.primary, color: v.onPrimary }}>
                    Raporu Aç
                  </span>
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
