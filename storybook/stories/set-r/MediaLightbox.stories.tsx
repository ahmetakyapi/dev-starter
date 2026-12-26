import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Maximize2 } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { MediaLightbox, useLightbox, type LightboxItem } from "@/components/ui/media-lightbox";
import { Frame } from "../_lib/Frame";
import { RoasteryArt, type RoasteryScene } from "../_lib/roastery-art";
import { testOnly } from "../_lib/testOnly";

const art = (scene: RoasteryScene) => <RoasteryArt scene={scene} className="aspect-[16/10] w-full max-w-2xl rounded-xl" />;

const ITEMS: LightboxItem[] = [
  { id: "a", title: "Yamaç Hasadı", description: "Huila, 1.700 m. Yalnız kızaran taneler elle toplanır.", node: art("harvest") },
  { id: "b", title: "Kurutma Yatakları", description: "Taneler on iki gün boyunca gölgede çevrilir.", node: art("drying") },
  { id: "c", title: "Kavrum Günü", description: "Salı sabahı, 12 kiloluk tambur. Soğutma tablası dört dakika döner.", node: art("roaster") },
];

/* The first frame leads the gallery; the others share the row under it. */
function Demo() {
  const box = useLightbox(ITEMS.length);
  return (
    <div className="w-[min(100vw-2rem,30rem)]">
      <ul className="grid grid-cols-2 gap-3">
        {ITEMS.map((item, i) => (
          <li key={item.id} className={i === 0 ? "col-span-2 min-w-0" : "min-w-0"}>
            <button
              type="button"
              onClick={() => box.show(i)}
              className="group relative block w-full overflow-hidden rounded-xl bg-surface-sunken text-left outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.99] motion-safe:transition-transform"
            >
              <span aria-hidden className="block motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105 group-focus-visible:scale-105">
                <RoasteryArt scene={(["harvest", "drying", "roaster"] as const)[i]} className={i === 0 ? "block aspect-[21/9] w-full" : "block aspect-[2/1] w-full"} />
              </span>
              <span className="absolute bottom-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full bg-overlay px-3 py-1.5 text-small font-medium text-strong shadow-raised">
                <span className="truncate">{item.title}</span>
                <Maximize2 aria-hidden className="size-3.5 shrink-0 text-muted" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <MediaLightbox items={ITEMS} {...box.props} />
    </div>
  );
}

const meta = {
  title: "Bileşenler/Menü ve Pencereler/Görsel Büyütücü (Lightbox)",
  id: "media-lightbox",
  component: MediaLightbox,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      story: { inline: false, iframeHeight: 640 },
      description: {
        component:
          "Galerideki kareyi sayfanın üstünde büyük gösterir: yerel `<dialog>`, zemin solar, kart 0,97 ölçek ve 8 px aşağıdan yükselir. ← / → ve Önceki/Sonraki ile gezilir, konum (\"2 / 3\") canlı bölgede, Escape kapatır ve odak açan karta döner. Görsel, sessiz video ya da canlı sahne.",
      },
    },
  },
  args: { items: ITEMS, index: 0, open: false, onIndexChange: () => {}, onOpenChange: () => {} },
  render: () => <Demo />,
} satisfies Meta<typeof MediaLightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole("button", { name: /Kurutma Yatakları/ });
    await userEvent.click(opener);
    const dialog = await canvas.findByRole("dialog", { name: "Kurutma Yatakları" });
    await expect(within(dialog).getByText("2 / 3")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(canvas.getByRole("dialog", { name: "Kavrum Günü" })).toBeInTheDocument());
    await userEvent.click(within(dialog).getByRole("button", { name: "Sonraki" }));
    await waitFor(() => expect(canvas.getByRole("dialog", { name: "Yamaç Hasadı" })).toBeInTheDocument());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  }),
};

const CLIP: LightboxItem[] = [
  { id: "v", title: "Kurulum Videosu", kind: "video", src: "data:video/mp4;base64,", alt: "Kurulum adımlarının ekran kaydı" },
  ITEMS[1],
];

function EdgeDemo() {
  const box = useLightbox(CLIP.length);
  return (
    <Frame width="sm">
      <button type="button" onClick={() => box.show(0)} className="min-h-11 rounded-md border border-line px-4 text-base text-strong">
        Videoyu Büyüt
      </button>
      <MediaLightbox items={CLIP} loop={false} {...box.props} />
    </Frame>
  );
}

/** Kapalıyken video DOM'da yok (inmez, sesi sürmez); uçta basılan buton odağı tutar; kendinden önceki sayfa kilidini sökmez. */
export const VideoAndEdges: Story = {
  name: "Video ve Uçlar",
  tags: ["!autodocs"],
  render: () => <EdgeDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const root = document.documentElement;
    await expect(canvasElement.querySelector("video")).toBeNull();

    root.style.overflow = "hidden";
    await userEvent.click(canvas.getByRole("button", { name: "Videoyu Büyüt" }));
    const dialog = await canvas.findByRole("dialog", { name: "Kurulum Videosu" });
    await expect(dialog.querySelector("video")).not.toBeNull();
    const next = within(dialog).getByRole("button", { name: "Sonraki" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(within(dialog).getByText("2 / 2")).toBeInTheDocument());
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(within(dialog).getByText("2 / 2")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}{Escape}");
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(canvasElement.querySelector("video")).toBeNull();
    await expect(root.style.overflow).toBe("hidden");
    root.style.removeProperty("overflow");
  },
};
