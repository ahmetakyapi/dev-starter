import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { CandlestickChart, type Candle } from "@/components/ui/candlestick-chart";
import { ChartCard } from "@/components/ui/chart-card";
import { testOnly } from "../_lib/testOnly";

/* Uydurma ama tutarlı veri: tohumlu sayı üreteci, hafta sonları atlanır. */
function uret(adet: number, baslangic: number, tohum: number): Candle[] {
  let s = tohum;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const out: Candle[] = [];
  let fiyat = baslangic;
  let t = Date.UTC(2026, 9, 5);
  while (out.length < adet) {
    const gun = new Date(t).getUTCDay();
    if (gun !== 0 && gun !== 6) {
      const open = fiyat;
      const close = Math.round((open + (rnd() - 0.46) * 9) * 100) / 100;
      const high = Math.round((Math.max(open, close) + rnd() * 4) * 100) / 100;
      const low = Math.round((Math.min(open, close) - rnd() * 4) * 100) / 100;
      out.push({ date: new Date(t).toISOString().slice(0, 10), open, high, low, close, volume: Math.round(1800 + rnd() * 5200) });
      fiyat = close;
    }
    t += 86_400_000;
  }
  return out;
}

const GUNLUK = uret(44, 412.5, 11);
const SAATLIK: Candle[] = uret(9, 428.2, 5).map((c, i) => ({ ...c, date: `${String(9 + i).padStart(2, "0")}:00`, volume: undefined }));
const son = GUNLUK.at(-1)!;
const degisim = ((son.close - GUNLUK[0].open) / GUNLUK[0].open) * 100;

const meta = {
  title: "Grafikler/Mum Grafiği (Candlestick)",
  id: "candlestick-chart",
  component: CandlestickChart,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "AYDK mum grafiği: yükselen mum içi boş, düşen mum dolu (yalnız renge dayanmaz); altında hacim şeridi, son kapanışta kesik çizgi ve eksende etiketi, artı imleç ve üstte tarih / A-Y-D-K okuma satırı. Odaklanıp ok tuşlarıyla mum mum gezilir; özet ve bütün veri `sr-only` tabloda. Örnek veri uydurmadır.",
      },
    },
  },
  args: { title: "Karo Endeksi Günlük", data: GUNLUK, unit: "puan", volumeUnit: "sözleşme" },
  render: (args) => (
    <div className="mx-auto w-full max-w-3xl">
      <ChartCard
        id="mum-baslik"
        label="Karo Endeksi"
        value={son.close.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
        change={degisim}
        changeLabel="dönem başına göre"
        source="Örnek veri · günlük kapanış"
      >
        <CandlestickChart {...args} />
      </ChartCard>
    </div>
  ),
} satisfies Meta<typeof CandlestickChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Karo Endeksi Günlük" });
    await expect(within(table).getAllByRole("row")).toHaveLength(GUNLUK.length + 1);

    const group = canvas.getByRole("group", { name: /ok tuşlarıyla mumlar arasında gezin/ });
    group.focus();
    await userEvent.keyboard("{Home}");
    const live = canvasElement.querySelector("[aria-live]")!;
    await expect(live).toHaveTextContent(/5 Ekim 2026: açılış 412,50 puan/);
    await userEvent.keyboard("{ArrowRight}");
    await expect(live).toHaveTextContent(/6 Ekim 2026: açılış/);
    await expect(canvasElement.querySelector("[data-readout]")).toHaveTextContent("6 Ekim 2026");
    await userEvent.keyboard("{Escape}");
    await expect(canvasElement.querySelector("[data-readout]")).toHaveTextContent(/Aralık 2026/);
  }),
};

export const Intraday: Story = {
  name: "Gün İçi ve Hacimsiz",
  args: { title: "Karo Endeksi Saatlik", data: SAATLIK, height: "h-44" },
  render: (args) => (
    <div className="mx-auto w-full max-w-md rounded-xl bg-surface p-5">
      <CandlestickChart {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: /Saatlik/ });
    group.focus();
    await userEvent.keyboard("{End}");
    await expect(canvasElement.querySelector("[aria-live]")).toHaveTextContent(/^17:00: açılış/);
    await expect(canvasElement.querySelector("[aria-live]")).not.toHaveTextContent(/hacim/);
  },
};
