import { hero, type HeroProps, type StatementScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { StatementStreet } from "./StatementStreet";
import { StreetHouses } from "./StreetScene";
import { SceneLayer } from "@/components/scene/SceneLayer";
import { HeroActions, HeroShell, HeroTitle } from "./shared";

/**
 * Tüm genişlikte dev tipografi: mesajın kendisi tasarım. Açıklama yok;
 * başlığın altında tek satırlık künye ve eylemler, ince bir çizgiyle ayrılmış.
 * With `scene` the sentence stands over a street the visitor can put in order (StatementStreet).
 */
export function StatementHero({ copy, scene }: HeroProps<StatementScene>) {
  const c = { ...hero, ...copy };
  const actions = <HeroActions primary={c.primary} secondary={c.secondary} />;
  return (
    <HeroShell scene={!scene && hero.scene ? <SceneLayer /> : null} className={scene ? "[&>.hero-backdrop]:h-[calc(100%+4rem)]" : undefined}>
      {/* A poster: the sentence at the top, the line with the action at the foot of the first screen. */}
      <div className={cn("flex flex-col", scene ? "min-h-[calc(100svh-4rem)] pt-8 sm:pt-10" : "mx-auto max-w-6xl justify-between px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:min-h-[min(calc(100svh-4rem),50rem)] lg:pt-24 lg:pb-14")}>
        <HeroTitle lines={c.title} inkAll className={cn("max-[22.5rem]:text-display", scene ? "street-title" : "statement-title", scene && "mx-auto w-full max-w-6xl px-4 sm:px-6")} />
        {scene ? (
          <StatementStreet scene={scene} houses={<StreetHouses />} actions={actions} meta={c.meta} />
        ) : (
          <div className="mt-10 flex flex-col gap-6 border-t border-line pt-6 sm:mt-14 md:flex-row md:items-center md:justify-between">
            <p className="font-mono text-small text-muted">{c.meta}</p>
            {actions}
          </div>
        )}
      </div>
    </HeroShell>
  );
}
