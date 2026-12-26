import { Timeline } from "@/components/ui/timeline";
import { hero, SAMPLE_NOTE, type HeroProps, type MinimalScene } from "@/lib/content";
import { MusicBench } from "./MusicBench";
import { HeroActions, HeroEyebrow, HeroShell, HeroTitle } from "./shared";

const DAY = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });

/**
 * minimal: iki sütunlu kısa giriş (belge, blog, değişiklik günlüğü). Solda
 * küçük başlık ve eylem, sağda EN YENİ kayıtlar tarihli liste halinde: içerik
 * sayfasında ilk ekran tanıtım değil içeriğin kendisidir. Sahne yok, kart yok;
 * iki sütun tek kıl çizgiyle ayrılır. Telefonda liste başlığın altına iner.
 * With `scene` the visitor plays the piano at the foot and the sheet writes it down (MusicBench).
 */
export function MinimalHero({ copy, scene }: HeroProps<MinimalScene>) {
  const c = { ...hero, ...copy };
  const { entries } = c;
  if (scene)
    return (
      <HeroShell scene={false} className="flex min-h-[calc(100svh-4rem)] flex-col [&>.hero-backdrop]:h-[calc(100%+4rem)]">
        <MusicBench scene={scene}>
          <div className="min-w-0">
            <div className="max-sm:hidden">
              <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            </div>
            <HeroTitle lines={c.title} className="text-hero lg:text-[clamp(3rem,4.1vw,3.75rem)]" />
            <p className="mt-4 max-w-md text-read sm:mt-5 sm:text-lead text-pretty text-soft">{c.description}</p>
            <HeroActions primary={c.primary} secondary={c.secondary} className="mt-5 sm:mt-7" />
          </div>
        </MusicBench>
      </HeroShell>
    );
  return (
    <HeroShell scene={false}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:pt-28 lg:pb-32">
        <div className="grid gap-10 md:grid-cols-2 md:gap-0">
          <div className="min-w-0 md:pr-10">
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className="text-display lg:text-hero" />
            <p className="mt-4 max-w-md text-read lg:mt-6 lg:text-lead text-soft">{c.description}</p>
            <HeroActions primary={c.primary} secondary={c.secondary} className="mt-7" />
          </div>
          <div className="min-w-0 border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-strong">{entries.title}</h2>
              {entries.sample ? <span className="text-micro text-muted">{SAMPLE_NOTE}</span> : null}
            </div>
            <Timeline
              events={entries.items.map((entry, index) => ({
                id: entry.date,
                at: entry.date,
                when: `${DAY.format(new Date(`${entry.date}T00:00:00Z`))} · ${entry.kind}`,
                title: (
                  <a href={entry.href} className="underline-offset-4 hover:underline">
                    {entry.title}
                  </a>
                ),
                tone: index === 0 ? "primary" : "neutral",
              }))}
            />
          </div>
        </div>
      </div>
    </HeroShell>
  );
}
