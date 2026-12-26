import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Dial } from "@/components/ui/dial";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Form/Döner Ayar (Dial)",
  id: "dial",
  component: Dial,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "270° kadranda sürekli değer: ses, sıcaklık, yoğunluk. Yukarı ya da sağa sürüklemek artırır (160 px tüm aralık, Shift on kat ince); tekerlek yalnız odaktayken. `role=\"slider\"`: oklar, PageUp/PageDown on adım, Home/End. Ortadaki değer `digit-roll` ile yuvarlanır.",
      },
    },
  },
  args: { label: "Sıcaklık", min: 16, max: 30, defaultValue: 22, unit: "°C" },
  render: (args) => (
    <Frame width="sm">
      <div className="grid justify-items-center">
        <Dial {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof Dial>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dial = canvas.getByRole("slider", { name: "Sıcaklık" });
    await userEvent.click(dial);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(dial).toHaveAttribute("aria-valuenow", "24");
    await userEvent.keyboard("{End}");
    await expect(dial).toHaveAttribute("aria-valuetext", "30 °C");
  }),
};

export const Panel: Story = {
  name: "Kontrol Paneli",
  render: () => (
    <Frame width="lg">
      <div className="grid grid-cols-1 justify-items-center gap-8 rounded-xl bg-overlay p-6 shadow-raised sm:grid-cols-3">
        <Dial label="Öğütme" min={1} max={40} defaultValue={18} size={120} />
        <Dial label="Su Sıcaklığı" min={85} max={96} defaultValue={93} unit="°C" size={120} />
        <Dial label="Demleme" min={0} max={6} step={0.5} defaultValue={3.5} unit="dk" format={{ minimumFractionDigits: 1 }} size={120} />
      </div>
    </Frame>
  ),
};

export const Disabled: Story = { name: "Devre Dışı", args: { disabled: true } };

const PRESETS = [
  ["Uyku", 18],
  ["Evde", 22],
  ["Duş", 25],
] as const;

function Thermostat() {
  const [degrees, setDegrees] = useState(22);
  return (
    <div className="grid w-64 justify-items-center gap-4 rounded-xl bg-overlay p-5 shadow-raised">
      <Dial label="Salon Sıcaklığı" min={16} max={30} value={degrees} onValueChange={setDegrees} unit="°C" size={160} />
      <div role="group" aria-label="Hazır ayarlar" className="grid w-full grid-cols-3 gap-2">
        {PRESETS.map(([name, value]) => (
          <button
            key={name}
            type="button"
            aria-pressed={degrees === value}
            onClick={() => setDegrees(value)}
            className="min-h-11 cursor-pointer rounded-lg bg-surface text-small font-medium text-strong transition-[scale] active:scale-[0.96] aria-pressed:bg-primary aria-pressed:text-on-primary"
          >
            {name} {value}°
          </button>
        ))}
      </div>
    </div>
  );
}

export const InUse: Story = { name: "Termostatta", render: () => <Thermostat /> };
