import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { ToolCall } from "@/components/ui/tool-call";
import { Button } from "@/components/ui/Button";
import { Frame } from "../_lib/Frame";

/** The call that waits for a person: approve runs it, reject stops it, both can be taken back. */
function PendingMail() {
  const [state, setState] = useState<"pending" | "running" | "success" | "rejected">("pending");
  const approve = () => {
    setState("running");
    window.setTimeout(() => setState("success"), 900);
  };
  return (
    <div className="grid gap-1">
      <ToolCall
        name="email.send"
        label="Tedarikçiye E-posta"
        status={state === "rejected" ? "error" : state}
        input={{ alıcı: "satis@kiyikahve.example", konu: "Kasım siparişi: 40 kg Kıyı Harmanı" }}
        output={state === "success" ? "E-posta gönderildi." : state === "rejected" ? "Reddedildi; e-posta gönderilmedi." : undefined}
        actions={
          state === "pending" ? (
            <>
              <Button size="sm" variant="secondary" onClick={() => setState("rejected")}>
                Reddet
              </Button>
              <Button size="sm" onClick={approve}>
                Onayla ve Gönder
              </Button>
            </>
          ) : undefined
        }
      />
      {state === "rejected" || state === "success" ? (
        <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => setState("pending")}>
          Onaya Geri Dön
        </Button>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Bileşenler/Yapay Zeka/Araç Çağrısı (Tool Call)",
  id: "tool-call",
  component: ToolCall,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Asistanın bir aracı çağırdığı anın kaydı: kapalıyken tek satır (ne yaptı, durum, süre), açınca girdi ve çıktı. Dört durum: onay bekliyor, çalışıyor (parıltılı etiket + ışık kenarı), tamamlandı, hata; durum metinle de yazılır. `<details>`: JavaScript'siz açılır, Ctrl+F içini bulur.",
      },
    },
  },
  args: {
    name: "calendar.search",
    label: "Takvim Araması",
    status: "success",
    durationMs: 840,
    input: { kişi: "Selin Başaran", gün: "2026-11-12", süre_dk: 30 },
    output: { boş_aralıklar: ["10:00-10:30", "13:30-14:00", "16:00-16:30"] },
    defaultOpen: true,
  },
  render: (args) => (
    <Frame width="md">
      <ToolCall {...args} />
    </Frame>
  ),
} satisfies Meta<typeof ToolCall>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const States: Story = {
  name: "Durumlar",
  render: () => (
    <Frame width="md">
      <div className="grid gap-3">
        <ToolCall name="orders.query" label="Siparişler Sorgulanıyor" status="running" input={{ durum: "kargoda", gün: 7 }} />
        <PendingMail />
        <ToolCall name="stock.update" label="Stok Güncellemesi" status="success" durationMs={312} output="Kıyı Harmanı 1 kg: 18 → 58" />
        <ToolCall name="invoice.create" label="Fatura Oluşturma" status="error" durationMs={2140} output="e-Arşiv servisi 503 döndü; 2 deneme yapıldı." />
      </div>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Onayla ve Gönder" }));
    await expect(await canvas.findByRole("button", { name: "Onaya Geri Dön" }, { timeout: 3000 })).toBeInTheDocument();
  },
};
