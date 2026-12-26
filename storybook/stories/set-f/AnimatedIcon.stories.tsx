import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ArrowRight, Bell, Heart, RefreshCw, Send, Trash2 } from "lucide-react";
import { AnimatedIcon, type IconMotion } from "@/components/ui/animated-icon";
import { Button } from "@/components/ui/Button";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const meta = {
  title: "Bileşenler/Butonlar/Animasyonlu İkon",
  id: "animated-icon",
  component: AnimatedIcon,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Butonun üzerine gelince (ve klavye odağında) ikon anlamına uygun küçük bir hareket yapar: zil sallanır, ok dürter, yenile döner. Butona `group` sınıfı ver. Hover yalnız ince işaretçide; hareket azaltmada hiç oynamaz. Saf CSS.",
      },
    },
  },
  args: { icon: Bell, motion: "ring" },
  render: function Render() {
    const [step, setStep] = useState(1);
    const [unread, setUnread] = useState(3);
    return (
      <Frame width="sm">
        <div className="grid justify-items-center gap-3">
          <div className="flex flex-wrap justify-center gap-3">
            <Button className="group" onClick={() => setStep((n) => (n % 3) + 1)}>
              Devam Et <AnimatedIcon icon={ArrowRight} motion="nudge" />
            </Button>
            <Button variant="secondary" className="group" onClick={() => setUnread(0)}>
              <AnimatedIcon icon={Bell} motion="ring" /> Bildirimler
            </Button>
          </div>
          <p role="status" className="text-small text-muted">
            Adım {step} / 3 · {unread > 0 ? `${unread} okunmamış bildirim` : "Bildirimlerin hepsi okundu"}
          </p>
        </div>
      </Frame>
    );
  },
} satisfies Meta<typeof AnimatedIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

const ROWS: { icon: typeof Bell; motion: IconMotion; label: string }[] = [
  { icon: ArrowRight, motion: "nudge", label: "Adrese Geç" },
  { icon: Bell, motion: "ring", label: "Bildirimler" },
  { icon: RefreshCw, motion: "spin", label: "Yenile" },
  { icon: Heart, motion: "pop", label: "Beğen" },
  { icon: Send, motion: "bounce", label: "Gönder" },
  { icon: Trash2, motion: "wiggle", label: "Sil" },
];

/** One live control first; the motions below are a specimen sheet. */
function Refresh() {
  const [state, setState] = useState<"old" | "busy" | "fresh">("old");
  return (
    <div className="grid justify-items-center gap-2">
      <Button
        className="group"
        disabled={state === "busy"}
        onClick={() => {
          setState("busy");
          window.setTimeout(() => setState("fresh"), 900);
        }}
      >
        <AnimatedIcon icon={RefreshCw} motion="spin" {...(state === "busy" ? { trigger: "always" as const, loop: true } : {})} /> Listeyi Yenile
      </Button>
      <p role="status" className="text-small text-muted">
        {state === "busy" ? "Yenileniyor…" : state === "fresh" ? "Güncel: az önce yenilendi." : "Son yenileme 12 dakika önce."}
      </p>
    </div>
  );
}

export const Motions: Story = {
  name: "Hareketler",
  parameters: { layout: "padded" },
  render: () => (
    <div className="grid w-full justify-items-center gap-6">
      <Refresh />
      <div data-specimen>
        <Gallery cols={3}>
          {ROWS.map((r) => (
            <Cell key={r.motion} label={`${r.motion}: üzerine gel`}>
              <Button variant="secondary" className="group">
                <AnimatedIcon icon={r.icon} motion={r.motion} /> {r.label}
              </Button>
            </Cell>
          ))}
          <Cell label="Sürekli: senkronize ediliyor">
            <span className="inline-flex items-center gap-2 text-small text-body">
              <AnimatedIcon icon={RefreshCw} motion="spin" trigger="always" loop size={16} /> Senkronize ediliyor
            </span>
          </Cell>
        </Gallery>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Listeyi Yenile" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Güncel"), { timeout: 3000 });
  },
};
