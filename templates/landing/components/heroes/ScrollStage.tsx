import { hero, SAMPLE_NOTE, type HeroProps } from "@/lib/content";
import { HeroActions, HeroEyebrow, HeroShell, HeroTitle } from "./shared";
import { StageFrame } from "./StageLines";

/**
 * scroll-stage: sahne İLK ekranda kurulu. Solda başlık ve üç adımın cümlesi,
 * sağda o adımın ürün hali; kaydırdıkça etkin cümle ve sahne birlikte
 * değişir. Hikaye üç adımda anlatılabiliyorsa.
 */
export function ScrollStageHero({ copy }: HeroProps) {
  const c = { ...hero, ...copy };
  return (
    <HeroShell scene={false}>
      <StageFrame
        lines={c.stage}
        scenes={c.stageScenes}
        sample={SAMPLE_NOTE}
        head={
          <div>
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className="text-display" />
          </div>
        }
        actions={<HeroActions primary={c.primary} secondary={c.secondary} />}
      />
    </HeroShell>
  );
}
