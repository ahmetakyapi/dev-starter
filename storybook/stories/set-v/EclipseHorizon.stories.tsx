import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight } from "lucide-react";
import { expect, within } from "storybook/test";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { expectLinksLand, Targets } from "../_lib/Targets";

function HeroContent() {
  return (
    <>
      <p className="rounded-full px-4 py-1.5 text-base ring-1 ring-current/25">Mobil Uygulama Stüdyosu</p>
      <h1 className="mt-6 text-hero font-semibold tracking-tight text-balance">Fikrin Cebe Sığsın</h1>
      <p className="mt-5 max-w-xl text-lead text-pretty opacity-85">
        Taslaktan mağaza sayfasına kadar tek ekip. İlk sürümü altı haftada telefonuna getiriyoruz.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href="#gorusme" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-horizon-light px-6 text-base font-medium text-horizon-dark">
          Görüşme Ayarla <ArrowRight aria-hidden className="size-4" />
        </a>
        <a href="#isler" className="inline-flex min-h-11 items-center rounded-full px-6 text-base font-medium ring-1 ring-current/30">
          İşlerimizi Gör
        </a>
      </div>
    </>
  );
}

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Tutulma Ufku",
  id: "eclipse-horizon",
  component: EclipseHorizon,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Koyu tanıtım kahramanının zemini: seyrek, soluk yıldızlar; alt bölümde ekrandan geniş bir gezegenin kenarı. Kenarın üstü ince, parlak, kavisli bir ışık çizgisi (ortada beyaz, yanlara doğru ton rengi), üstünde yükselen atmosfer ışıması, altında siyah gövde. İçerik kenarın üstünde ortalanır ve ona binmez. Zemin iki temada da koyu kalır. `tone` ışıma rengi (`primary` paletten, `neutral` beyaz), `rim` kenarın yüksekliği. Yıldız parıltısı hareketi azaltanda durur. Saf CSS, sunucu bileşeni. Işıltı turu.",
      },
    },
  },
  render: (args) => (
    <div className="bg-page">
      <EclipseHorizon {...args} />
      <Targets
        items={[
          ["gorusme", "Görüşme Ayarla", "30 dakikalık tanışma: fikir, kapsam ve takvim. Salı ve perşembe açık."],
          ["isler", "İşlerimizi Gör", "Kartlık, Cilt Defteri, Antika Göz: son üç yayın, üçü de altı hafta altında."],
        ]}
      />
    </div>
  ),
  args: { tone: "primary", rim: "low", stars: true, children: <HeroContent /> },
} satisfies Meta<typeof EclipseHorizon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Birincil Işıma",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = canvas.getByRole("heading", { level: 1, name: "Fikrin Cebe Sığsın" });
    await expect(heading).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Görüşme Ayarla" })).toBeInTheDocument();
    // Gezegen ve yıldızlar süs: erişilebilirlik ağacında yok.
    await expect(canvasElement.querySelector(".ui-eclipse-zone")).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelectorAll(".ui-eclipse-star").length).toBeGreaterThan(20);
    // Metin kenara binmez: eylemlerin altı, gezegen kenarının üstünde.
    const rim = canvasElement.querySelector(".ui-eclipse-planet")!.getBoundingClientRect();
    const cta = canvas.getByRole("link", { name: "İşlerimizi Gör" }).getBoundingClientRect();
    await expect(cta.bottom).toBeLessThanOrEqual(rim.top);
    // İlk ekranda 13 px altı metin yok.
    for (const el of canvasElement.querySelectorAll("h1, p, a")) {
      await expect(parseFloat(getComputedStyle(el).fontSize)).toBeGreaterThanOrEqual(13);
    }
  },
};

export const Neutral: Story = {
  name: "Beyaz Işıma ve Yüksek Kenar",
  args: { tone: "neutral", rim: "mid" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".ui-eclipse")).toHaveAttribute("data-rim", "mid");
    const rim = canvasElement.querySelector(".ui-eclipse-planet")!.getBoundingClientRect();
    const heading = within(canvasElement).getByRole("heading", { level: 1 }).getBoundingClientRect();
    await expect(heading.bottom).toBeLessThan(rim.top);
    await expectLinksLand(canvasElement);
  },
};

export const Starless: Story = {
  name: "Yıldızsız",
  args: { stars: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll(".ui-eclipse-star")).toHaveLength(0);
  },
};
