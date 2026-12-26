import { ArrowUpRight } from "lucide-react";
import { CornerLabel } from "@/components/ui/corner-label";
import { Wallpaper } from "@/components/ui/wallpaper";
import { hero, nav, type HeroProps, type CornerScene } from "@/lib/content";
import { HeroActions } from "./shared";

/**
 * corner: koyu tam ekran sahne (kutup ışığı), yazı öncülüğünde bir kapak:
 * sol altta köşe ayraçlı etiket ve dev başlık, sağ kenarda dar bir İÇİNDEKİLER
 * sütunu (menünün bölümleri, numaralı ve çizgili). Editoryal; mesaj kısa ve
 * iddialıysa, sayfa bölümleri okunacak bir sıra oluşturuyorsa. Telefonda
 * içindekiler başlığın altına iner.
 *
 * Zemin illüstrasyon ve temayla dönmez; yazı sabit açık, örtü `bg-scrim`
 * (kontrast iki temada aynı). Başlık (LCP) düz metin, ilk karede görünür.
 */
export function CornerHero({ copy, scene }: HeroProps<CornerScene>) {
  const c = { ...hero, ...copy };
  const contents = scene?.contents ?? nav.links;
  return (
    <section id="ust" aria-label="Giriş" className="scene-hero relative isolate overflow-hidden bg-strong">
      <Wallpaper scene="aurora" className="absolute inset-0 -z-10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim" />
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl content-end gap-10 px-4 pt-20 pb-10 sm:px-6 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-end lg:gap-16">
        <div className="min-w-0">
          {c.eyebrow ? <CornerLabel tone="media">{c.eyebrow}</CornerLabel> : null}
          <h1 className="mt-6 max-w-3xl text-display font-semibold text-balance text-on-brand sm:text-hero">
            {c.title.map((line) => line.text).join(" ")}
          </h1>
          <p className="mt-5 max-w-xl text-lead text-on-brand/85">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} tone="media" className="mt-8" />
        </div>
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
