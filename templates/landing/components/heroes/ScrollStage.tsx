import { hero, SAMPLE_NOTE, type FieldScene, type HeroProps } from "@/lib/content";
import { HeroActions, HeroEyebrow, HeroShell, HeroTitle } from "./shared";
import { FaultScene, RouteScene, RowsScene } from "./FieldScenes";
import { SignScene } from "./SignScene";
import { StageFrame } from "./StageLines";

/**
 * scroll-stage: sahne İLK ekranda kurulu. Solda başlık ve üç adımın cümlesi,
 * sağda o adımın hali; kaydırdıkça ya da adıma basınca etkin cümle ve sahne
 * birlikte değişir. Hikaye üç adımda anlatılabiliyorsa.
 *
 * `scene` verilirse üç adım çizimle anlatılır (arıza, rota, imzalı form; saha
 * işi); verilmezse `stageScenes` satır listeleri olarak basılır.
 */
export function ScrollStageHero({ copy, scene }: HeroProps<FieldScene>) {
  const c = { ...hero, ...copy };
  const scenes = scene
    ? [<FaultScene key="fault" data={scene.fault} />, <RouteScene key="route" data={scene.route} />, <SignScene key="sign" data={scene.form} code={scene.fault.code} />]
    : c.stageScenes.map((item) => <RowsScene key={item.title} scene={item} />);
  return (
    <HeroShell scene={false}>
      <StageFrame
        lines={c.stage}
        scenes={scenes}
        sample={SAMPLE_NOTE}
        head={
          <div>
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className="text-[clamp(2.25rem,3.9vw,3.5rem)] leading-[1.05] tracking-tight" />
          </div>
        }
        actions={<HeroActions primary={c.primary} secondary={c.secondary} />}
      />
    </HeroShell>
  );
}
