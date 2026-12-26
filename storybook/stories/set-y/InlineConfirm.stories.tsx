import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Trash2 } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { InlineConfirm } from "@/components/ui/inline-confirm";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Butonlar/Yerinde Onay",
  id: "inline-confirm",
  component: InlineConfirm,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Buton aynı yerde soruya döner: diyaloğa değmeyen ama ikinci bakışı hak eden eylem. Soru açılınca odak Vazgeç'te; ilk 250 ms'lik tık yok sayılır (çift tık onay değil). Escape ve dışarı basmak vazgeçer, odak butona döner. Söz veren iş beklenir, düşerse yerinde “Yeniden Dene” der.",
      },
    },
  },
  args: { children: "Projeyi Sil", icon: Trash2, question: "Kış Kataloğu Silinsin mi?", confirmLabel: "Sil", doneLabel: "Silindi", onConfirm: fn() },
  render: (args) => (
    <Frame>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-xl bg-overlay p-1.5 pl-4 shadow-raised ring-1 ring-line-soft">
        <span className="text-base font-medium text-strong">Kış Kataloğu</span>
        <InlineConfirm {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof InlineConfirm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // Çift tık: soru açılır, onaylanmaz.
    await userEvent.dblClick(canvas.getByRole("button", { name: "Projeyi Sil" }));
    await expect(canvas.getByRole("group", { name: "Kış Kataloğu Silinsin mi?" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Vazgeç" })).toHaveFocus();
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Projeyi Sil" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await new Promise((r) => setTimeout(r, 300));
    await userEvent.click(canvas.getByRole("button", { name: "Sil" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Silindi"));
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
  }),
};

export const Fails: Story = {
  name: "Başarısız Olunca",
  args: { onConfirm: fn(() => Promise.reject(new Error("ağ"))) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Projeyi Sil" }));
    await new Promise((r) => setTimeout(r, 300));
    await userEvent.click(canvas.getByRole("button", { name: "Sil" }));
    await expect(await canvas.findByRole("button", { name: "Yeniden Dene" })).toBeVisible();
  },
};

export const Neutral: Story = {
  name: "Nötr",
  args: { tone: "neutral", icon: undefined, children: "Yayından Kaldır", question: "Sayfa Yayından Kalksın mı?", confirmLabel: "Kaldır", doneLabel: "Kaldırıldı" },
};

export const Plain: Story = {
  name: "Sessiz, Zeminsiz",
  args: { look: "plain", icon: undefined, children: "Sil", question: "Yorumun Silinsin mi?" },
};
