import { FloatCard, FloatCards } from "@/components/ui/float-cards";
import { hero, SAMPLE_NOTE, type HeroProps, type RouteScene } from "@/lib/content";
import { RouteHero } from "./RouteHero";
import { HeroActions, HeroEyebrow, HeroShell, HeroTitle } from "./shared";

/**
 * floating: with `scene` the picture is a drawn delivery route the visitor scrubs (`RouteHero`).
 * Without it: ortada başlık, çevresinde hafif döndürülmüş, kenara taşan süzülen
 * ürün kartları. Süzülen kartlar süs: `aria-hidden`, `xl` altında gizli
 * (dar genişlikte başlığa ve eyleme biniyorlardı). Orada aynı veri boş bırakılmaz: başlığın altında yatay, yapışmalı bir
 * şerit (`xl:hidden`) iki kartı (huni + haftalık kapanan) gerçek içerik olarak
 * gösterir; hero ilk ekranı doldurur ama aşmaz.
 *
 * Kart içerikleri `hero.board` (ÖRNEK veri) ve `hero.stats`'tan gelir; yeni
 * veri alanı yok.
 */
export function FloatingHero({ copy, scene }: HeroProps<RouteScene>) {
  const c = { ...hero, ...copy };
  if (scene) {
    return (
      <HeroShell scene={false}>
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pt-8 pb-7 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className="section-title" />
          </div>
          <div className="max-w-md">
            <p className="text-read text-soft">{c.description}</p>
            <HeroActions primary={c.primary} secondary={c.secondary} className="mt-5" />
          </div>
        </div>
        <RouteHero scene={scene} />
      </HeroShell>
    );
  }
  const { funnel, closed, thread } = c.board;
  const peak = Math.max(...closed.weekly);
  const first = funnel.stages[0];
  const last = funnel.stages[funnel.stages.length - 1];
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate">
      <FloatCards className="xl:min-h-[calc(100dvh-4rem)]">
        <FloatCard at={{ left: "3%", top: "12%" }} rotate={-5} depth={1} className="w-60 max-xl:hidden">
          <p className="text-micro text-muted">{funnel.title}</p>
          <p className="mt-1 text-display font-semibold text-strong tabular-nums">{first.value.toLocaleString("tr-TR")}</p>
          <p className="text-micro text-muted">
            {first.label} → {last.label}: {last.value.toLocaleString("tr-TR")}
          </p>
        </FloatCard>
        <FloatCard at={{ right: "2%", top: "8%" }} rotate={4} depth={2} delay={2} className="w-64 max-xl:hidden">
          <p className="text-micro text-muted">{closed.title}</p>
          <div className="mt-3 flex h-16 items-end gap-1.5">
            {closed.weekly.map((value, i) => (
              <span key={closed.days[i]} className="flex-1 rounded-sm bg-primary" style={{ height: `${(value / peak) * 100}%` }} />
            ))}
          </div>
          <p className="mt-2 text-micro text-muted">
            {closed.value} · {closed.delta}
          </p>
        </FloatCard>
        <FloatCard at={{ left: "4%", bottom: "8%" }} rotate={3} depth={2} delay={4} className="w-64 max-xl:hidden">
          <p className="text-small font-semibold text-strong">{thread.title}</p>
          <ul className="mt-2 space-y-1.5">
            {thread.steps.map((step) => (
              <li key={step.label} className="flex items-center justify-between gap-3 text-micro text-body">
                <span>{step.label}</span>
                <span className="text-muted tabular-nums">{step.time}</span>
              </li>
            ))}
          </ul>
        </FloatCard>
        <FloatCard at={{ right: "5%", bottom: "10%" }} rotate={-4} depth={1} delay={1} className="w-52 max-xl:hidden">
          {c.stats.items.slice(0, 2).map((item) => (
            <div key={item.label} className="first:mb-3">
              <p className="text-micro text-muted">{item.label}</p>
              <p className="text-lead font-semibold text-strong tabular-nums">{item.value}</p>
            </div>
          ))}
        </FloatCard>
        <div className="relative z-10 mx-auto flex min-h-[inherit] max-w-2xl flex-col items-center justify-center px-4 pt-14 pb-8 text-center sm:px-6 md:pt-20 md:pb-12 xl:py-20">
          <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
          <HeroTitle lines={c.title} className="text-display sm:text-hero" />
          <p className="mt-6 max-w-xl text-lead text-soft">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} className="mt-8 justify-center" />
        </div>
        <p className="relative z-10 mb-3 px-4 text-center text-micro text-muted xl:absolute xl:inset-x-0 xl:bottom-3 xl:mb-0">{SAMPLE_NOTE}</p>
        <ul className="relative z-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-10 md:mx-auto md:max-w-xl md:justify-center xl:hidden [scrollbar-width:none]" aria-label="Panodan örnekler">
          <li className="w-64 shrink-0 snap-center rounded-xl border border-line bg-overlay p-4 shadow-raised">
            <p className="text-micro text-muted">{funnel.title}</p>
            <p className="mt-1 text-display font-semibold text-strong tabular-nums">{first.value.toLocaleString("tr-TR")}</p>
            <p className="text-micro text-muted">
              {first.label} → {last.label}: {last.value.toLocaleString("tr-TR")}
            </p>
          </li>
          <li className="w-64 shrink-0 snap-center rounded-xl border border-line bg-overlay p-4 shadow-raised">
            <p className="text-micro text-muted">{closed.title}</p>
            <div className="mt-3 flex h-14 items-end gap-1.5">
              {closed.weekly.map((value, i) => (
                <span key={closed.days[i]} className="flex-1 rounded-sm bg-primary" style={{ height: `${(value / peak) * 100}%` }} />
              ))}
            </div>
            <p className="mt-2 text-micro text-muted">
              {closed.value} · {closed.delta}
            </p>
          </li>
        </ul>
      </FloatCards>
    </section>
  );
}
