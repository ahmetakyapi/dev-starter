import { hero, type HeroProps } from "@/lib/content";
import { HeroActions, HeroShell, HeroTitle } from "./shared";

/**
 * Tüm genişlikte dev tipografi: mesajın kendisi tasarım. Açıklama yok;
 * başlığın altında tek satırlık künye ve eylemler, ince bir çizgiyle ayrılmış.
 */
export function StatementHero({ copy }: HeroProps) {
  const c = { ...hero, ...copy };
  return (
    <HeroShell scene={hero.scene}>
      {/* A poster: the sentence at the top, the line with the action at the foot of the first screen. */}
      <div className="mx-auto flex max-w-6xl flex-col justify-between px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:min-h-[min(calc(100svh-4rem),50rem)] lg:pt-24 lg:pb-14">
        <HeroTitle lines={c.title} inkAll className="statement-title max-[22.5rem]:text-display" />
        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-6 sm:mt-14 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-small text-muted">{c.meta}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} />
        </div>
      </div>
    </HeroShell>
  );
}
