import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { FileDiff, parsePatch, type DiffLine } from "@/components/ui/file-diff";
import { testOnly } from "../_lib/testOnly";

const ortak = (bas: number, adet: number): DiffLine[] =>
  Array.from({ length: adet }, (_, i) => ({ type: "ctx" as const, text: `  // satır ${bas + i}: değişmeyen hesap adımı` }));

/* 3 eklenen, 2 silinen; arada 30 değişmeyen satır (katlanır). */
const SATIRLAR: DiffLine[] = [
  { type: "ctx", text: 'import { yuvarla } from "./sayi";', oldStart: 1, newStart: 1 },
  { type: "ctx", text: "" },
  { type: "del", text: "export function kdvEkle(tutar: number) {" },
  { type: "add", text: "export function kdvEkle(tutar: number, oran = 0.2) {" },
  ...ortak(4, 30),
  { type: "del", text: "  return yuvarla(tutar * 1.2);" },
  { type: "add", text: "  const kdv = yuvarla(tutar * oran);" },
  { type: "add", text: "  return { tutar, kdv, toplam: tutar + kdv };" },
  { type: "ctx", text: "}" },
];

const YAMA = `--- a/lib/kargo.ts
+++ b/lib/kargo.ts
@@ -12,6 +12,7 @@ export function kargoUcreti(sepet: Sepet) {
   const agirlik = toplamAgirlik(sepet);
   if (agirlik === 0) return 0;
-  if (sepet.toplam > 750) return 0;
+  const esik = sepet.uyelik === "kurumsal" ? 500 : 750;
+  if (sepet.toplam > esik) return 0;
   return tabanUcret + agirlik * kiloUcreti;
 }
`;

const meta = {
  title: "Bileşenler/Yapay Zeka/Dosya Farkı (Diff)",
  id: "file-diff",
  component: FileDiff,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Dosya değişikliği kartı: başlıkta yol ve `+3 −2` sayaçları, katlanabilir; satır numaralı birleşik görünüm, eklenen ve silinen satır zemini ile birlikte `+` / `−` işareti (yalnız renk değil). Değişmeyen uzun aralıklar “… 24 satır” diye katlanır ve açılır; satırlar akarken eklenebilir. Sözdizimi renklendirme yok (kapsam dışı). Tek değerin kıyası için `value-diff`.",
      },
    },
  },
  args: { path: "lib/fiyat/kdv.ts", lines: SATIRLAR },
  render: (args) => (
    <div className="mx-auto w-full max-w-2xl">
      <FileDiff {...args} />
    </div>
  ),
} satisfies Meta<typeof FileDiff>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole("button", { name: /kdv\.ts.*3 satır eklendi, 2 satır silindi/ });
    await expect(header).toHaveAttribute("aria-expanded", "true");
    await expect(canvasElement.querySelectorAll('tr[data-type="add"]')).toHaveLength(3);
    await expect(canvasElement.querySelectorAll('tr[data-type="del"]')).toHaveLength(2);
    // İşaret metinle de okunur.
    await expect(canvasElement.querySelector('tr[data-type="add"]')).toHaveTextContent("eklendi");

    // 30 değişmeyen satırın 24'ü katlı: iki uçta üçer satır kalır.
    await expect(canvasElement.querySelectorAll('tr[data-type="ctx"]')).toHaveLength(2 + 6 + 1);
    const fold = canvas.getByRole("button", { name: "24 değişmeyen satırı göster" });
    await userEvent.click(fold);
    await expect(canvasElement.querySelectorAll('tr[data-type="ctx"]')).toHaveLength(2 + 30 + 1);
    // Numaralar sürer: silinen son satır eski 34, eklenen yeni 34.
    await expect(canvas.getByRole("row", { name: /34\s+silindi\s+return yuvarla/ })).toBeInTheDocument();

    await userEvent.click(header);
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("table")).toBeNull();
  }),
};

export const FromPatch: Story = {
  name: "Yamadan ve Eylemli",
  args: {
    path: "lib/kargo.ts",
    lines: parsePatch(YAMA),
  },
  render: function Render(args) {
    const [reverted, setReverted] = useState(false);
    return reverted ? (
      <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface p-4">
        <p className="text-base text-body">{args.path} eski haline döndü.</p>
        <Button size="sm" variant="secondary" onClick={() => setReverted(false)}>
          Değişikliği Geri Getir
        </Button>
      </div>
    ) : (
      <FileDiff
        {...args}
        action={
          <button type="button" onClick={() => setReverted(true)} className="min-h-11 rounded-md px-2 text-small font-semibold text-body hover:text-strong">
            Geri Al
          </button>
        }
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /kargo\.ts.*2 satır eklendi, 1 satır silindi/ })).toBeInTheDocument();
    // Numaralar yama başlığından: ilk satır 12.
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent(/^1212/);
    await expect(canvas.getByRole("button", { name: "Geri Al" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("eski haline döndü");
  },
};

function Akan() {
  const [adet, setAdet] = useState(4);
  const bitti = adet >= SATIRLAR.length;
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-3">
      <FileDiff path="lib/fiyat/kdv.ts" lines={SATIRLAR.slice(0, adet)} streaming={!bitti} collapseOnDone />
      <button
        type="button"
        disabled={bitti}
        onClick={() => setAdet(SATIRLAR.length)}
        className="min-h-11 justify-self-start rounded-md border border-line bg-overlay px-3 text-small font-semibold text-strong shadow-raised disabled:opacity-40"
      >
        Akışı Bitir
      </button>
    </div>
  );
}

export const Streaming: Story = {
  name: "Akarken",
  render: () => <Akan />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Yazılıyor");
    await expect(canvas.getByRole("table")).toHaveAttribute("aria-busy", "true");
    const header = canvas.getByRole("button", { name: /1 satır eklendi, 1 satır silindi/ });
    await userEvent.click(canvas.getByRole("button", { name: "Akışı Bitir" }));
    // Bitince sayaç tamamlanır ve kart kendiliğinden kapanır.
    await expect(header).toHaveAccessibleName(expect.stringMatching(/3 satır eklendi, 2 satır silindi/));
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("status")).toBeNull();
  },
};

export const InUse: Story = {
  name: "İnceleme Sırasında",
  parameters: { layout: "centered" },
  render: () => (
    <div className="w-[min(100vw-2rem,30rem)]">
      <FileDiff path="lib/kargo.ts" lines={parsePatch(YAMA)} />
    </div>
  ),
};
