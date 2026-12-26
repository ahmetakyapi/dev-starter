import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { TreemapChart, type TreemapItem } from "@/components/ui/treemap-chart";
import { testOnly } from "../_lib/testOnly";

const DEPOLAMA: TreemapItem[] = [
  { label: "Görseller", value: 38.4 },
  { label: "Videolar", value: 31.2 },
  { label: "Belgeler", value: 17.6 },
  { label: "Yedekler", value: 12.9 },
  { label: "E-posta Ekleri", value: 8.3 },
  { label: "Ses Kayıtları", value: 4.1 },
  { label: "Günlükler", value: 1.2 },
  { label: "Önbellek", value: 0.9 },
  { label: "Geçici Dosyalar", value: 0.4 },
];

const GECEN_AY: TreemapItem[] = [
  { label: "Görseller", value: 29.1 },
  { label: "Videolar", value: 36.8 },
  { label: "Belgeler", value: 15.2 },
  { label: "Yedekler", value: 21.4 },
  { label: "E-posta Ekleri", value: 7.7 },
  { label: "Ses Kayıtları", value: 2.6 },
  { label: "Günlükler", value: 1.0 },
  { label: "Önbellek", value: 0.7 },
  { label: "Geçici Dosyalar", value: 0.3 },
];

const meta = {
  title: "Grafikler/Karo Haritası (Treemap)",
  id: "treemap-chart",
  component: TreemapChart,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Orantılı karo haritası (squarified düzen): karoda ad, değer ve pay (sığdıkça), küçük dilimler “Diğer”de toplanır, odak ve farede ayrıntı balonu. Veri değişince karolar `transform` ile yumuşak yer değiştirir. Harita gerçek bir liste, her karo adlı bir buton.",
      },
    },
  },
  args: {
    title: "Depolama Dağılımı",
    items: DEPOLAMA,
    unit: "GB",
    valueFormat: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
    onSelect: fn(),
  },
  render: (args) => (
    <div className="mx-auto w-full max-w-3xl rounded-xl bg-surface p-4">
      <TreemapChart {...args} />
    </div>
  ),
} satisfies Meta<typeof TreemapChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Depolama Dağılımı" });
    // Dokuz kalemden üçü %2'nin altında: tek "Diğer" karosu.
    await expect(within(list).getAllByRole("listitem")).toHaveLength(7);
    const other = canvas.getByRole("button", { name: /^Diğer, 2,5 GB, pay %2,2\. İçindekiler: Günlükler 1,2 GB/ });
    await expect(other).toBeInTheDocument();

    const first = canvas.getByRole("button", { name: /^Görseller, 38,4 GB, pay %33/ });
    await userEvent.click(first);
    await expect(args.onSelect).toHaveBeenCalledWith(DEPOLAMA[0]);
    await expect(canvasElement.querySelector("[data-detail]")).toHaveTextContent("Görseller");
    await userEvent.keyboard("{Escape}");
    await expect(canvasElement.querySelector("[data-detail]")).toBeNull();
  }),
};

function Donemli() {
  const [donem, setDonem] = useState<"bu" | "gecen">("bu");
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-3 rounded-xl bg-surface p-4">
      <div role="group" aria-label="Dönem" className="flex gap-1.5">
        {(
          [
            ["bu", "Bu Ay"],
            ["gecen", "Geçen Ay"],
          ] as const
        ).map(([deger, ad]) => (
          <button
            key={deger}
            type="button"
            aria-pressed={donem === deger}
            onClick={() => setDonem(deger)}
            className={
              donem === deger
                ? "min-h-11 rounded-md bg-overlay px-3 text-small font-semibold text-strong shadow-raised"
                : "min-h-11 rounded-md px-3 text-small font-medium text-body hover:text-strong"
            }
          >
            {ad}
          </button>
        ))}
      </div>
      <TreemapChart
        title="Depolama Dağılımı"
        items={donem === "bu" ? DEPOLAMA : GECEN_AY}
        unit="GB"
        valueFormat={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
        // %1 altı (Önbellek, Geçici Dosyalar) Diğer'de: %0,3'lük karo telefonda 16 px kalıp dokunulamıyordu.
        minShare={0.01}
        height="h-80"
      />
    </div>
  );
}

export const DataChange: Story = {
  name: "Veri Değişimi",
  render: () => <Donemli />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // minShare={0.01}: yedi kalem ayrı, %1 altı iki kalem "Diğer"de.
    await expect(canvas.getAllByRole("listitem")).toHaveLength(8);
    await expect(canvas.getByRole("button", { name: /^Görseller, 38,4 GB/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Geçen Ay" }));
    await expect(canvas.getByRole("button", { name: /^Videolar, 36,8 GB, pay %32/ })).toBeInTheDocument();
    // Sıra değişti: en büyük karo artık Videolar.
    await expect(canvas.getAllByRole("listitem")[0]).toHaveTextContent("Videolar");
  },
};
