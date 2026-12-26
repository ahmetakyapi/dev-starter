import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { GenerationFrame } from "@/components/ui/generation-frame";
import { testOnly } from "../_lib/testOnly";

// token-ok: örnek görselin illüstrasyon renkleri (veri)
const IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#dfe9ee"/><circle cx="280" cy="140" r="56" fill="#f5c27a"/><path d="M0 360 Q110 300 210 350 T400 330 V500 H0Z" fill="#4d7a8a"/><path d="M0 410 Q140 370 260 405 T400 395 V500 H0Z" fill="#2c4f5e"/></svg>`,
  );

const meta = {
  title: "Bileşenler/Yapay Zeka/Üretim Çerçevesi",
  id: "generation-frame",
  component: GenerationFrame,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Üretilen görselin yeri: üretim sürerken nokta ızgarasında ortadan dışa bir dalga geçer, “Görsel üretiliyor” parıldar ve kalan süre geri sayar (sıfırda “Az kaldı”, altına inmez). Görsel gelince ortadan dışa yumuşak kenarlı maskeyle açılır. Oran baştan verilir, sayfa zıplamaz. Hareket azaltmada dalga durur, görsel solarak gelir.",
      },
    },
  },
  args: { status: "generating", alt: "Kıyıda gün batımı, düz renkli çizim", eta: 8, ratio: "4/5", src: IMAGE },
  render: (args) => (
    <div className="mx-auto max-w-xs">
      <GenerationFrame {...args} />
    </div>
  ),
} satisfies Meta<typeof GenerationFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Generating: Story = {
  name: "Üretiliyor",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("figure")).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("Görsel üretiliyor, yaklaşık 8 saniye");
  },
};

export const Done: Story = {
  name: "Hazır",
  args: { status: "done" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Kıyıda gün batımı, düz renkli çizim" })).toBeInTheDocument();
    await expect(canvas.getByRole("figure")).toHaveAttribute("aria-busy", "false");
  },
};

export const Failed: Story = {
  name: "Hata",
  args: { status: "error", onRetry: fn() },
  render: function Render(args) {
    const [status, setStatus] = useState(args.status);
    return (
      <div className="mx-auto max-w-xs">
        <GenerationFrame
          {...args}
          status={status}
          onRetry={() => {
            args.onRetry?.();
            setStatus("generating");
            window.setTimeout(() => setStatus("done"), 900);
          }}
        />
      </div>
    );
  },
  // Test only: a visitor sees the state the story is named after.
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Görsel üretilemedi.");
    await userEvent.click(canvas.getByRole("button", { name: "Yeniden Dene" }));
    await expect(args.onRetry).toHaveBeenCalled();
    await expect(await canvas.findByRole("img", undefined, { timeout: 3000 })).toBeInTheDocument();
  }),
};

function Toggle() {
  const [done, setDone] = useState(false);
  return (
    <div className="grid max-w-xs gap-3">
      <GenerationFrame status={done ? "done" : "generating"} src={IMAGE} eta={3} ratio="1/1" alt="Kıyıda gün batımı, kare kesim" />
      <button type="button" onClick={() => setDone((d) => !d)} className="justify-self-start rounded-full bg-cta px-4 py-2 text-small font-medium text-on-brand shadow-cta">
        {done ? "Yeniden Üret" : "Bitir"}
      </button>
    </div>
  );
}

export const Reveal: Story = {
  name: "Açılış",
  render: () => <Toggle />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Bitir" }));
    await expect(canvas.getByRole("img", { name: "Kıyıda gün batımı, kare kesim" })).toBeInTheDocument();
  },
};

/** The finished picture with its prompt; asking again runs the wave and reveals it anew. */
function Regenerate() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid w-64 gap-3 rounded-xl bg-overlay p-3 shadow-raised">
      <GenerationFrame status={busy ? "generating" : "done"} src={IMAGE} eta={3} ratio="4/3" alt="Kıyıda gün batımı, yatay kesim" />
      <p className="text-small text-body">Kıyıda gün batımı, düz renkler</p>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          window.setTimeout(() => setBusy(false), 2400);
        }}
        className="min-h-11 cursor-pointer rounded-lg bg-cta text-small font-medium text-on-brand shadow-cta transition-[scale] active:scale-[0.97] disabled:opacity-60"
      >
        Yeniden Üret
      </button>
    </div>
  );
}

export const InUse: Story = { name: "İstemle Birlikte", parameters: { layout: "centered" }, render: () => <Regenerate /> };
