import { CalendarClock, Mail, MessageCircle, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { EdgeBlur } from "@/components/ui/edge-blur";
import { OfferCard } from "@/components/ui/offer-card";
import { Wallpaper } from "@/components/ui/wallpaper";
import { PromptField } from "./PromptField";
import { TripPlanner, type Trip } from "./TripPlanner";
import { hero, heroScenes, SAMPLE_NOTE, type HeroProps, type HeroScene } from "@/lib/content";

/** Kapsam çiplerinin ikonu (içerikte ikon tutulmaz: düz veri kalır). */
const SCOPE_ICONS: Record<string, ReactNode> = {
  "e-posta": <Mail aria-hidden />,
  form: <CalendarClock aria-hidden />,
  sohbet: <MessageCircle aria-hidden />,
};

/** Scopes without their own icon take these in order. */
const SCOPE_FALLBACK: readonly ReactNode[] = Object.values(SCOPE_ICONS);

/**
 * `scene.trips` verilince şablon kartları yerine planın kendisi durur: harita ve
 * gün gün rota (`TripPlanner`).
 *
 * prompt: "anlat, gerisini o yapsın". Ortalı künye hapı + sıkı başlık, altında
 * NİYET ÇUBUĞU (`PromptBar`: yaz → kapsam çiplerini aç/kapa → gönder) ve
 * hemen altında kenarları kademeli buğulu (`EdgeBlur`) yatay şablon kartı
 * şeridi (`OfferCard`). Ürünün girdisi doğal dilse (yapay zekalı planlayıcı,
 * otomasyon kurucu, arama): ziyaretçi ilk ekranda neyi yazacağını görür,
 * kartlar "hazır başlangıçlar" der. Manzara turu (2026-11-28).
 *
 * NEDEN BÖYLE: çubuk sayfanın tek odağı (tek birincil eylem); kartlar
 * çubuğun altında ve sayfa kenarından taşar, kenar buğusu "devamı var" der
 * ama metni kesmez (buğu yalnız kenardaki kartın dış yarısında). Kart
 * görselleri illüstrasyon (`Wallpaper`), fotoğraf yok.
 *
 * Boş gönderimde `PromptField` kısa bir ileti gösterir. Çubuk `onSubmit` almaz; yerel form `hero.primary.href`e
 * GET ile gider (`q`, `kapsam`). Gerçek üründe o adres planlayıcının kendisi.
 * Kartların sayıları ÖRNEK. Başlık (LCP) düz metin.
 */
export function PromptHero({ copy, scene }: HeroProps<HeroScene<"prompt"> & { trips?: readonly Trip[] }>) {
  const c = { ...hero, ...copy };
  const p = scene ?? heroScenes.prompt;
  if (scene?.trips) {
    return (
      <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
        <div aria-hidden className="prompt-mist pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]" />
        <div className="mx-auto grid max-w-5xl justify-items-center px-4 pt-10 pb-12 text-center sm:px-6">
          <h1 className="text-display font-semibold text-balance text-strong" style={{ letterSpacing: "-0.04em" }}>
            {c.title.map((line) => <span key={line.text} className="block">{line.text}</span>)}
          </h1>
          <p className="mt-3 mb-6 max-w-xl text-read text-body text-pretty">{c.description}</p>
          <TripPlanner trips={scene.trips} placeholder={p.placeholder} submitLabel={p.submitLabel} emptyMessage={p.emptyMessage} scopes={p.scopes} listLabel={p.listLabel} />
          <p className="mt-3 text-micro text-muted">{SAMPLE_NOTE}</p>
        </div>
      </section>
    );
  }
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate overflow-clip">
      <div aria-hidden className="prompt-mist pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]" />
      <div className="mx-auto grid max-w-4xl justify-items-center px-4 pt-14 text-center sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-md bg-overlay px-3 py-1.5 text-small text-body ring-1 ring-line ring-inset">
          <Sparkles aria-hidden className="size-3.5 text-primary-ink" />
          {p.badge}
        </p>
        <h1 className="mt-6 text-display font-semibold text-balance text-strong sm:text-hero" style={{ letterSpacing: "-0.055em" }}>
          {c.title.map((line) => (
            <span key={line.text} className="block">
              {line.text}
            </span>
          ))}
        </h1>
        <p className="mt-5 max-w-xl text-lead text-muted text-pretty">{c.description}</p>
        <PromptField
          emptyMessage={p.emptyMessage}
          className="mt-9 w-full max-w-2xl min-w-0 text-left"
          action={c.primary.href}
          placeholder={p.placeholder}
          submitLabel={p.submitLabel}
          scopes={p.scopes.map((scope, index) => ({ ...scope, icon: SCOPE_ICONS[scope.value] ?? SCOPE_FALLBACK[index % SCOPE_FALLBACK.length] }))}
          defaultScopes={[...p.defaultScopes]}
        />
      </div>
      <p className="mt-4 px-4 text-center text-micro text-muted sm:mt-6">{SAMPLE_NOTE}</p>
      <EdgeBlur scrollable label={p.listLabel} className="mt-3" inset="max(1rem, calc((100% - 72rem) / 2))" listClassName="gap-4 pb-6 sm:gap-5" itemClassName="w-64 shrink-0 sm:w-72">
        {p.cards.map((card) => (
          <OfferCard
            key={card.title}
            title={card.title}
            headingLevel={2}
            tag={card.tag}
            media={<Wallpaper scene={card.scene} className="size-full" />}
            rating={{ value: card.rating }}
            meta={[card.meta]}
            price={card.price}
            priceUnit={card.unit}
            action={{ label: p.cardAction, href: c.primary.href }}
          />
        ))}
      </EdgeBlur>
    </section>
  );
}
