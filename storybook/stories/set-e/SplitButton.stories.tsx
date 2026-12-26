import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileSpreadsheet, FileText } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { SplitButton } from "@/components/ui/split-button";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

const RESULTS: Record<string, string> = {
  "CSV Olarak İndir": "siparisler.csv hazır.",
  "Excel (.xlsx)": "siparisler.xlsx hazır.",
  "PDF Özeti": "siparis-ozeti.pdf hazır.",
  Yayınla: "Sayfa yayınlandı.",
  "Taslak Olarak Kaydet": "Taslak kaydedildi.",
  Zamanla: "Yarın 09.00 için zamanlandı.",
};

/** Every choice does its job: a short wait, then what happened. @live SplitButton */
function Live({ onClick, items, children, ...props }: ComponentProps<typeof SplitButton>) {
  const [result, setResult] = useState("");
  const { busy, run } = useTask();
  const start = (label: string) => {
    setResult("");
    run(label, () => setResult(RESULTS[label] ?? `${label}: tamamlandı.`));
  };
  return (
    <div className="grid justify-items-center gap-3">
      <SplitButton
        {...props}
        onClick={() => {
          onClick();
          start(String(children));
        }}
        items={items.map((item) => ({
          ...item,
          onSelect: () => {
            item.onSelect();
            start(item.label);
          },
        }))}
      >
        {children}
      </SplitButton>
      <p role="status" className="min-h-5 text-small text-muted">
        {busy ? "Hazırlanıyor" : result}
      </p>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Butonlar/Bölünmüş Buton (Split)",
  id: "split-button",
  component: SplitButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "En sık seçilen eylem ve aynı işin kardeşleri tek hapta (“CSV Olarak İndir” + ▾ Excel, PDF). İki ayrı buton: sol yarı hemen yapar, ok menüyü açar (Base UI Menu: oklar, Escape, odak dönüşü). Farklı işler (Düzenle, Sil) tek butona sıkıştırılmaz, onlar Açılır Menü.",
      },
    },
  },
  args: {
    children: "CSV Olarak İndir",
    onClick: fn(),
    items: [
      { label: "Excel (.xlsx)", icon: <FileSpreadsheet />, onSelect: fn() },
      { label: "PDF Özeti", icon: <FileText />, onSelect: fn() },
    ],
  },
  render: (args) => (
    <Frame width="sm">
      <Live {...args} />
    </Frame>
  ),
} satisfies Meta<typeof SplitButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "CSV Olarak İndir" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Diğer Biçimler" }));
    await userEvent.click(await page.findByRole("menuitem", { name: /Excel/ }));
    await expect(args.items[0].onSelect).toHaveBeenCalledTimes(1);
    await expect(await canvas.findByText("siparisler.xlsx hazır.", undefined, { timeout: 3000 })).toBeVisible();
  }),
};

export const Secondary: Story = {
  name: "İkincil",
  args: { variant: "secondary", children: "Yayınla", menuLabel: "Yayın Seçenekleri", items: [{ label: "Taslak Olarak Kaydet", onSelect: fn() }, { label: "Zamanla", onSelect: fn() }] },
};

export const Disabled: Story = { name: "Devre Dışı", args: { disabled: true } };

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <div data-specimen>
      <Gallery cols={3}>
        <Cell label="Birincil">
          <SplitButton onClick={() => undefined} items={[{ label: "Excel (.xlsx)", onSelect: () => undefined }]}>
            CSV Olarak İndir
          </SplitButton>
        </Cell>
        <Cell label="İkincil">
          <SplitButton variant="secondary" onClick={() => undefined} items={[{ label: "Zamanla", onSelect: () => undefined }]}>
            Yayınla
          </SplitButton>
        </Cell>
        <Cell label="Devre Dışı">
          <SplitButton disabled onClick={() => undefined} items={[{ label: "Zamanla", onSelect: () => undefined }]}>
            Yayınla
          </SplitButton>
        </Cell>
      </Gallery>
    </div>
  ),
};
