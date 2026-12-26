import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Sparkline } from "@/components/ui/sparkline";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const RISING = [42, 48, 45, 52, 58, 55, 61, 66, 63, 70, 74, 79];
const FALLING = [88, 84, 86, 79, 75, 77, 70, 66, 68, 61, 58, 54];
const FLAT = [50, 52, 49, 51, 50, 53, 51, 50, 52, 51, 50, 51];

const meta = {
  title: "Bileşenler/Veri ve Listeler/Mini Grafik (Sparkline)",
  id: "sparkline",
  component: Sparkline,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Eksensiz, ızgarasız bir eğilim işareti; okunacak sayı yanındaki `Stat`. `tone=\"auto\"` ilk ve son noktayı karşılaştırır, yalnızca \"yükselmek iyi\" olan serilerde kullan; faiz, gecikme gibi serilerde `primary` (varsayılan).",
      },
    },
  },
  args: { values: RISING, title: "Son 12 Hafta Ciro", width: 120, height: 32, tone: "primary", area: true },
  argTypes: { tone: { control: "inline-radio", options: ["primary", "auto", "muted"] } },
  decorators: [
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : (
      <Frame width="sm">
        <div className="grid place-items-center">
          <Story />
        </div>
      </Frame>
    ),
  ],
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const AutoRising: Story = { name: "Otomatik, Yükselen", args: { tone: "auto" } };

export const AutoFalling: Story = { name: "Otomatik, Düşen", args: { tone: "auto", values: FALLING, title: "Son 12 Hafta Hisse Fiyatı" } };

export const Muted: Story = { name: "Soluk", args: { tone: "muted", values: FLAT, title: "Son 12 Hafta Ziyaret" } };

export const Outline: Story = { name: "Dolgusuz", args: { area: false } };

export const Wide: Story = { name: "Geniş", args: { width: 280, height: 56 } };

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { bare: true },
  render: () => (
    <Gallery cols={3}>
      <Cell label="primary (Varsayılan)">
        <Sparkline title="Ciro" values={RISING} />
      </Cell>
      <Cell label="auto, Yükselen: success">
        <Sparkline title="Hisse Fiyatı, Yükselen" values={RISING} tone="auto" />
      </Cell>
      <Cell label="auto, Düşen: danger">
        <Sparkline title="Hisse Fiyatı, Düşen" values={FALLING} tone="auto" />
      </Cell>
      <Cell label="muted">
        <Sparkline title="Ziyaret" values={FLAT} tone="muted" />
      </Cell>
      <Cell label="Dolgusuz">
        <Sparkline title="Ciro, Dolgusuz" values={RISING} area={false} />
      </Cell>
      <Cell label="Geniş Kutu, Sabit Çizgi">
        <Sparkline title="Ciro, Geniş" values={FALLING} width={240} height={56} />
      </Cell>
    </Gallery>
  ),
};

const SHOPS = [
  ["Alsancak", "₺38.420", "+%9", RISING],
  ["Bornova", "₺24.150", "+%2", FLAT],
  ["Karşıyaka", "₺17.900", "−%11", FALLING],
] as const;

export const InTable: Story = {
  name: "Şube Tablosunda",
  parameters: { bare: true },
  render: () => (
    <div className="w-[min(100vw-2rem,26rem)] rounded-2xl bg-overlay p-5 shadow-raised">
      <p className="flex items-baseline justify-between text-read font-semibold text-strong">
        Haftalık Ciro <span className="text-small font-normal text-muted">Son 12 Hafta · Örnek</span>
      </p>
      <ul className="mt-2 grid divide-y divide-line-soft">
        {SHOPS.map(([shop, total, change, values]) => (
          <li key={shop} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 py-3">
            <span className="text-base text-body">{shop}</span>
            <Sparkline values={values} title={`${shop}, son 12 hafta`} tone="auto" width={120} height={44} />
            <span className="grid justify-items-end">
              <span className="text-read font-semibold text-strong tabular-nums">{total}</span>
              <span className="text-small text-muted tabular-nums">{change}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  ),
};
