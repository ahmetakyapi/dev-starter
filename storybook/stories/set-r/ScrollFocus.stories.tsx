import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { ScrollFocus } from "@/components/ui/scroll-focus";
import { ShotCard } from "@/components/ui/shot-card";
import { WORKS } from "./_flow";
import { RoasteryArt, type RoasteryScene } from "../_lib/roastery-art";

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Kaydırma Odağı",
  id: "scroll-focus",
  component: ScrollFocus,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Öğe ekranın altından yükselirken buğudan netleşir: saydamlık .34→1, bulanıklık 8px→0, kayma 18px→0, ölçek 1.012→1 (`title`: .2→1, 10px, 14px). Kaydırma konumuna bağlı, geri kaydırınca geri sarar. Sunucu bileşeni: CSS `animation-timeline: view()`; desteklemeyen tarayıcıda ve hareket azaltmada içerik düz ve tam görünür. Kahramana ve gövde metnine verilmez.",
      },
    },
  },
  args: { children: null },
  render: () => (
    <div className="mx-auto grid max-w-2xl gap-16 px-4 py-[40vh]">
      <ScrollFocus variant="title" as="h2" className="text-title font-medium text-strong">
        Son İşler
      </ScrollFocus>
      {WORKS.slice(0, 4).map((w) => {
        const Scene = w.scene;
        return (
          <ScrollFocus key={w.id}>
            <ShotCard title={w.title} description={w.description} meta={w.meta}>
              <Scene />
            </ShotCard>
          </ScrollFocus>
        );
      })}
    </div>
  ),
} satisfies Meta<typeof ScrollFocus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // İçerik DOM'da hep tam: geçiş yalnız görsel.
    await expect(canvas.getByRole("heading", { level: 2, name: "Son İşler" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("article")).toHaveLength(4);
  },
};

const JOURNAL: readonly [RoasteryScene, string, string][] = [
  ["harvest", "Yamaç Hasadı", "Huila, 1.700 m"],
  ["drying", "Kurutma Yatakları", "On iki gün gölgede"],
  ["roaster", "Kavrum Günü", "Salı, 12 kg tambur"],
  ["brewing", "Tadım Masası", "Cuma, 10.00"],
];

/** The effect inside a scrolling panel: what enters from below sharpens as the reader scrolls. */
export const Journal: Story = {
  name: "Kaydırılan Akış",
  parameters: { layout: "centered" },
  render: () => (
    <div tabIndex={0} role="region" aria-label="Kavrum Günlüğü" className="h-[23rem] w-[min(100vw-2rem,24rem)] overflow-y-auto overscroll-contain rounded-2xl bg-surface p-4 outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
      <ScrollFocus variant="title" as="h2" className="mb-3 flex items-baseline justify-between text-read font-semibold text-strong">
        Kavrum Günlüğü
        <span className="text-small font-normal text-muted">Kaydır</span>
      </ScrollFocus>
      <div className="grid gap-4">
        {JOURNAL.map(([scene, title, note]) => (
          <ScrollFocus key={scene} as="figure" className="overflow-hidden rounded-xl bg-overlay shadow-raised">
            <RoasteryArt scene={scene} className="block aspect-[2/1] w-full" />
            <figcaption className="flex items-baseline justify-between gap-3 px-4 py-3">
              <span className="text-base font-medium text-strong">{title}</span>
              <span className="text-small text-muted">{note}</span>
            </figcaption>
          </ScrollFocus>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole("region", { name: "Kavrum Günlüğü" });
    await expect(within(region).getAllByRole("figure")).toHaveLength(4);
  },
};
