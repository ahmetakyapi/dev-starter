import { ArrowUpRight } from "lucide-react";
import { CornerLabel } from "@/components/ui/corner-label";
import { Wallpaper } from "@/components/ui/wallpaper";
import { hero, nav, type HeroProps, type CornerScene } from "@/lib/content";
import { cn } from "@/lib/utils";
import { RestorationWipe } from "./RestorationWipe";
import { HeroActions } from "./shared";

/**
 * corner: koyu tam ekran sahne (kutup ışığı), yazı öncülüğünde bir kapak:
 * sol altta köşe ayraçlı etiket ve dev başlık, sağ kenarda dar bir İÇİNDEKİLER
 * sütunu (menünün bölümleri, numaralı ve çizgili). Editoryal; mesaj kısa ve
 * iddialıysa, sayfa bölümleri okunacak bir sıra oluşturuyorsa. Telefonda
 * içindekiler başlığın altına iner.
 *
 * `scene.house` verilince kapağın üstünde ofisin işi durur: tek çizgiyle
 * rölöveden onarılmış eve geçilen cephe (`RestorationWipe`); verilmezse düz kapak.
 *
 * Zemin illüstrasyon ve temayla dönmez; yazı sabit açık, örtü `bg-scrim`
 * (kontrast iki temada aynı). Başlık (LCP) düz metin, ilk karede görünür.
 */
export function CornerHero({ copy, scene }: HeroProps<CornerScene>) {
  const c = { ...hero, ...copy };
  const contents = scene?.contents ?? nav.links;
  const house = scene?.house;
  return (
    <section id="ust" aria-label="Giriş" className="scene-hero relative isolate overflow-hidden bg-strong">
      {house ? (
        <div aria-hidden className="corner-night absolute inset-0 -z-10" />
      ) : (
        <>
          <Wallpaper scene="aurora" className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-scrim" />
        </>
      )}
      <style href="hero-corner-night" precedence="default">{`.corner-night { background: linear-gradient(var(--chart-ink) 4%, color-mix(in oklab, var(--primary) 26%, var(--chart-ink)) 56%, var(--chart-ink) 76%); }`}</style>
      <div className={cn("mx-auto grid max-w-6xl content-end gap-x-10 gap-y-8 px-4 pb-10 sm:px-6 lg:items-end lg:gap-x-14", house ? "min-h-[calc(100dvh-4rem)] pt-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_13rem]" : "min-h-[calc(100dvh-4rem)] pt-20 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_15rem]")}>
        {house ? (
          <div className="min-w-0 lg:col-span-3">
            <RestorationWipe copy={house} />
          </div>
        ) : null}
        <div className="min-w-0">
          {c.eyebrow ? <CornerLabel tone="media">{c.eyebrow}</CornerLabel> : null}
          <h1 className={cn("max-w-3xl font-semibold text-balance text-on-brand", house ? "mt-4 text-display" : "mt-6 text-display sm:text-hero")}>
            {house ? c.title.map((line) => <span key={line.text} className="block">{line.text}</span>) : c.title.map((line) => line.text).join(" ")}
          </h1>
          {house ? null : <p className="mt-5 max-w-xl text-lead text-on-brand/85">{c.description}</p>}
          {house ? null : <HeroActions primary={c.primary} secondary={c.secondary} tone="media" className="mt-8" />}
        </div>
        {house ? (
          <div className="min-w-0">
            <p className="max-w-xl text-read text-on-brand/85 text-pretty">{c.description}</p>
            <HeroActions primary={c.primary} secondary={c.secondary} tone="media" className="mt-5" />
          </div>
        ) : null}
        <nav aria-label="İçindekiler" className="min-w-0 lg:self-stretch lg:border-l lg:border-on-brand/25 lg:pl-6">
          <ol className="flex h-full flex-col justify-end divide-y divide-on-brand/20 border-y border-on-brand/20">
            {contents.map((link, index) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-12 items-center gap-4 text-base text-on-brand hover:bg-on-brand/10">
                  <span aria-hidden className="font-mono text-small text-on-brand/70 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">{link.label}</span>
                  <ArrowUpRight aria-hidden className="size-4 text-on-brand/70" />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
