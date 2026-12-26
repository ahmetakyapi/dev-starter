import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, within } from "storybook/test";
import { CompareSlider } from "@/components/ui/compare-slider";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

function Draft({ tone, text }: { tone: "old" | "new"; text: string }) {
  return (
    <div className={tone === "old" ? "bg-surface-sunken p-5 pt-14" : "bg-overlay p-5 pt-14"}>
      <p className="text-small text-muted">Konu: Siparişiniz hakkında</p>
      <p className="mt-2 text-read text-strong">{text}</p>
    </div>
  );
}

const OLD = "Sayın müşterimiz, siparişiniz kargoya verilmiştir. Gecikme için özür dileriz.";
const NEW = "Merhaba Can, SP-2044 numaralı siparişiniz aktarma merkezinde iki gündür bekliyor. Yarın dağıtıma çıkacak; takip bağlantısını akşam ileteceğim.";

function Tiles({ cols }: { cols: number }) {
  return (
    <div className="grid gap-2 bg-surface p-5 pt-14" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols * 2 }, (_, i) => (
        <div key={i} className="h-16 rounded-md bg-overlay shadow-raised" />
      ))}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Önce-Sonra Karşılaştırma",
  id: "compare-slider",
  component: CompareSlider,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Önce / sonra: iki katman üst üste, aradaki çizgi sürüklenir. Görsel, metin taslağı, tasarım varyantı. Denetim kabı kaplayan yerel `<input type=\"range\">`: oklar, Home/End, dokunma ve ekran okuyucu ondan; değer metni iki tarafı da söyler. Kırpma `clip-path` ile, içerik yeniden düzenlenmez. Dikey kaydırma (`pan-y`) sayfada kalır.",
      },
    },
  },
  args: {
    before: <Draft tone="old" text={OLD} />,
    after: <Draft tone="new" text={NEW} />,
    beforeLabel: "Şablon",
    afterLabel: "Asistan",
    label: "Yanıt taslağı",
  },
  render: (args) => (
    <Frame width="lg">
      <CompareSlider {...args} />
    </Frame>
  ),
} satisfies Meta<typeof CompareSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Metin Taslağı",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider", { name: "Yanıt taslağı" });
    await expect(slider).toHaveAttribute("aria-valuetext", "Şablon %50, Asistan %50");
    // userEvent.keyboard yerel range girdisinin değerini sentetik tuşla
    // değiştirmez (tarayıcı varsayılan eylemi sentetik olayda çalışmaz);
    // değer değişimi `change` olayıyla tetiklenir.
    fireEvent.change(slider, { target: { value: "52" } });
    await expect(slider).toHaveValue("52");
    fireEvent.change(slider, { target: { value: "100" } });
    await expect(slider).toHaveAttribute("aria-valuetext", "Şablon %100, Asistan %0"); // slop-ok: kaydırıcının End tuşundaki uç değeri, veri değil
  }),
};

export const StartPosition: Story = {
  name: "Başlangıç Konumu",
  args: { defaultValue: 25 },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    fireEvent.change(slider, { target: { value: "70" } });
    await expect(slider).toHaveValue("70");
  },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={2}>
      <Cell label="Metin · Şablon ve Asistan">
        <CompareSlider label="Taslak" beforeLabel="Şablon" afterLabel="Asistan" before={<Draft tone="old" text={OLD} />} after={<Draft tone="new" text={NEW} />} className="w-full" />
      </Cell>
      <Cell label="Düzen · Üç ve Dört Sütun">
        <CompareSlider label="Pano düzeni" beforeLabel="Üç Sütun" afterLabel="Dört Sütun" defaultValue={60} before={<Tiles cols={3} />} after={<Tiles cols={4} />} className="w-full" />
      </Cell>
    </Gallery>
  ),
};

const mix = (token: string, share: number) => ({ fill: `color-mix(in oklab, var(${token}) ${share}%, var(--page-bg))` });

/** One drawn room photo; `raw` is the same shot before the edit: flat and washed out. */
function Room({ raw }: { raw?: boolean }) {
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label={raw ? "Ham çekim: soluk oda" : "Düzenlenmiş çekim: sıcak renkli oda"} className={raw ? "block w-full opacity-80 saturate-[0.15]" : "block w-full"}>
      <rect width="360" height="220" style={mix("--chart-1", 20)} />
      <rect y="166" width="360" height="54" style={mix("--chart-4", 38)} />
      <rect x="34" y="26" width="92" height="96" rx="6" style={mix("--chart-1", 55)} />
      <circle cx="100" cy="52" r="13" style={mix("--chart-4", 75)} />
      <path d="M34 100 Q66 76 92 96 T126 92 V122 H34Z" style={mix("--chart-2", 80)} />
      <path d="M80 26 V122 M34 74 H126" style={{ stroke: "var(--page-bg)", strokeWidth: 4 }} />
      <rect x="150" y="100" width="152" height="54" rx="16" style={mix("--chart-5", 72)} />
      <rect x="138" y="128" width="176" height="44" rx="14" style={mix("--chart-5", 92)} />
      <rect x="166" y="112" width="42" height="30" rx="9" style={mix("--chart-4", 80)} />
      <path d="M152 172 v12 M300 172 v12" style={{ stroke: "var(--text-strong)", strokeWidth: 5, strokeLinecap: "round" }} />
      <path d="M330 184 V120 M330 138 q-22-4-24-24 q22 0 24 24 M330 126 q2-28 22-32 q6 24-22 32" style={{ ...mix("--chart-2", 90), stroke: "var(--chart-2)", strokeWidth: 3 }} />
      <path d="M316 180 h28 l-4 22 h-20Z" style={mix("--chart-6", 80)} />
    </svg>
  );
}

export const InUse: Story = {
  name: "Fotoğraf Düzenlemesi",
  args: { before: <Room raw />, after: <Room />, beforeLabel: "Ham", afterLabel: "Düzenlenmiş", label: "Oda fotoğrafı" },
  render: (args) => (
    <CompareSlider {...args} className="w-[min(100vw-2rem,24rem)]" />
  ),
};
