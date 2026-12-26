import { RollingNumber } from "@/components/motion/RollingNumber";
import { TrackBarChart } from "@/components/ui/track-bar-chart";
import { hero, SAMPLE_NOTE, type HeroProps, type LiveDataScene } from "@/lib/content";
import { DueWeek } from "./DueWeek";
import { HeroActions, HeroEyebrow, HeroShell, HeroStats, HeroTitle, asOfLabel } from "./shared";

/**
 * live-data: kahramanın kendisi RAKAM. Küçük başlık ve eylem üstte; altında
 * tek dev sayı (bu haftanın toplamı) ve hemen yanında yedi günlük seyri, en
 * altta üç destek rakamı. Ürün ölçülebilir bir sonuç vaat ediyorsa ve sayının
 * gerçek kaynağı varsa. Damga saat değil TARİH yazar: veri günlük, dakika
 * uydurmak sahte kesinlik olur.
 * With `scene.due` the figure answers a week of receipt piles (`DueWeek`).
 */
export function LiveDataHero({ copy, scene }: HeroProps<LiveDataScene>) {
  const c = { ...hero, ...copy };
  const { closed } = scene ?? c.board;
  const due = scene?.due;
  return (
    <HeroShell scene={false}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className="text-display" />
            <p className="mt-4 max-w-md text-read text-soft">{c.description}</p>
          </div>
          <HeroActions primary={c.primary} secondary={c.secondary} />
        </div>

        {due ? (
          <div className="mt-8 border-t border-line pt-7">
            <DueWeek closed={closed} due={due} note={c.trend.note} />
          </div>
        ) : (
          <div className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:gap-12">
            <div>
              <p className="text-base text-muted">{closed.title}</p>
              <p className="live-figure mt-2 font-bold text-strong tabular-nums">
                <RollingNumber value={closed.value} delayMs={200} />
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-small text-muted">
                <span className="rounded-full bg-success-wash px-2 py-0.5 font-semibold text-success">{closed.delta}</span>
                {c.trend.note}
              </p>
            </div>
            {/* One series: it takes the action's colour, so the hero stays one family in every palette. */}
            <div className="min-w-0 [--chart-2:var(--primary)]">
              <TrackBarChart title={c.trend.title} series={2} height="h-44 sm:h-52" data={closed.weekly.map((value, index) => ({ label: closed.days[index] ?? "", value }))} />
            </div>
          </div>
        )}

        <HeroStats items={c.stats.items} className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6" figureClassName="text-title sm:text-heading" />
        <p className="mt-4 text-micro text-muted">
          <time dateTime={c.stats.asOf}>{asOfLabel(c.stats.asOf)}</time> · {SAMPLE_NOTE}
        </p>
      </div>
      <style href="hero-live-data" precedence="default">{`.live-figure { font-size: clamp(5.5rem, 17vw, 11rem); line-height: 0.85; letter-spacing: -0.055em; }`}</style>
    </HeroShell>
  );
}
