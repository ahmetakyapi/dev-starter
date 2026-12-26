import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Magnetic } from "@/components/ui/magnetic";
import { testOnly } from "../_lib/testOnly";

const CTA =
  "inline-flex min-h-11 items-center gap-2 rounded-md bg-cta px-5 text-base font-semibold text-on-brand shadow-cta transition-opacity duration-150 hover:opacity-95";

const effectOn = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const meta = {
  title: "Bileşenler/Hareket ve Efekt/Mıknatıs Efekti",
  id: "magnetic",
  component: Magnetic,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Sarmalayıcı: içindeki öğe imlece doğru birkaç piksel çekilir (`strength`, varsayılan 6), imleç ayrılınca yayla döner. Yalnız `transform` değişir, düzen kaymaz. Yalnız fare benzeri işaretçide ve hareket azaltma kapalıyken çalışır; dokunmatikte ve hareketi azaltanda düz `span` çizilir. Sayfanın tek asıl eylem butonunda kullanılır, birden çok öğeye konmaz. Canlı Karo turu.",
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Magnetic>;

export default meta;
type Story = StoryObj<typeof meta>;

const onStart = fn();

/** The pulled button does a real thing: it says which one you pressed and how often. */
function Pressed({ children }: { children: (press: (name: string) => void) => ReactNode }) {
  const [last, setLast] = useState("");
  const [count, setCount] = useState(0);
  return (
    <div className="grid justify-items-center gap-2">
      {children((name) => {
        setLast(name);
        setCount((n) => n + 1);
      })}
      <p role="status" className="min-h-5 text-center text-small text-muted">
        {last ? `${last}: ${count}. basış alındı.` : ""}
      </p>
    </div>
  );
}

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => (
    <div className="grid place-items-center p-10">
      <Pressed>
        {(press) => (
          <Magnetic {...args}>
            <button
              type="button"
              className={CTA}
              onClick={() => {
                onStart();
                press("Hemen Başla");
              }}
            >
              Hemen Başla
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </Magnetic>
        )}
      </Pressed>
    </div>
  ),
  play: testOnly(async ({ canvasElement }) => {
    onStart.mockClear();
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Hemen Başla" });
    const before = button.getBoundingClientRect();

    // Efekt yalnız ince işaretçi + hareket açıkken kurulur; değilse düz span.
    const wrapper = canvasElement.querySelector("[data-magnetic]");
    if (effectOn()) await expect(wrapper).not.toBeNull();
    else await expect(wrapper).toBeNull();

    // Sarmalayıcı tıklamayı ve odağı içteki butona bırakır; rol ya da sekme durağı eklemez.
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await expect(onStart).toHaveBeenCalledTimes(1);

    if (!effectOn()) {
      // Düz çizimde imleç gezse de öğe yerinden oynamaz.
      await userEvent.hover(button);
      const after = button.getBoundingClientRect();
      await expect(Math.round(after.left)).toBe(Math.round(before.left));
      await expect(Math.round(after.top)).toBe(Math.round(before.top));
    }
  }),
};

export const Strength: Story = {
  name: "Çekim Gücü ve Kapalı Durum",
  render: () => (
    <Pressed>
      {(press) => (
        <div className="flex flex-wrap items-center justify-center gap-10 p-10">
          <Magnetic strength={4}>
            <button type="button" className={CTA} onClick={() => press("Hafif Çekim")}>
              Hafif Çekim
            </button>
          </Magnetic>
          <Magnetic strength={12}>
            <button type="button" className={CTA} onClick={() => press("Güçlü Çekim")}>
              Güçlü Çekim
            </button>
          </Magnetic>
          <Magnetic disabled>
            <button type="button" className={CTA} onClick={() => press("Çekim Kapalı")}>
              Çekim Kapalı
            </button>
          </Magnetic>
        </div>
      )}
    </Pressed>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("button")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: "Güçlü Çekim" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Güçlü Çekim: 1. basış");
    // `disabled` her ortamda düz çizer.
    const off = canvas.getByRole("button", { name: "Çekim Kapalı" });
    await expect(off.parentElement).not.toHaveAttribute("data-magnetic");
    await expect(canvasElement.querySelectorAll("[data-magnetic]").length).toBe(effectOn() ? 2 : 0);
  },
};
