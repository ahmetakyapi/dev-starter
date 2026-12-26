import { hero, type HeroProps, type RoomsScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { FrameTilt } from "./FrameTilt";
import { HeroBoard } from "./HeroBoard";
import { RoomBoard } from "./RoomBoard";
import { HeroActions, HeroEyebrow, HeroMedia, HeroShell, HeroTitle } from "./shared";

/**
 * Üstte başlık ve eylem, altında kaydırdıkça düzleşen ürün çerçevesi.
 * With `scene` the frame is the room calendar itself (`RoomBoard`), flat so dragging stays exact.
 */
export function ProductFrameHero({ copy, scene }: HeroProps<RoomsScene>) {
  const c = { ...hero, ...copy };
  return (
    <HeroShell scene={false}>
      <div className={cn("mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6", scene ? "sm:pt-10" : "sm:pt-16 lg:pb-24")}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
            <HeroTitle lines={c.title} className={scene ? "section-title" : "text-display sm:text-hero"} />
            <p className="mt-6 max-w-xl text-lead text-soft">{c.description}</p>
          </div>
          <HeroActions primary={c.primary} secondary={c.secondary} className="shrink-0" />
        </div>
        {scene ? (
          <div className="mt-8">
            <RoomBoard scene={scene} />
          </div>
        ) : (
          <FrameTilt className="mt-12 sm:mt-16">
            {/* Yüzen tek katman: gölge burada meşru (ton farkı kuralının istisnası). */}
            <HeroMedia image={c.image} sizes="(min-width: 1152px) 1104px, 100vw" className="aspect-[16/10] w-full shadow-floating" fallback={<HeroBoard board={c.board} />} />
          </FrameTilt>
        )}
      </div>
    </HeroShell>
  );
}
