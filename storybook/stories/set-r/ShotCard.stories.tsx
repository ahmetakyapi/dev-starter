import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { fn } from "storybook/test";
import { expect, userEvent, within } from "storybook/test";
import { ShotCard } from "@/components/ui/shot-card";
import { Frame } from "../_lib/Frame";
import { LikeButton } from "@/components/ui/like-button";
import { RoasteryArt } from "../_lib/roastery-art";
import { WORKS } from "./_flow";
import { testOnly } from "../_lib/testOnly";

const Booking = WORKS[0].scene;
const Tickets = WORKS[1].scene;

const meta = {
  title: "Bileşenler/Kart ve Vitrin/Portfolyo Kartı",
  id: "shot-card",
  component: ShotCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Portfolyo akışının kartı: büyük gri kuyunun ortasında sahne (görsel, sessiz döngü video ya da gerçek bileşenlerle çizilmiş ekran), altında başlık, tek cümle ve künye. Video yalnız görünümdeyken oynar, dışına çıkınca durur; hareket azaltmada posterde kalır ve Oynat butonu çıkar. Yüklenene kadar iskelet ışıltısı. `onOpen` ile sahne “Aç: …” adlı buton olur; eylemler (beğen) künyenin sağındaki yuvada.",
      },
    },
  },
  args: {
    title: WORKS[0].title,
    description: WORKS[0].description,
    meta: WORKS[0].meta,
    onOpen: fn(),
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <Frame width="lg">
        <ShotCard
          {...args}
          onOpen={
            args.onOpen &&
            (() => {
              args.onOpen?.();
              setOpen(true);
            })
          }
        >
          <Booking />
        </ShotCard>
        <Dialog open={open} onOpenChange={setOpen} title={args.title} description={args.description}>
          <Booking />
        </Dialog>
      </Frame>
    );
  },
} satisfies Meta<typeof ShotCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "Rezervasyon Bağlantıları" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Aç: Rezervasyon Bağlantıları" }));
    await expect(args.onOpen).toHaveBeenCalledTimes(1);
    await userEvent.click(await canvas.findByRole("button", { name: "Kapat" }));
  }),
};

export const WithActions: Story = {
  name: "Eylem Yuvası",
  args: { onOpen: undefined },
  render: (args) => (
    <Frame width="lg">
      <ShotCard
        {...args}
        title={WORKS[1].title}
        description={WORKS[1].description}
        meta={WORKS[1].meta}
        ratio={4 / 3}
        actions={<CopyButton value="https://ornek.example/isler/bilet-akisi">Paylaş</CopyButton>}
      >
        <Tickets />
      </ShotCard>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // onOpen yok: sahne buton değil, tek buton eylem yuvasındaki.
    await expect(canvas.queryByRole("button", { name: /^Aç:/ })).toBeNull();
    await expect(canvas.getByRole("button", { name: /Paylaş/ })).toBeInTheDocument();
  },
};

export const Loading: Story = {
  name: "Medya Yükleniyor",
  args: { onOpen: undefined },
  parameters: { docs: { description: { story: "Kaynağı gelmeyen video: iskelet ışıltısı sürer, künye okunur kalır. Gerçek projede `media={{ type: \"video\", src, poster, label }}`." } } },
  render: (args) => (
    <Frame width="lg">
      <ShotCard {...args} media={{ type: "video", src: "", label: "Rezervasyon akışının ekran kaydı" }} />
    </Frame>
  ),
};

/** One work with a picture: the scene opens large, the action sits beside the caption. */
export const Portrait: Story = {
  name: "Görselli Kart",
  render: function Render() {
    const [open, setOpen] = useState(false);
    const art = <RoasteryArt scene="roaster" className="absolute inset-0 size-full" />;
    return (
      <div className="w-[min(100vw-2rem,25rem)]">
        <ShotCard title="Kavrum Günü" description="Salı sabahı, 12 kiloluk tambur." meta={["2026", "Fotoğraf"]} inset={0} onOpen={() => setOpen(true)} actions={<LikeButton count={24} label="Beğen" />}>
          {art}
        </ShotCard>
        <Dialog open={open} onOpenChange={setOpen} title="Kavrum Günü" description="Salı sabahı, 12 kiloluk tambur.">
          <RoasteryArt scene="roaster" className="aspect-[16/10] w-full rounded-xl" />
        </Dialog>
      </div>
    );
  },
};
