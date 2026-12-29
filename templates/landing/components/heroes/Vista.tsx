import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { hero, heroScenes, type HeroProps, type HeroScene } from "@/lib/content";
import { HeroActions } from "./shared";
import { VistaLand, VistaStars, VistaSun } from "./VistaScene";

const LIGHT_ICONS = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon };

/**
 * vista: a full-screen landscape with a large serif headline in its sky. The visitor picks the
 * hour (dawn, day, dusk, night) and the whole scene changes light; on scroll the headline sinks
 * behind the peak. For a brand whose mood matters more than a product screen and whose message
 * fits in two sentences.
 *
 * WHY THIS WAY (2026-12-26, land rendered 2026-12-29): the old scene was a row of equal triangles, the text ran over
 * the ridges and two glass boxes floated on top. Now there is one subject (the peak), the text has
 * the sky to itself, and the rest stands on the dark ground, without a box.
 *
 * - Layers: sky → headline → land. The land is drawn over the headline, so the depth is real, but
 *   at rest nothing covers a letter.
 * - The hour picker is four radio buttons and `:has()` in landing.css: no JavaScript, works with
 *   the arrow keys.
 * - The scene does not follow the page theme; text is always light. Measured behind the headline:
 *   4.3:1 or more at every hour (large text needs 3:1); smaller text stands on the ground, 12:1 up.
 * - The headline (LCP) is plain text, visible in the first frame.
 */
export function VistaHero({ copy, scene }: HeroProps<HeroScene<"vista">>) {
  const c = { ...hero, ...copy };
  const { note, light } = scene ?? heroScenes.vista;
  return (
    <section id="ust" aria-label="Giriş" className="vista scene-hero relative isolate flex min-h-dvh flex-col overflow-hidden text-on-brand">
      <div aria-hidden className="vista-sky absolute inset-0 -z-30">
        <VistaStars />
      </div>

      <div className="vista-copy relative -z-10 mx-auto w-full max-w-6xl px-4 pt-12 text-center sm:px-6 sm:pt-14">
        <h1 className="hero-serif hero-serif-xl text-balance text-on-brand">
          {c.title.map((line) => (
            <span key={line.text} className="block md:inline">
              {line.text}{" "}
            </span>
          ))}
        </h1>
      </div>

      <div className="pointer-events-none relative min-h-[max(17rem,28vw)] flex-1">
        <VistaSun />
        <VistaLand />
      </div>

      <div className="vista-ground relative">
        <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-8 px-4 pt-3 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-xl">
            <p className="text-lead text-pretty text-on-brand/90">{c.description}</p>
            <HeroActions primary={c.primary} secondary={note.link} tone="media" className="mt-6 max-sm:grid max-sm:grid-cols-2 max-sm:[&_a]:w-full max-sm:[&_a]:px-3" />
          </div>
          <div className="grid gap-3 lg:justify-items-end lg:text-right">
            <p className="max-w-sm text-base text-pretty text-on-brand/75">{note.text}</p>
          <fieldset className="min-w-0">
            <legend className="sr-only">{light.label}</legend>
            <div className="inline-flex rounded-full bg-on-brand/10 p-1 ring-1 ring-on-brand/20 ring-inset">
              {light.options.map(({ value, label }) => {
                const Icon = LIGHT_ICONS[value as keyof typeof LIGHT_ICONS] ?? Sun;
                return (
                  <label
                    key={value}
                    className="relative flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3.5 text-base font-medium text-on-brand/85 transition-colors duration-200 hover:text-on-brand has-checked:bg-on-brand has-checked:text-chart-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-on-brand sm:px-4"
                  >
                    <input type="radio" name="vista-light" value={value} defaultChecked={value === light.initial} className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none" />
                    <Icon aria-hidden className="size-4 max-sm:hidden" />
                    {label}
                  </label>
                );
              })}
            </div>
            </fieldset>
          </div>
        </div>
      </div>
    </section>
  );
}
