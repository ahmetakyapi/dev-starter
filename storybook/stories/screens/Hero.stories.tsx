import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Hero, isSceneHero } from "@/components/heroes";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HERO_VARIANTS } from "@/lib/content";
import { DEFAULT_THEME } from "@/lib/theme";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { testOnly } from "../_lib/testOnly";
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

/** Every signature interaction is tried the way a keyboard user would reach it. */
const tried = (steps: (hero: ReturnType<typeof within>, root: HTMLElement) => Promise<void>) =>
  testOnly(async ({ canvasElement }: { canvasElement: HTMLElement; globals: Record<string, unknown> }) => {
    const root = canvasElement.querySelector<HTMLElement>("#ust")!;
    await steps(within(root), root);
  });
const press = async (control: HTMLElement, key: string) => {
  control.focus();
  await userEvent.keyboard(key);
};

export const Showcase: Story = {
  name: "Vitrin (Varsayılan)", args: { variant: "showcase" },
  play: tried(async (hero, root) => {
    await waitFor(() => expect(hero.getByRole("button", { name: "Dağıt" })).toBeVisible());
    await press(hero.getByRole("button", { name: "Dağıt" }), "{Enter}");
    await expect(root.querySelectorAll("[data-loose]")).toHaveLength(6);
    await press(hero.getByRole("button", { name: "Topla" }), "{Enter}");
    await expect(root.querySelectorAll("[data-loose]")).toHaveLength(0);
  }),
};
export const EditorialSplit: Story = {
  name: "İkiye Bölünmüş", args: { variant: "editorial-split" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: /Ayşe Korkmaz/ }), "{Enter}");
    await waitFor(() => expect(hero.getByRole("button", { name: /^Burak Kaya.*13\.00.*İptal Et$/ })).toBeVisible(), { timeout: 8000 });
  }),
};
export const Statement: Story = {
  name: "Tek Cümle", args: { variant: "statement" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: "Bildir: Taşan Konteyner" }), "{Enter}");
    await expect(hero.getByRole("status")).toHaveTextContent("Çınar Sokak 8");
  }),
};
export const ProductFrame: Story = {
  name: "Ürün Çerçevesi", args: { variant: "product-frame" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: /^Ece Karataş/ }), "{Enter}");
    await waitFor(() => expect(hero.getByRole("button", { name: /^Ece Karataş, Oda/ })).toBeVisible());
  }),
};
export const LiveData: Story = {
  name: "Canlı Veri", args: { variant: "live-data" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: /Fatura, Cum/ }), "{Enter}");
    await waitFor(() => expect(hero.queryByText("Bu Hafta Takip Bekleyenler")).toBeNull());
  }),
};
export const Bento: Story = {
  name: "Bento Düzeni", args: { variant: "bento" },
  play: tried(async (hero, root) => {
    const hour = hero.getByRole("slider", { name: "Günün Saati" });
    await expect(hour).toHaveAttribute("aria-valuetext", "22.00, 20 kW, Bina Boş, Tüketim Sürüyor");
    await press(hero.getByRole("button", { name: /^Klimayı Kapat/ }), "{Enter}");
    await press(hero.getByRole("button", { name: /^Işıkları Kapat/ }), "{Enter}");
    await expect(hero.getByText("₺0")).toBeVisible();
    // user-event has no arrow keys for a native range; the browser handles them.
    fireEvent.change(hour, { target: { value: "23" } });
    await expect(hour).toHaveAttribute("aria-valuetext", "23.00, 5 kW, Bina Boş, Hatlar Kapalı");
  }),
};
export const Minimal: Story = {
  name: "Sade", args: { variant: "minimal" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: "Do" }), "asd");
    await expect(hero.getByRole("img", { name: "Deneme Sayfası: Do, Re, Mi" })).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(document.activeElement).toHaveAccessibleName("Re Diyez");
  }),
};
export const ScrollStage: Story = {
  name: "Kaydırmalı Sahne", args: { variant: "scroll-stage" },
  play: tried(async (hero, root) => {
    const [sign] = hero.getAllByRole("button", { name: "Örnek İmza At" });
    await press(sign, "{Enter}");
    await waitFor(() => expect(hero.getByRole("status")).not.toBeEmptyDOMElement());
  }),
};
export const Atmosphere: Story = { name: "Atmosfer", args: { variant: "atmosphere" },
  play: tried(async (hero) => {
    const fourth = hero.getByRole("radio", { name: "20.35 Kabak Çiçeği Dolması" });
    await press(fourth, "{ArrowRight}");
    await expect(hero.getByRole("radio", { name: "21.00 Közde Ahtapot" })).toBeChecked();
  }),
};
export const Floating: Story = {
  name: "Süzülen Kartlar", args: { variant: "floating" },
  play: tried(async (hero, root) => {
    const hour = hero.getByRole("slider", { name: "Günün Saati" });
    const before = hour.getAttribute("aria-valuetext");
    fireEvent.change(hour, { target: { value: hour.getAttribute("max") } });
    await expect(hour.getAttribute("aria-valuetext")).not.toBe(before);
  }),
};
export const Horizon: Story = { name: "Ufuk", args: { variant: "horizon" },
  play: tried(async (hero) => {
    await expect(hero.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await press(hero.getByRole("button", { name: "Saati Onayla" }), "{Enter}");
    await waitFor(() => expect(hero.getByRole("status")).toHaveTextContent("Nar sulandı: nem şimdi %58"), { timeout: 8000 });
    await expect(hero.getByRole("button", { name: "Sıradaki: Biber" })).toBeVisible();
  }),
};
export const Corner: Story = { name: "Köşe Etiketi", args: { variant: "corner" },
  play: tried(async (hero) => {
    const line = hero.getByRole("slider", { name: "Rölöve ile onarılmış hal arasındaki çizgi" });
    // user-event has no arrow keys for a native range; the browser handles them.
    fireEvent.change(line, { target: { value: "80" } });
    await expect(line).toHaveAttribute("aria-valuetext", "Onarım Sonrası %80");
  }),
};
export const Calm: Story = {
  name: "Sakin Akış", args: { variant: "calm" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: /^D\.3,.*bekliyor/ }), "{Enter}");
    await waitFor(() => expect(hero.getByRole("button", { name: /^D\.3,.*teslim edildi/ })).toBeVisible(), { timeout: 8000 });
  }),
};
export const Gallery: Story = { name: "Sergi Kapısı", args: { variant: "gallery" },
  play: tried(async (hero) => {
    const field = hero.getByRole("textbox", { name: "Yarım adres" });
    await userEvent.clear(field);
    await userEvent.type(field, "lale");
    await expect(hero.getAllByRole("listitem")).toHaveLength(3);
    await expect(hero.getByRole("list")).toHaveTextContent("Lale Sokak");
  }),
};
export const Framed: Story = {
  name: "Çizgili Çerçeve", args: { variant: "framed" },
  play: tried(async (hero, root) => {
    await press(hero.getByRole("button", { name: "İzni Onayla" }), "{Enter}");
    await expect(hero.getByRole("status")).not.toHaveTextContent("Onaylanana kadar bordro değişmez.");
  }),
};
export const Prompt: Story = { name: "Niyet Çubuğu", args: { variant: "prompt" },
  play: tried(async (hero) => {
    await userEvent.type(hero.getByRole("textbox", { name: "Nereye, kaç gün" }), "likya{Enter}");
    await expect(hero.getByRole("button", { name: "Likya Yolu" })).toHaveAttribute("aria-pressed", "true");
  }),
};
export const Vista: Story = { name: "Manzara", args: { variant: "vista" } };
export const Flow: Story = { name: "İş Akışı Sahnesi", args: { variant: "flow" },
  play: tried(async (hero) => {
    await press(hero.getByRole("button", { name: "Ödemeyi Onayla" }), "{Enter}");
    await expect(hero.getByRole("status")).toHaveTextContent("Onayladın");
  }),
};
export const Devices: Story = { name: "Üç Telefon", args: { variant: "devices" },
  play: tried(async (hero) => {
    await press(hero.getByRole("button", { name: "Velilere Gönder" }), "{Enter}");
    await expect(hero.getByRole("status")).toHaveTextContent("Ödev: 24 veliye ulaştı");
    await press(hero.getByRole("radio", { name: "Ödev" }), "{ArrowRight}");
    await press(hero.getByRole("button", { name: "Velilere Gönder" }), "{Enter}");
    await expect(hero.getByRole("status")).toHaveTextContent("Toplantı: 24 veliye ulaştı");
  }),
};
