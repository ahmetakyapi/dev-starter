import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Info } from "lucide-react";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/close-button";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

/** Closing really removes the thing; one button brings it back. */
function Closable({ restore, children }: { restore: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(true);
  return open ? (
    children(() => setOpen(false))
  ) : (
    <div className="flex justify-center">
      <Button variant="secondary" size="sm" autoFocus onClick={() => setOpen(true)}>
        {restore}
      </Button>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Butonlar/Kapat Butonu",
  id: "close-button",
  component: CloseButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Diyalog, uyarı satırı, duyuru ve çipteki “×”. Dokunma alanı görselden büyük (44 piksel, görünen daire 28/32); fazlası negatif kenar boşluğuyla taşar. Ad tipte zorunlu ve neyi kapattığını söyler (“Duyuruyu Kapat”); odak halkası dairenin çevresinde.",
      },
    },
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
    tone: { control: "inline-radio", options: ["default", "onWash"] },
  },
  args: { "aria-label": "Duyuruyu Kapat", size: "md", bleed: true, tone: "default", disabled: false, onClick: fn() },
} satisfies Meta<typeof CloseButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => (
    <Frame width="lg">
      <Closable restore="Duyuruyu Geri Getir">
        {(close) => (
          <div className="flex items-center gap-3 rounded-lg bg-overlay px-4 py-3 shadow-raised">
            <p className="min-w-0 flex-1 text-base text-body">Toplu dışa aktarma artık bütün planlarda.</p>
            <CloseButton
              {...args}
              onClick={(event) => {
                args.onClick?.(event);
                close();
              }}
            />
          </div>
        )}
      </Closable>
    </Frame>
  ),
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Duyuruyu Kapat" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Duyuruyu Geri Getir" }));
    await expect(canvas.getByRole("button", { name: "Duyuruyu Kapat" })).toBeVisible();
  }),
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true },
};

export const InAlert: Story = {
  name: "Uyarı Satırında",
  render: (args) => (
    <Frame width="lg">
      <Closable restore="Uyarıyı Geri Getir">
        {(close) => (
          <div role="note" className="flex items-start gap-3 rounded-lg bg-primary-wash px-4 py-3 text-primary-ink">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p className="min-w-0 flex-1 text-base">Kasım faturanız hazır. Ödeme son günü 15 Kasım.</p>
            <CloseButton {...args} tone="onWash" aria-label="Uyarıyı Kapat" onClick={close} />
          </div>
        )}
      </Closable>
    </Frame>
  ),
};

export const CardCorner: Story = {
  name: "Kart Köşesinde",
  render: (args) => (
    <Frame width="md">
      <Closable restore="Daveti Geri Getir">
        {(close) => (
          <section aria-labelledby="davet-baslik" className="rounded-xl bg-overlay p-5 shadow-raised">
            <header className="flex items-start gap-4">
              <h2 id="davet-baslik" className="min-w-0 flex-1 text-title font-semibold text-strong">
                Ekibinizi Davet Edin
              </h2>
              <CloseButton {...args} aria-label="Daveti Kapat" onClick={close} />
            </header>
            <p className="mt-2 text-base text-muted">Panoyu birlikte kullanmak için en fazla 5 kişiyi ücretsiz ekleyebilirsiniz.</p>
          </section>
        )}
      </Closable>
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={4}>
        <Cell label="md · 32 Piksel Daire">
          <CloseButton aria-label="Diyaloğu Kapat" />
        </Cell>
        <Cell label="sm · 28 Piksel Daire">
          <CloseButton aria-label="Filtreyi Kaldır" size="sm" />
        </Cell>
        <Cell label="onWash · Renkli Zeminde" className="bg-primary-wash">
          <CloseButton aria-label="Uyarıyı Kapat" tone="onWash" />
        </Cell>
        <Cell label="Devre Dışı">
          <CloseButton aria-label="Kapat" disabled />
        </Cell>
      </Gallery>
    </div>
  ),
};
