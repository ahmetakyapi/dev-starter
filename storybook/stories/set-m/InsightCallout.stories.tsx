import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { InsightCallout } from "@/components/ui/insight-callout";
import { useTask } from "../_lib/useTask";
import { testOnly } from "../_lib/testOnly";

function Demo() {
  const [planned, setPlanned] = useState(false);
  const { busy, run } = useTask();
  return (
    <div className="mx-auto grid max-w-xl gap-4 p-6">
      <InsightCallout
        title="Kazan Dairesi Arızası Yaklaşıyor"
        label="Öneri"
        actions={
          planned ? (
            <>
              <span role="status" className="self-center text-small font-medium text-strong">
                Servis 28 Ekim Çarşamba 09.00 için planlandı.
              </span>
              <Button variant="ghost" size="sm" onClick={() => setPlanned(false)}>
                Geri Al
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" aria-busy={busy ? true : undefined} aria-disabled={busy ? true : undefined} onClick={() => run("plan", () => setPlanned(true))}>
              {busy ? "Planlanıyor" : "Servis Planla"}
            </Button>
          )
        }
      >
        Kazanın 21 gün içinde arızalanması olası. Bakımı 30 Ekim&apos;den önce yaptırmak tahmini ₺6.400&apos;lik acil onarımı önler.
      </InsightCallout>
      <InsightCallout kind="warning" title="Fatura Tedarikçi Kaydıyla Uyuşmuyor" label="Dikkat">
        Faturadaki vergi numarasında iki hane yer değiştirmiş. Bu durumda fatura reddedilir; düzeltmeyi yalnız tedarikçi yapabilir.
      </InsightCallout>
      <InsightCallout kind="success" title="Düzeltme Kabul Edildi">
        Tedarikçi vergi numarasını düzeltti, tüm kontroller geçti. Ödeme planlandığı gibi sürüyor.
      </InsightCallout>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Öneri Kutusu",
  id: "insight-callout",
  component: InsightCallout,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Bir kaydın yanında duran kısa değerlendirme: tür etiketi, gerçek başlık, 2-3 cümle ve en çok iki eylem. `banner-alert` bölümün durumunu söyler, bu kutu kayda bağlı öneriyi. Üç tür (öneri, dikkat, sonuç); zemin tonu ince çerçeveyle gelir, tek kenar şeridi yok. Etiket metindir, renk tek işaret değil; model iddiası taşımaz, kaynağı çağıran yazar.",
      },
    },
  },
  args: { title: "Başlık", children: "Gövde" },
  render: () => <Demo />,
} satisfies Meta<typeof InsightCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Üç Tür",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3, name: "Kazan Dairesi Arızası Yaklaşıyor" })).toBeInTheDocument();
    await expect(canvas.getByRole("complementary", { name: "Kazan Dairesi Arızası Yaklaşıyor" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Servis Planla" }));
    await expect(await canvas.findByText("Servis 28 Ekim Çarşamba 09.00 için planlandı.", undefined, { timeout: 3000 })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(canvas.getByRole("button", { name: "Servis Planla" })).toBeVisible();
  }),
};
