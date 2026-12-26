import { hero, type ClinicScene, type HeroProps } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ClinicDay } from "./ClinicDay";
import { HeroBoard } from "./HeroBoard";
import { SceneLayer } from "@/components/scene/SceneLayer";
import { HeroActions, HeroEyebrow, HeroMedia, HeroShell, HeroTitle } from "./shared";

/**
 * Solda başlık ve eylem, sağda gerçek ürün görseli (yoksa canlı pano). Telefonda görsel alta iner.
 * With `scene` the right side is a clinic day the visitor can cancel from (`ClinicDay`).
 */
export function EditorialSplitHero({ copy, scene }: HeroProps<ClinicScene>) {
  const c = { ...hero, ...copy };
  return (
    <HeroShell scene={!scene && hero.scene ? <SceneLayer /> : null}>
      <div className={cn("mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 sm:pt-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:py-16", scene ? "lg:gap-8" : "lg:gap-12")}>
        <div className={cn("min-w-0", scene ? "lg:col-span-5" : "lg:col-span-6")}>
          <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
          <HeroTitle lines={c.title} className="section-title" />
          <p className="mt-6 max-w-xl text-lead text-soft">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} className="mt-8" />
        </div>
        {scene ? (
          <div className="min-w-0 lg:col-span-7">
            <ClinicDay scene={scene} />
          </div>
        ) : (
          <HeroMedia
            image={c.image}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] w-full lg:col-span-5 lg:aspect-[4/5]"
            fallback={<HeroBoard board={c.board} />}
            fallbackClassName="lg:col-span-6"
          />
        )}
      </div>
    </HeroShell>
  );
}
