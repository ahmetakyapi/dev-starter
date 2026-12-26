import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archive, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Kbd, KbdCombo } from "@/components/ui/kbd";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const SHORTCUTS = [
  { keys: ["⌘", "K"], label: "Command K", action: "Komut Paletini Aç" },
  { keys: ["⌘", "B"], label: "Command B", action: "Kenar Çubuğunu Daralt" },
  { keys: ["⇧", "⌘", "E"], label: "Shift Command E", action: "Dışa Aktar" },
  { keys: ["G", "P"], label: "G sonra P", action: "Panoya git" },
  { keys: ["Esc"], label: "Escape", action: "Katmanı Kapat" },
] as const;

const meta = {
  title: "Bileşenler/Butonlar/Klavye Tuşu (Kbd)",
  id: "kbd",
  component: Kbd,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Klavye tuşu (`<kbd>`). İkonlu tuşlarda (⌘ ⇧ ⌥ ↵) `label` ver: ad görünmez metin olarak yazılır, ikon gizlenir. Kısayolun tamamı için `KbdCombo` tek bir okunan ad taşır. Dokunmatikte kısayol anlamsızdır; ipuçlarını `pointer-fine:` ile gizlemek çoğu zaman doğru karar.",
      },
    },
  },
  args: { children: "K" },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Symbolic: Story = {
  name: "İkonlu",
  args: { children: "⌘", label: "Command" },
};

export const KeyCombination: Story = {
  name: "Tuş Kombinasyonu",
  render: () => <KbdCombo keys={["⇧", "⌘", "P"]} label="Shift Command P" />,
};

export const InText: Story = {
  name: "Metin İçinde",
  render: () => (
    <Frame width="sm">
      <p className="text-base text-body">
        Her yerden aramak için <KbdCombo keys={["⌘", "K"]} label="Command K" /> tuşlarına basın; kapatmak için <Kbd>Esc</Kbd>.
      </p>
    </Frame>
  ),
};

export const ShortcutList: Story = {
  name: "Kısayol Listesi",
  render: () => (
    <Frame width="md">
      <dl className="divide-y divide-line-soft rounded-xl bg-overlay px-4 shadow-raised">
        {SHORTCUTS.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-3">
            <dt className="text-base text-body">{row.action}</dt>
            <dd>
              <KbdCombo keys={row.keys} label={row.label} />
            </dd>
          </div>
        ))}
      </dl>
    </Frame>
  ),
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={4}>
      <Cell label="Harf">
        <Kbd>K</Kbd>
      </Cell>
      <Cell label="Sözcük">
        <Kbd>Esc</Kbd>
      </Cell>
      <Cell label="İkon (Adlı)">
        <div className="flex gap-1.5">
          <Kbd label="Command">⌘</Kbd>
          <Kbd label="Shift">⇧</Kbd>
          <Kbd label="Option">⌥</Kbd>
          <Kbd label="Enter">↵</Kbd>
        </div>
      </Cell>
      <Cell label="Oklar">
        <div className="flex gap-1.5">
          <Kbd label="Yukarı ok">↑</Kbd>
          <Kbd label="Aşağı ok">↓</Kbd>
        </div>
      </Cell>
    </Gallery>
  ),
};

const MENU = [
  { key: "n", icon: Plus, action: "Yeni Talep", keys: ["N"], label: "N" },
  { key: "/", icon: Search, action: "Taleplerde Ara", keys: ["/"], label: "Eğik çizgi" },
  { key: "e", icon: Archive, action: "Arşivle", keys: ["E"], label: "E" },
] as const;

/** Pressing the shown key, with focus in the menu, runs the row. */
function ShortcutMenu() {
  const [ran, setRan] = useState<string>("n");
  return (
    <div
      className="w-64"
      onKeyDown={(event) => {
        const row = MENU.find((item) => item.key === event.key.toLowerCase());
        if (row && !event.metaKey && !event.ctrlKey) setRan(row.key);
      }}
    >
      <ul className="grid gap-0.5 rounded-xl bg-overlay p-1.5 shadow-floating">
        {MENU.map((row) => (
          <li key={row.key}>
            <button
              type="button"
              aria-pressed={ran === row.key}
              onClick={() => setRan(row.key)}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-base text-strong hover:bg-surface aria-pressed:bg-primary-wash aria-pressed:text-primary-ink"
            >
              <row.icon aria-hidden className="size-4" strokeWidth={1.75} />
              <span className="flex-1">{row.action}</span>
              <KbdCombo keys={row.keys} label={row.label} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const InUse: Story = { name: "Menü Satırında", render: () => <ShortcutMenu /> };
