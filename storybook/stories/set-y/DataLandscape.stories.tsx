import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { DataLandscape, spreadEnds } from "@/components/ui/data-landscape";

/** Tekrarlanabilir ÖRNEK seri: rastgelelik indeksten gelir. */
const walk = (seed: number, drift: number, wave: number) => {
  let value = 100;
  return Array.from({ length: 90 }, (_, i) => {
    value *= 1 + drift + Math.sin(i * wave + seed) * 0.022 + Math.sin(i * 1.7 + seed * 3) * 0.013;
    return value;
  });
};

const meta = {
  title: "Grafikler/Veri Manzarası",
  id: "data-landscape",
  component: DataLandscape,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Gerçek serileri arka arkaya duran sırtlar olarak çizer: uzak sırtlar bağlam, öndekiler konu, aralarındaki toprak fark. Bir sayfanın tek büyük sahnesi içindir; kesin okuma için `area-chart`. Buğu yok: derinlik düz renkli katmanlardan gelir. Saf SVG, sunucu bileşeni.",
      },
    },
  },
  args: {
    summary: "Üç yılda Fındık ₺48.200, Çay ₺21.900 oldu",
    className: "h-160",
    ridges: [
      { id: "bugday", values: walk(1, 0.006, 0.11) },
      { id: "arpa", values: walk(4, 0.004, 0.19) },
      { id: "findik", values: walk(2, 0.016, 0.13), front: true, tone: 3, label: "Fındık", value: "₺48.200" },
      { id: "cay", values: walk(6, 0.006, 0.16), front: true, tone: 1, label: "Çay", value: "₺21.900" },
    ],
    children: (
      <div className="p-6 sm:p-12">
        <h2 className="max-w-2xl text-display font-semibold tracking-tight text-balance sm:text-hero">Çay Yerine Fındık Ekseydik</h2>
        <p className="mt-4 text-lead text-body">Aynı tarla, üç hasat. Rakamlar ÖRNEK.</p>
      </div>
    ),
  },
} satisfies Meta<typeof DataLandscape>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img")).toHaveAccessibleName("Üç yılda Fındık ₺48.200, Çay ₺21.900 oldu");
    // Birbirine yakın biten iki değerin etiketi üst üste binmez, sırası bozulmaz.
    const [low, high] = spreadEnds([0.4, 0.41], 0.1);
    await expect(high - low).toBeCloseTo(0.1);
  },
};

export const Scenery: Story = {
  name: "Etiketsiz Sahne",
  args: {
    summary: "Tahıl fiyatlarının üç yıllık seyri",
    className: "h-120",
    children: null,
    top: 0.6,
    ridges: [1, 4, 6, 9].map((seed) => ({ id: `s${seed}`, values: walk(seed, 0.005, 0.1 + seed / 60) })),
  },
};
