import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, within, userEvent } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/empty-state";
import { SPOT_ART_NAMES, SpotArt } from "@/components/ui/spot-art";
import { testOnly } from "../_lib/testOnly";

const SET_LABELS: Record<(typeof SPOT_ART_NAMES)[number], string> = {
  inbox: "Gelen Kutusu",
  search: "Sonuç Yok",
  upload: "Dosya Bırak",
  success: "Tamamlandı",
  "step-plan": "Planla",
  "step-build": "Kur",
  "step-launch": "Yayına Al",
};

const STEPS = [
  { art: "step-plan", title: "Planla", text: "İlk görüşmede hedefi, kitleyi ve ilk sürümün sınırını birlikte yazıyoruz." },
  { art: "step-build", title: "Kur", text: "Haftalık teslimlerle ekranlar çalışan ürüne dönüşüyor; her hafta deneyebiliyorsun." },
  { art: "step-launch", title: "Yayına Al", text: "Mağaza ve web yayını, ölçüm ve ilk ayın düzeltmeleri bizde." },
] as const;

/** Maskeler `url(#…)` ile bağlanır; her başvurunun hedefi aynı belgede olmalı. */
async function expectMasksResolve(root: HTMLElement) {
  for (const el of root.querySelectorAll("[mask]")) {
    const id = el.getAttribute("mask")!.match(/url\(#(.+)\)/)![1];
    await expect(root.ownerDocument.getElementById(id)).not.toBeNull();
  }
}

const meta = {
  title: "Bileşenler/Kahraman ve Zemin/Kalem Çizimi",
  id: "spot-art",
  component: SpotArt,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Boş durum ve adım kartı için tek kalemden çıkmış küçük izometrik çizimler. Çizimler elle değil, `pen-illustration` skill'inin üreticisiyle bir plan JSON'undan (nesne, ayıran özellik, parçalar + kalınlık) üretilir; arkada kalan kenar maskeyle gizlenir. Tek renk `currentColor`, üç ton opaklık, iki temada aynı. `draw` görünüme girince kendini çizer (1,5 sn, yol uzunluğuna göre pay); hareketi azaltanda bitmiş çizim. Varsayılan süs, `title` ile adlı görüntü.",
      },
    },
  },
  args: { name: "search", draw: false },
  argTypes: { name: { control: "select", options: SPOT_ART_NAMES } },
  render: (args) => (
    <div className="mx-auto w-48">
      <SpotArt {...args} />
    </div>
  ),
} satisfies Meta<typeof SpotArt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Tek Çizim",
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector("svg")!;
    // Süs: ekran okuyucu görmez, anlam çevredeki başlıkta.
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveAttribute("data-state", "static");
    await expect(svg.querySelectorAll(":scope > path").length).toBeGreaterThan(3);
    await expectMasksResolve(canvasElement);
  },
};

export const InEmptyState: Story = {
  name: "Boş Durumda",
  render: function Render() {
    const [filtered, setFiltered] = useState(true);
    if (!filtered)
      return (
        <div className="grid w-full max-w-sm gap-2">
          <ul aria-label="Kayıtlar" className="divide-y divide-line-soft rounded-xl bg-surface px-4">
            {["Ankara şubesi", "İzmir şubesi", "İstanbul şubesi"].map((name) => (
              <li key={name} className="py-3 text-base text-body">
                {name}
              </li>
            ))}
          </ul>
          <Button variant="ghost" size="sm" onClick={() => setFiltered(true)}>
            Filtreyi Yeniden Uygula
          </Button>
        </div>
      );
    return (
      <EmptyState
        variant="scene"
        scene={<SpotArt name="search" className="mx-auto w-48 text-muted" />}
        title="Sonuç Bulunamadı"
        hint="“Kayseri şubesi” için eşleşen kayıt yok. Yazımı kontrol et ya da filtreleri temizle."
        action={
          <Button variant="secondary" size="sm" onClick={() => setFiltered(false)}>
            Filtreleri Temizle
          </Button>
        }
      />
    );
  },
  // Test only: a visitor sees the state the story is named after.
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Sonuç Bulunamadı")).toBeVisible();
    await expect(canvas.queryByRole("img")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Filtreleri Temizle" }));
    await expect(canvas.getByRole("list", { name: "Kayıtlar" })).toBeVisible();
  }),
};

export const Set: Story = {
  name: "Bütün Set",
  render: () => (
    <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
      {SPOT_ART_NAMES.map((name) => (
        <li key={name} className="flex flex-col items-center gap-3 rounded-xl bg-surface p-4">
          <SpotArt name={name} className="h-24 w-auto" />
          <span className="text-sm text-muted">{SET_LABELS[name]}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("svg[data-state]")).toHaveLength(SPOT_ART_NAMES.length);
    await expectMasksResolve(canvasElement);
  },
};

export const StepCards: Story = {
  name: "Adım Kartları",
  render: () => (
    <ol className="grid gap-8 pt-4 md:grid-cols-3">
      {STEPS.map((step, i) => (
        <li key={step.art} className="relative flex flex-col items-center rounded-3xl bg-surface px-6 pt-10 pb-8 text-center">
          <span className="absolute -top-4 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-overlay text-sm font-semibold text-strong shadow-raised">
            {i + 1}
          </span>
          <SpotArt name={step.art} draw delay={i * 120} className="mb-6 h-28 w-auto" />
          <h3 className="text-read font-semibold text-strong">{step.title}</h3>
          <p className="mt-2 max-w-64 text-base text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  ),
  play: async ({ canvasElement }) => {
    const svgs = [...canvasElement.querySelectorAll("svg")];
    await expect(svgs).toHaveLength(3);
    // Test koşusu hareketi azaltır: çizim beklemeden bitmiş görünür.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) for (const svg of svgs) await expect(svg).toHaveAttribute("data-state", "static");
  },
};

export const Titled: Story = {
  name: "Adlı Görüntü",
  args: { name: "success", title: "Kurulum Tamamlandı" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Kurulum Tamamlandı" })).toBeInTheDocument();
  },
};

export const Drawing: Story = {
  name: "Kendini Çizer",
  args: { name: "upload", draw: true },
  parameters: { docs: { description: { story: "Hareket açıkken görünüme girince çizilir; hikayeyi yeniden yükleyerek tekrar izle." } } },
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector("svg")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await expect(svg).toHaveAttribute("data-state", reduced ? "static" : expect.stringMatching(/waiting|drawing|static/));
  },
};
