import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { TiltCard } from "@/components/ui/tilt-card";
import { testOnly } from "../_lib/testOnly";

const effectOn = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const onPick = fn();

function PlanCard() {
  const [picked, setPicked] = useState(false);
  return (
    <>
      <p className="text-small font-semibold text-primary-ink">Ekip Planı</p>
      <h3 className="mt-2 text-2xl font-bold tracking-tight text-strong">₺490 / Ay</h3>
      <p className="mt-2 text-base text-body">On kullanıcıya kadar ortak pano, sınırsız rapor ve haftalık özet e-postası.</p>
      <button
        type="button"
        aria-pressed={picked}
        onClick={() => {
          setPicked((value) => !value);
          onPick();
        }}
        className="mt-5 inline-flex min-h-11 items-center rounded-md bg-cta px-4 text-base font-semibold text-on-brand shadow-cta"
      >
        {picked ? "Seçimi Kaldır" : "Planı Seç"}
      </button>
      <p role="status" className="mt-2 min-h-5 text-small text-muted">
        {picked ? "Ekip Planı seçildi. İlk ödeme 1 Ocak'ta." : ""}
      </p>
    </>
  );
}

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Eğilen Kart (Tilt)",
  id: "tilt-card",
  component: TiltCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "İmleci izleyen 3B eğim (varsayılan 6°, en çok 8°) ve imlecin altında gezen yumuşak parlama katmanı; imleç ayrılınca kart yayla düzleşir. Parlama `pointer-events-none` ve `aria-hidden`; içerik tıklanabilir kalır. Yalnız fare benzeri işaretçide ve hareket azaltma kapalıyken çalışır; aksi halde düz `div`. Uzun metinli ya da form içeren kartta kullanılmaz. Canlı Karo turu.",
      },
    },
  },
  args: { children: null, className: "w-[min(100vw-2rem,20rem)] rounded-xl bg-overlay p-6 shadow-raised" },
  render: (args) => (
    <div className="p-8">
      <TiltCard {...args}>
        <PlanCard />
      </TiltCard>
    </div>
  ),
} satisfies Meta<typeof TiltCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    onPick.mockClear();
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Planı Seç" });
    await expect(canvas.getByRole("heading", { name: "₺490 / Ay" })).toBeInTheDocument();

    const tilted = canvasElement.querySelector("[data-tilt]");
    const glare = canvasElement.querySelector("[data-tilt-glare]");
    if (effectOn()) {
      await expect(tilted).not.toBeNull();
      await expect(glare).toHaveAttribute("aria-hidden", "true");
    } else {
      // Hareket azaltmada ya da dokunmatikte: düz kart, parlama katmanı yok.
      await expect(tilted).toBeNull();
      await expect(glare).toBeNull();
    }

    // Parlama katmanı tıklamayı yutmaz: kart içi eylem çalışır.
    await userEvent.hover(button);
    await userEvent.click(button);
    await expect(onPick).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("seçildi");
  }),
};

export const NoGlare: Story = {
  tags: ["!autodocs"],
  name: "Parlamasız ve Düşük Açı",
  args: { glare: false, maxTilt: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector("[data-tilt-glare]")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Planı Seç" })).toBeEnabled();
  },
};

export const Disabled: Story = {
  tags: ["!autodocs"],
  name: "Efekt Kapalı",
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-tilt]")).toBeNull();
    await expect(within(canvasElement).getByText("Ekip Planı")).toBeInTheDocument();
  },
};
