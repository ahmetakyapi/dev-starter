import { ArrowRight, Check } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonClass } from "@/components/ui/Button";
import { hero, SAMPLE_NOTE, type HeroProps, type ShelfScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ParcelShelf } from "./ParcelShelf";

/**
 * calm: Sakin Akış kahramanı (`~/dev-starter/knowledge/design-directions.md` → `sakin-akis`).
 *
 * TASARIM GEREKÇESİ. Pano yok: sola hizalı bir okuma sütunu ve altında TEK
 * talebin yolu, yan yana üç durak (`hero.board.thread`). Hiyerarşi boyla
 * değil TONLA: başlığın ilk satırı güçlü, kalanı soluk; degrade, ışıma ve
 * parçacık sahnesi yok. Kişi ve ekip sayfası, kütüphane kapağı, sakin ürün.
 * With `scene` the right half is the drawn parcel shelf at the desk (`ParcelShelf`) instead of the path.
 *
 * Başlık (LCP) ilk karede GÖRÜNÜR: satırlar maskenin içinde kayar (`.line-mask`,
 * app/landing.css), opaklık değişmez. `hero.scene` bu düzende okunmaz.
 */
export function CalmHero({ copy, scene }: HeroProps<ShelfScene>) {
  const c = { ...hero, ...copy };
  const { thread } = c.board;
  const meta = [c.eyebrow, c.meta].filter(Boolean).join(" · ");
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
      <div
        className={cn(
          "mx-auto px-4 pb-16 sm:px-6",
          scene ? "grid max-w-6xl items-center gap-12 pt-10 sm:pt-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:gap-8 lg:py-10" : "max-w-4xl pt-14 sm:pt-24",
        )}
      >
        <div className={cn(scene && "min-w-0 lg:col-span-5")}>
        <h1 className={cn("font-semibold text-balance text-strong", scene ? "section-title" : "text-display sm:text-hero")}>
          {c.title.map((line, index) => (
            <span key={line.text} className="line-mask">
              <span className={index === 0 ? "line-rise" : "line-rise text-muted"} style={{ "--line": index } as CSSProperties}>
                {line.text}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-7 max-w-xl text-lead text-body text-pretty">{c.description}</p>
        <div className="hero-fade mt-9 flex flex-wrap items-center gap-3">
          <a href={c.primary.href} className={buttonClass({ variant: "primary", size: "lg", className: "rounded-full" })}>
            {c.primary.label}
            <ArrowRight aria-hidden />
          </a>
          {c.secondary ? (
            <a href={c.secondary.href} className={buttonClass({ variant: "ghost", size: "lg", className: "rounded-full ring-1 ring-line ring-inset" })}>
              {c.secondary.label}
            </a>
          ) : null}
        </div>
        {meta ? <p className="hero-fade mt-5 text-small text-muted">{meta}</p> : null}
        </div>

        {scene ? (
          <div className="hero-fade min-w-0 lg:col-span-7">
            <ParcelShelf scene={scene} />
          </div>
        ) : (
        <div className="hero-fade mt-16 sm:mt-24">
          <p className="flex flex-wrap items-baseline justify-between gap-2 text-small text-muted">
            <span className="font-medium text-strong">{thread.title}</span>
            <span>{SAMPLE_NOTE}</span>
          </p>
          <ol className="mt-4 grid sm:grid-cols-3">
            {thread.steps.map((step) => (
              <li key={step.label} className="relative flex gap-3 border-l border-line pb-6 pl-5 last:pb-0 sm:block sm:border-t sm:border-l-0 sm:pt-5 sm:pb-0 sm:pl-0">
                <span aria-hidden className="absolute top-0 left-0 grid size-5 -translate-x-1/2 place-items-center rounded-full bg-success-wash text-success sm:-translate-y-1/2 sm:translate-x-0 [&_svg]:size-3">
                  <Check strokeWidth={3} />
                </span>
                <p className="text-read font-medium text-strong">{step.label}</p>
                <p className="text-base text-muted tabular-nums sm:mt-1">{step.time}</p>
              </li>
            ))}
          </ol>
        </div>
        )}
      </div>
    </section>
  );
}
