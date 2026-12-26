import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ContextMeter, type ContextPart } from "@/components/ui/context-meter";
import { testOnly } from "../_lib/testOnly";

const PARCALAR: ContextPart[] = [
  { label: "Sistem", tokens: 4200 },
  { label: "Mesajlar", tokens: 61800 },
  { label: "Araç Sonuçları", tokens: 38400 },
  { label: "Dosyalar", tokens: 19600 },
];

const olcekle = (carpan: number): ContextPart[] => PARCALAR.map((p, i) => (i === 0 ? p : { ...p, tokens: Math.round(p.tokens * carpan) }));

const meta = {
  title: "Bileşenler/Yapay Zeka/Bağlam Doluluğu",
  id: "context-meter",
  component: ContextMeter,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Sohbetin bağlam penceresi doluluğu: halka ve yüzde hapı; basınca aynı yüzey açılıp dökümü gösterir (sistem, mesajlar, araç sonuçları, dosyalar, kalan). Eşik aşılınca renk + ikon + durum cümlesi; isteğe “Özetle” eylemi. Sayıları uygulama verir, bileşen token saymaz. Halka `role=\"meter\"`, hap `aria-expanded`. Canlı Karo turu.",
      },
    },
  },
  args: { parts: PARCALAR, max: 200000, onCompact: fn() },
  render: function Render(args) {
    const [parts, setParts] = useState(args.parts);
    return (
      <div className="mx-auto w-full max-w-md rounded-xl bg-surface p-5">
        <ContextMeter
          {...args}
          parts={parts}
          onCompact={
            args.onCompact &&
            (() => {
              args.onCompact?.();
              // Summarising shrinks the messages and tool results; system and files stay.
              setParts((all) => all.map((p) => (p.label === "Mesajlar" || p.label === "Araç Sonuçları" ? { ...p, tokens: Math.round(p.tokens * 0.2) } : p)));
            })
          }
        />
        {parts === args.parts ? null : (
          <p role="status" className="mt-3 text-small text-muted">
            Sohbet özetlendi, yer açıldı.
          </p>
        )}
      </div>
    );
  },
} satisfies Meta<typeof ContextMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "Bağlam Penceresi" });
    await expect(meter).toHaveAttribute("aria-valuenow", "124000");
    await expect(meter).toHaveAttribute("aria-valuetext", "124.000 / 200.000 token, %62");

    const toggle = canvas.getByRole("button", { name: /%62 Bağlam Penceresi, Dökümü Göster/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Araç Sonuçları")).toBeVisible();
    await expect(canvas.getByText("76.000")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Özetle" }));
    await expect(args.onCompact).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Escape}");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveFocus();
    await expect(canvas.getByText("Sohbet özetlendi, yer açıldı.")).toBeInTheDocument();
  }),
};

export const Thresholds: Story = {
  name: "Eşikler",
  render: () => (
    <div className="mx-auto flex w-full max-w-3xl flex-wrap items-start gap-4 rounded-xl bg-surface p-5">
      <ContextMeter parts={PARCALAR} max={200000} />
      <ContextMeter parts={olcekle(1.38)} max={200000} defaultOpen onCompact={() => undefined} />
      <ContextMeter parts={olcekle(1.62)} max={200000} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meters = canvas.getAllByRole("meter");
    await expect(meters).toHaveLength(3);
    await expect(meters[1]).toHaveAttribute("aria-valuetext", expect.stringMatching(/%84, Bağlam Dolmak Üzere$/));
    await expect(meters[2]).toHaveAttribute("aria-valuetext", expect.stringMatching(/%99, Bağlam Neredeyse Dolu$/));
    await expect(canvasElement.querySelectorAll('[data-level="warn"]')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('[data-level="danger"]')).toHaveLength(1);
    await expect(canvas.getByText("Bağlam Dolmak Üzere")).toBeVisible();
  },
};

export const Floating: Story = {
  name: "Yazma Alanında Yüzen",
  render: () => (
    <div className="mx-auto w-full max-w-xl rounded-xl bg-surface p-5 pt-80">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-overlay p-2 pl-4 shadow-raised ring-1 ring-line">
        <span className="text-base text-muted">Bir Mesaj Yaz</span>
        <ContextMeter parts={PARCALAR} max={200000} floating />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: /Dökümü Göster/ });
    await userEvent.click(toggle);
    await expect(canvas.getByText("Kalan")).toBeVisible();
    // Dışına basınca kapanır.
    await userEvent.click(canvas.getByText("Bir Mesaj Yaz"));
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  },
};
