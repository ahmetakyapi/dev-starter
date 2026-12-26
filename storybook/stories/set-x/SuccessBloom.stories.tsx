import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CopyButton } from "@/components/ui/copy-button";
import { bloom, useSuccessBloom } from "@/components/ui/success-bloom";
import { testOnly } from "../_lib/testOnly";

function mockClipboard() {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } });
  return () => {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  };
}

/** Test ortamı hareketi azaltır; gerçek çizimi sınamak için tercihi geçici olarak kapatır. */
function allowMotion() {
  const original = window.matchMedia;
  window.matchMedia = (query: string) =>
    query.includes("prefers-reduced-motion")
      ? ({ matches: false, media: query, onchange: null, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false } as MediaQueryList)
      : original.call(window, query);
  return () => {
    window.matchMedia = original;
  };
}

function ShareCard() {
  const card = useRef<HTMLDivElement>(null);
  const celebrate = useSuccessBloom(card);
  return (
    <div ref={card} className="grid w-[min(100%,24rem)] gap-4 rounded-xl bg-surface p-5">
      <div>
        <p className="text-base font-medium text-strong">Sayfan Yayında</p>
        <p className="text-small text-muted">Bağlantıyı gönder, insanlar hemen yer ayırsın.</p>
      </div>
      <div className="flex min-w-0 items-center gap-2 rounded-lg bg-overlay p-1.5 pl-3 ring-1 ring-line">
        <span className="min-w-0 flex-1 truncate text-base text-strong">ugrak.example/aysedemir</span>
        <CopyButton value="https://ugrak.example/aysedemir" tone="primary" copiedFill resetAfter={2000} onCopied={(button) => celebrate(button)}>
          Bağlantıyı Kopyala
        </CopyButton>
      </div>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Başarı Dalgası",
  id: "success-bloom",
  component: ShareCard,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Gerçek başarı anında (bağlantı ilk kez kopyalandı, rezervasyon geldi) butonun ortasından yumuşak yeşil halka ekranı aşar (650 ms), verilen kap kısa süre sıvı gibi bükülür (SVG `feTurbulence` + `feDisplacementMap`, ölçek 0 → 22 → 0, 380 ms), küçük yeşil noktalar dağılır, kenarda yeşil ton 1,2 sn'de söner. `bloom({ origin, ripple })` ya da `useSuccessBloom(ref)`. Renk `--success`. Hareket azaltmada hiçbir şey çizilmez; zayıf cihazda bükülme atlanır; aynı kaynaktan 0,9 sn içinde ikinci dalga yok. Kopyala butonu `tone=\"primary\" copiedFill` ile yeşile döner, 2 sn sonra eski haline.",
      },
    },
  },
  beforeEach: mockClipboard,
} satisfies Meta<typeof ShareCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Kopyala ve Dalga",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /Bağlantıyı Kopyala/ });
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Kopyalandı"));
    await expect(button.className).toContain("bg-success");
    // Hareket azaltma açık: dalga hiç çizilmez.
    await expect(document.querySelector("[data-bloom]")).toBeNull();
  }),
};

export const Motion: Story = {
  name: "Dalga Çizimi",
  tags: ["!autodocs"],
  beforeEach: allowMotion,
  play: async ({ canvasElement }) => {
    const target = canvasElement.querySelector<HTMLElement>("div")!;
    bloom({ origin: canvasElement.querySelector("button"), ripple: target, particles: false });
    const layer = document.querySelector("[data-bloom]");
    await expect(layer).not.toBeNull();
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    // İş bitince katman kalkar.
    await waitFor(() => expect(document.querySelector("[data-bloom]")).toBeNull(), { timeout: 2500 });
  },
};
