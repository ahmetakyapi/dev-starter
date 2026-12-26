import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bookmark, CircleCheck } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ClickBurst, burst } from "@/components/ui/burst";
import { testOnly } from "../_lib/testOnly";

const BUTTON =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-cta px-4 text-small font-semibold text-on-brand shadow-cta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";
const QUIET =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line bg-overlay px-4 text-small font-semibold text-strong shadow-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

const onSaved = fn();

function Checkout() {
  const [paid, setPaid] = useState(false);
  return (
    <div className="grid w-72 justify-items-start gap-3 rounded-xl bg-surface p-5">
      <p className="text-base font-semibold text-strong">Yıllık Plan</p>
      <p className="text-small text-body">₺2.388 tek seferde tahsil edilir.</p>
      {paid ? (
        <p role="status" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-strong">
          <CircleCheck aria-hidden className="size-5 text-success" />
          Ödeme Alındı
        </p>
      ) : (
        <button
          type="button"
          className={BUTTON}
          onClick={(event) => {
            setPaid(true);
            burst({ origin: event.currentTarget, duration: 900 });
          }}
        >
          Ödemeyi Tamamla
        </button>
      )}
    </div>
  );
}

/** Test ortamı hareketi azaltır; gerçek çizimi sınamak için tercihi geçici olarak kapatır. */
function allowMotion() {
  const original = window.matchMedia;
  const never = {
    matches: false,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  };
  window.matchMedia = (query: string) =>
    query.includes("prefers-reduced-motion") ? ({ ...never, media: query } as MediaQueryList) : original.call(window, query);
  return () => {
    window.matchMedia = original;
  };
}

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Konfeti",
  id: "burst",
  component: ClickBurst,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "İki kullanım: `burst(options?)` herhangi bir işleyiciden çağrılır ve bir noktadan ya da öğeden konfeti atar; `<ClickBurst>` sarmaladığı öğeye tıklanan noktadan küçük yıldız ve nokta serper. Tek `canvas` yalnız parçalar düşerken DOM'da durur. Renkler token'lardan okunur (`--color-chart-*`, `--color-primary`). Hareket azaltmada hiç çizmez; tuval `aria-hidden` ve işaretçi olaylarını yutmaz. Yalnız gerçek başarı anında ve sayfa başına tek yerde.",
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof ClickBurst>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confetti: Story = {
  name: "Konfeti",
  render: () => <Checkout />,
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const doc = canvasElement.ownerDocument;
    const restore = allowMotion();
    try {
      await expect(doc.querySelector("canvas[data-burst]")).toBeNull();
      await userEvent.click(canvas.getByRole("button", { name: "Ödemeyi Tamamla" }));

      // Tek tuval, yalnız parçalar düşerken; ekran okuyucudan ve işaretçiden gizli.
      const layer = doc.querySelector<HTMLCanvasElement>("canvas[data-burst]");
      await expect(layer).not.toBeNull();
      await expect(layer).toHaveAttribute("aria-hidden", "true");
      await expect(getComputedStyle(layer as HTMLCanvasElement).pointerEvents).toBe("none");
      burst({ count: 10, duration: 300 });
      await expect(doc.querySelectorAll("canvas[data-burst]")).toHaveLength(1);

      // Token renkleriyle gerçekten çizdi: tuvalde saydam olmayan piksel var.
      await waitFor(() => {
        const ctx = (layer as HTMLCanvasElement).getContext("2d") as CanvasRenderingContext2D;
        const { data } = ctx.getImageData(0, 0, (layer as HTMLCanvasElement).width, (layer as HTMLCanvasElement).height);
        let painted = false;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] !== 0) {
            painted = true;
            break;
          }
        }
        expect(painted).toBe(true);
      });

      // Son parça sönünce tuval kaldırılır.
      await waitFor(() => expect(doc.querySelector("canvas[data-burst]")).toBeNull(), { timeout: 5000 });
      await expect(canvas.getByRole("status")).toHaveTextContent("Ödeme Alındı");
    } finally {
      restore();
    }
  }),
};

export const Click: Story = {
  name: "Tıklama Serpintisi",
  render: function Render() {
    const [saved, setSaved] = useState(false);
    return (
      <div className="grid justify-items-center gap-2">
        <ClickBurst>
          <button
            type="button"
            className={QUIET}
            onClick={() => {
              setSaved((value) => !value);
              onSaved();
            }}
          >
            <Bookmark aria-hidden fill={saved ? "currentColor" : "none"} className="size-4 text-primary-ink" />
            {saved ? "Listeden Çıkar" : "Listeye Kaydet"}
          </button>
        </ClickBurst>
        <p role="status" className="min-h-5 text-small text-muted">
          {saved ? "Kaydedildi: Okuma Listesi, 4 kayıt." : ""}
        </p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    onSaved.mockClear();
    const canvas = within(canvasElement);
    const doc = canvasElement.ownerDocument;
    const button = canvas.getByRole("button", { name: "Listeye Kaydet" });

    // Hareket azaltma açıksa (test ortamı böyle koşar): tıklama geçer, hiçbir şey çizilmez.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await userEvent.click(button);
    await expect(onSaved).toHaveBeenCalledTimes(1);
    if (reduced) await expect(doc.querySelector("canvas[data-burst]")).toBeNull();
    else await waitFor(() => expect(doc.querySelector("canvas[data-burst]")).toBeNull(), { timeout: 4000 });

    // Hareket serbestken: klavyeyle tetiklenen tıklama da serper, tıklama yutulmaz.
    const restore = allowMotion();
    try {
      button.focus();
      await userEvent.keyboard("{Enter}");
      await expect(onSaved).toHaveBeenCalledTimes(2);
      await expect(doc.querySelector("canvas[data-burst]")).not.toBeNull();
      await waitFor(() => expect(doc.querySelector("canvas[data-burst]")).toBeNull(), { timeout: 4000 });
    } finally {
      restore();
    }
  },
};

export const Disabled: Story = {
  name: "Kapalı",
  render: function Render() {
    const [saved, setSaved] = useState(false);
    return (
      <div className="grid justify-items-center gap-2">
        <ClickBurst disabled>
          <button
            type="button"
            className={QUIET}
            onClick={() => {
              setSaved((value) => !value);
              onSaved();
            }}
          >
            {saved ? "Listeden Çıkar" : "Listeye Kaydet"}
          </button>
        </ClickBurst>
        <p role="status" className="min-h-5 text-small text-muted">
          {saved ? "Kaydedildi; efekt kapalı, sonuç aynı." : ""}
        </p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    onSaved.mockClear();
    const restore = allowMotion();
    try {
      await userEvent.click(within(canvasElement).getByRole("button", { name: "Listeye Kaydet" }));
      await expect(onSaved).toHaveBeenCalledTimes(1);
      await expect(canvasElement.ownerDocument.querySelector("canvas[data-burst]")).toBeNull();
    } finally {
      restore();
    }
  },
};
