import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import { ArcCarousel } from "@/components/ui/arc-carousel";
import { WALLPAPER_NAMES, WALLPAPER_SCENES, Wallpaper } from "@/components/ui/wallpaper";
import { expectLinksLand, Targets } from "../_lib/Targets";

const ITEMS = WALLPAPER_SCENES.map((scene, i) => ({
  id: scene,
  title: WALLPAPER_NAMES[scene],
  meta: `Duvar Kağıdı · ${i + 1}. Sahne`,
  href: `#${scene}`,
  media: <Wallpaper scene={scene} />,
}));

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Kavisli Galeri",
  id: "arc-carousel",
  component: ArcCarousel,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Kartlar büyük bir çemberin üst yayına dizilir: ortadaki dik ve tam parlak, kenara doğru eğilir, küçülür, söner. Dönüş dış katmanda (merkez çemberin altında), küçülme iç katmanda (kartın kendi ortası). Oklar, ←/→, Home/End, yan karta tıklama ve yatay sürükleme; tekerlek dinlenmez, kendiliğinden dönmez. Değişim \"3 / 8: Ad\" diye okunur. WebGL yok, dönüş yalnız CSS dönüşümü.",
      },
    },
  },
  args: { items: ITEMS, label: "Duvar Kağıtları", visible: 3 },
  render: (args) => (
    <div className="mx-auto w-[min(64rem,100vw-2rem)] py-6">
      <ArcCarousel {...args} />
      <Targets
        className="px-0 lg:grid-cols-4"
        items={WALLPAPER_SCENES.map((scene, i) => [scene, WALLPAPER_NAMES[scene], `${i + 1}. sahne. 5120 × 2880, açık ve koyu ekran için aynı dosya.`] as const)}
      />
    </div>
  ),
} satisfies Meta<typeof ArcCarousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Sekiz Sahne",
  play: async ({ canvasElement }) => {
    await expectLinksLand(canvasElement);
  },
};
export const Narrow: Story = { name: "İki Yan", args: { visible: 2, initialIndex: 0 } };

export const EdgeAndDrag: Story = {
  tags: ["!autodocs"],
  name: "Uçta Odak ve Bırakılmış Fare",
  args: { initialIndex: ITEMS.length - 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const live = canvasElement.querySelector("[aria-live]")!;
    const next = canvas.getByRole("button", { name: "Sonraki" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await expect(live).toHaveTextContent(`${ITEMS.length} / ${ITEMS.length}`);
    // Uçta buton kapalı ama odak onda kalır.
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(live).toHaveTextContent(`${ITEMS.length} / ${ITEMS.length}`);

    // Tuş galerinin dışında bırakıldı: basılı olmayan fare kartları sürüklemez.
    const stage = canvas.getByRole("group", { name: /ile gez/ });
    const mouse = { pointerType: "mouse", pointerId: 1, clientY: 100 };
    fireEvent.pointerDown(stage, { ...mouse, clientX: 300, buttons: 1 });
    fireEvent.pointerMove(stage, { ...mouse, clientX: 310, buttons: 1 });
    fireEvent.pointerMove(stage, { ...mouse, clientX: 420, buttons: 0 });
    fireEvent.pointerMove(stage, { ...mouse, clientX: 520, buttons: 0 });
    await new Promise((done) => requestAnimationFrame(done));
    await expect(live).toHaveTextContent(`${ITEMS.length} / ${ITEMS.length}`);
    // Basılıyken sürükleme çalışır.
    fireEvent.pointerDown(stage, { ...mouse, clientX: 300, buttons: 1 });
    fireEvent.pointerMove(stage, { ...mouse, clientX: 360, buttons: 1 });
    fireEvent.pointerUp(stage, { ...mouse, clientX: 360, buttons: 0 });
    await new Promise((done) => requestAnimationFrame(done));
    await expect(live).toHaveTextContent(`${ITEMS.length - 1} / ${ITEMS.length}`);
  },
};
