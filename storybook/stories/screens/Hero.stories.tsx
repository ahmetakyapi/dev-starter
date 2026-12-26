import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Hero, isSceneHero } from "@/components/heroes";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HERO_VARIANTS } from "@/lib/content";
import { DEFAULT_THEME } from "@/lib/theme";
import { HERO_CATALOG, type HeroCatalogEntry } from "../examples/hero-copy";

/**
 * The template header names the site from constants. The story shows the
 * hero's sample product instead: brand and sign-up label are swapped in place.
 * The header and `main` are siblings, as on the page (the scene rule needs it).
 */
function Screen({ children, entry, overScene }: { children: ReactNode; entry?: HeroCatalogEntry; overScene: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!entry) return;
    const brand = ref.current?.querySelector(".header-start > span:last-child");
    if (brand) brand.textContent = entry.brand;
    const signUp = ref.current?.querySelector(".header-end > a");
    if (signUp && entry.copy.primary) signUp.textContent = entry.copy.primary.label;
  }, [entry]);
  return (
    <div ref={ref} className="min-h-dvh bg-page text-body">
      <SiteHeader key={entry?.brand} initialTheme={DEFAULT_THEME} overScene={overScene} />
      <main id="icerik">{children}</main>
    </div>
  );
}

const meta = {
  title: "Ekranlar/Açılış Üst Bölümleri",
  id: "landing-hero",
  component: Hero,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Landing şablonunun on dokuz kahraman düzeni; `lib/content.ts` → `hero.variant` ile tek satırda seçilir.",
      },
    },
  },
  args: { variant: "showcase" },
  argTypes: { variant: { control: "select", options: HERO_VARIANTS } },
  // Üst bilgiyle: kahramanın zemini başlığın altına uzanır (-4rem), sayfadaki gibi görünsün.
  render: ({ variant }) => {
    const entry = HERO_CATALOG[variant] as HeroCatalogEntry | undefined;
    return (
      <Screen entry={entry} overScene={isSceneHero(variant)}>
        <Hero variant={variant} copy={entry?.copy} scene={entry?.scene} />
      </Screen>
    );
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Showcase: Story = { name: "Vitrin (Varsayılan)", args: { variant: "showcase" } };
export const EditorialSplit: Story = { name: "İkiye Bölünmüş", args: { variant: "editorial-split" } };
export const Statement: Story = { name: "Tek Cümle", args: { variant: "statement" } };
export const ProductFrame: Story = { name: "Ürün Çerçevesi", args: { variant: "product-frame" } };
export const LiveData: Story = { name: "Canlı Veri", args: { variant: "live-data" } };
export const Bento: Story = { name: "Bento Düzeni", args: { variant: "bento" } };
export const Minimal: Story = { name: "Sade", args: { variant: "minimal" } };
export const ScrollStage: Story = { name: "Kaydırmalı Sahne", args: { variant: "scroll-stage" } };
export const Atmosphere: Story = { name: "Atmosfer", args: { variant: "atmosphere" } };
export const Floating: Story = { name: "Süzülen Kartlar", args: { variant: "floating" } };
export const Horizon: Story = { name: "Ufuk", args: { variant: "horizon" } };
export const Corner: Story = { name: "Köşe Etiketi", args: { variant: "corner" } };
export const Calm: Story = { name: "Sakin Akış", args: { variant: "calm" } };
export const Gallery: Story = { name: "Sergi Kapısı", args: { variant: "gallery" } };
export const Framed: Story = { name: "Çizgili Çerçeve", args: { variant: "framed" } };
export const Prompt: Story = { name: "Niyet Çubuğu", args: { variant: "prompt" } };
export const Vista: Story = { name: "Manzara", args: { variant: "vista" } };
export const Flow: Story = { name: "İş Akışı Sahnesi", args: { variant: "flow" } };
export const Devices: Story = { name: "Üç Telefon", args: { variant: "devices" } };
