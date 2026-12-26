import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { HandCallout } from "@/components/ui/hand-callout";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { hydrateReduced } from "../_lib/hydrate";

const meta = {
  title: "Bileşenler/Başlık ve Metin/El Yazısı Not",
  id: "hand-callout",
  component: HandCallout,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Kenarda duran el yazısı not ve çizilerek gelen ok; arayüzün bir noktasını gösterir (canlı demoda ilk dokunulacak yer). `mark-annotate` metnin üstüne çizer, bu metnin dışında durur. Yazı tipi `--font-hand-face` (fonts.ts → `handFont`, Caveat). Varsayılan süs; `onClick` ile buton olur.",
      },
    },
  },
  args: { children: "buradan başla", direction: "down-right" },
  render: (args) => (
    <Frame width="lg">
      <div className="relative flex w-full flex-col items-end gap-1">
        <HandCallout {...args} />
        <span className="rounded-full bg-cta px-4 py-2 text-small font-medium text-on-brand shadow-cta">Şeridi Aç</span>
      </div>
    </Frame>
  ),
} satisfies Meta<typeof HandCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Directions: Story = {
  name: "Yönler",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={4}>
      {(["down-right", "down-left", "up-right", "up-left"] as const).map((d) => (
        <Cell key={d} label={d}>
          <HandCallout direction={d}>şuraya bak</HandCallout>
        </Cell>
      ))}
    </Gallery>
  ),
};

export const AsButton: Story = {
  name: "Buton Olarak",
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <Frame>
        <div className="grid justify-items-center gap-4">
          <HandCallout onClick={() => setOpen((value) => !value)}>{open ? "Demoyu Kapat" : "Demoyu Aç"}</HandCallout>
          {open ? (
            <div role="status" className="w-full max-w-sm">
            <ol className="grid gap-2 rounded-xl bg-overlay p-4 text-base text-body shadow-raised">
              <li>1. Müşteri listesini sürükleyip bırak.</li>
              <li>2. Hatırlatma gününü seç.</li>
              <li>3. İlk e-postayı önizle ve gönder.</li>
            </ol>
            </div>
          ) : null}
        </div>
      </Frame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Demoyu Aç" }));
    await expect(canvas.getByRole("status")).toBeInTheDocument();
  },
};

export const HydratedReducedMotion: Story = {
  tags: ["!autodocs"],
  name: "Sunucuda Çizilen, Hareket Azaltmada",
  play: async ({ canvasElement }) => {
    const { page, errors, cleanup } = await hydrateReduced(canvasElement, <HandCallout>buradan başla</HandCallout>);
    const [line, head] = [...page.querySelectorAll("path")];
    await expect(parseFloat(getComputedStyle(line!).strokeDashoffset)).toBe(0);
    await expect(getComputedStyle(head!).opacity).toBe("1");
    await expect(errors).toEqual([]);
    cleanup();
  },
};
