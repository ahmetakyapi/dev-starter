import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, ChevronLeft, ChevronRight, Italic, Underline } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { ButtonGroup } from "@/components/ui/button-group";
import { IconButton } from "@/components/ui/icon-button";
import { Cell, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const FORMATS = { Kalın: [Bold, "font-semibold"], İtalik: [Italic, "italic"], "Altı Çizili": [Underline, "underline"] } as const;

/** The toggles format the line under them. */
function FormatToggles() {
  const [on, setOn] = useState<Record<string, boolean>>({ Kalın: true, İtalik: false, "Altı Çizili": false });
  const names = Object.keys(FORMATS) as (keyof typeof FORMATS)[];
  return (
    <div className="grid justify-items-center gap-3">
      <ButtonGroup aria-label="Metin biçimi" variant="well">
        {names.map((name) => (
          <IconButton
            key={name}
            icon={FORMATS[name][0]}
            aria-label={name}
            aria-pressed={on[name]}
            onClick={() => setOn((prev) => ({ ...prev, [name]: !prev[name] }))}
            size="sm"
          />
        ))}
      </ButtonGroup>
      <p data-sample className={["text-center text-base text-body", ...names.filter((n) => on[n]).map((n) => FORMATS[n][1])].join(" ")}>
        Toplantı notları cuma günü paylaşılacak.
      </p>
    </div>
  );
}

const day = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const MEETINGS = [4, 6, 2, 5, 3];

/** Previous, today, next: the week above the group follows. */
function WeekNav(props: ComponentProps<typeof ButtonGroup>) {
  const [offset, setOffset] = useState(0);
  const start = new Date(2026, 10, 2 + offset * 7);
  const end = new Date(2026, 10, 8 + offset * 7);
  return (
    <div className="grid justify-items-center gap-4">
      <div aria-live="polite" className="text-center">
        <p className="text-title font-semibold text-strong">{day.formatRange(start, end)}</p>
        <p className="text-small text-muted">{MEETINGS[Math.abs(offset) % MEETINGS.length]} Toplantı</p>
      </div>
      <ButtonGroup {...props}>
        <Button variant="secondary" aria-label="Önceki hafta" onClick={() => setOffset((n) => n - 1)}>
          <ChevronLeft aria-hidden />
        </Button>
        <Button variant="secondary" aria-current={offset === 0 ? "date" : undefined} onClick={() => setOffset(0)}>
          Bugün
        </Button>
        <Button variant="secondary" aria-label="Sonraki hafta" onClick={() => setOffset((n) => n + 1)}>
          <ChevronRight aria-hidden />
        </Button>
      </ButtonGroup>
    </div>
  );
}

const ALIGNMENTS = [
  ["Sola", AlignLeft, "text-left"],
  ["Ortaya", AlignCenter, "text-center"],
  ["Sağa", AlignRight, "text-right"],
] as const;

function AlignDemo(props: ComponentProps<typeof ButtonGroup>) {
  const [align, setAlign] = useState<string>("Sola");
  return (
    <div className="grid w-64 justify-items-center gap-4">
      <ButtonGroup {...props}>
        {ALIGNMENTS.map(([name, Icon]) => (
          <Button key={name} variant="secondary" aria-pressed={align === name} onClick={() => setAlign(name)}>
            <Icon aria-hidden />
            {name}
          </Button>
        ))}
      </ButtonGroup>
      <p data-sample className={`w-full rounded-lg bg-overlay p-4 text-base text-body shadow-raised ${ALIGNMENTS.find(([n]) => n === align)![2]}`}>
        Teslimat cuma günü.
      </p>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Butonlar/Buton Grubu",
  id: "button-group",
  component: ButtonGroup,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Birbirine bağlı butonlar (“Önceki / Bugün / Sonraki”). Grubun bir adı olur (`aria-label`). `attached` kenarları kaynaştırır; `well` gri kuyuda aç-kapa butonları dizer, basılı (`aria-pressed`) olan beyaz karo olur. Tek seçim gerekiyorsa `SegmentedControl` kullan.",
      },
    },
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["attached", "well"] },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    children: { control: false },
  },
  args: {
    "aria-label": "Tarih gezintisi",
    variant: "attached",
    orientation: "horizontal",
    children: null,
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: (args) => <WeekNav {...args} />,
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki hafta" }));
    await expect(canvas.getByText(day.formatRange(new Date(2026, 10, 9), new Date(2026, 10, 15)))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bugün" }));
    await expect(canvas.getByText(day.formatRange(new Date(2026, 10, 2), new Date(2026, 10, 8)))).toBeVisible();
  }),
};

export const WellToggle: Story = {
  name: "Gri Zeminli (Aç-Kapa)",
  render: () => <FormatToggles />,
  play: async ({ canvasElement }) => {
    const italic = within(canvasElement).getByRole("button", { name: "İtalik" });
    await expect(italic).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(italic);
    await expect(italic).toHaveAttribute("aria-pressed", "true");
  },
};

export const Vertical: Story = {
  name: "Dikey",
  args: { orientation: "vertical", "aria-label": "Hizalama" },
  render: (args) => <AlignDemo {...args} />,
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={2}>
        <Cell label="attached · Metinli">
          <ButtonGroup aria-label="Görünüm">
            <Button variant="secondary">Liste</Button>
            <Button variant="secondary" aria-pressed="true">Pano</Button>
            <Button variant="secondary">Takvim</Button>
          </ButtonGroup>
        </Cell>
        <Cell label="attached · İkonlu">
          <ButtonGroup aria-label="Hizalama">
            <IconButton variant="secondary" icon={AlignLeft} aria-label="Sola Hizala" />
            <IconButton variant="secondary" icon={AlignCenter} aria-label="Ortala" />
            <IconButton variant="secondary" icon={AlignRight} aria-label="Sağa Hizala" />
          </ButtonGroup>
        </Cell>
        <Cell label="well · Aç-Kapa (Kalın Basılı)">
          <FormatToggles />
        </Cell>
        <Cell label="attached · Dikey">
          <ButtonGroup aria-label="Sayfa" orientation="vertical">
            <Button variant="secondary">Önceki Sayfa</Button>
            <Button variant="secondary">Sonraki Sayfa</Button>
          </ButtonGroup>
        </Cell>
      </Gallery>
    </div>
  ),
};
