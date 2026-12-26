import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FeedbackWidget } from "@/components/ui/feedback-widget";
import { testOnly } from "../_lib/testOnly";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const meta = {
  title: "Bileşenler/Durum ve Geri Bildirim/Geri Bildirim Kutusu",
  id: "feedback-widget",
  component: FeedbackWidget,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Köşedeki `Geri Bildirim` hapı tıklanınca aynı köşeden büyüyerek forma dönüşür: kademeli memnuniyet (ikon yüzler, radyo grubu), mesaj, gönder. Durumlar: gönderiliyor, teşekkür (kendiliğinden kapanır), hata ve yeniden dene. Kipsiz `role=\"dialog\"`; Escape kapatır, odak hapa döner, taslak silinmez. Varsayılan `position: fixed`; `inline` ile akış içinde.",
      },
      story: { height: "440px" },
    },
  },
  args: {
    inline: true,
    successDuration: 700,
    onSubmit: fn(() => wait(150)),
    onOpenChange: fn(),
  },
  render: (args) => (
    <div className="min-h-96">
      <FeedbackWidget {...args} />
    </div>
  ),
} satisfies Meta<typeof FeedbackWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Geri Bildirim" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog", { name: "Görüşünü Paylaş" });
    const scale = within(dialog).getByRole("group", { name: "Deneyimin Nasıldı?" });
    await expect(within(scale).getAllByRole("radio")).toHaveLength(5);
    await waitFor(() => expect(within(scale).getByRole("radio", { name: "Çok Kötü" })).toHaveFocus());

    // Boşken gönderilmez.
    const send = within(dialog).getByRole("button", { name: "Geri Bildirimi Gönder" });
    await expect(send).toBeDisabled();

    // Radyo grubu: ok tuşu sonraki kademeye geçer.
    await userEvent.click(within(scale).getByRole("radio", { name: "Orta" }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(scale).getByRole("radio", { name: "İyi" })).toBeChecked();
    await userEvent.type(within(dialog).getByRole("textbox", { name: "Mesajın" }), "  Rapor dışa aktarma çok hızlandı.  ");
    await expect(send).toBeEnabled();

    await userEvent.click(send);
    await expect(args.onSubmit).toHaveBeenCalledWith({ rating: 4, message: "Rapor dışa aktarma çok hızlandı." });
    await expect(within(dialog).getByRole("button", { name: "Gönderiliyor" })).toBeDisabled();

    // Teşekkür, sonra kendiliğinden kapanır ve odak hapa döner.
    await waitFor(() => expect(within(dialog).getByRole("status")).toHaveTextContent("Teşekkürler"));
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 3000 });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Geri Bildirim" })).toHaveFocus());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  }),
};

let attempts = 0;

export const ErrorAndRetry: Story = {
  name: "Hata ve Yeniden Dene",
  args: {
    scale: 3,
    defaultOpen: true,
    onSubmit: fn(async () => {
      await wait(100);
      attempts += 1;
      if (attempts % 2 === 1) throw new Error("ağ");
    }),
  },
  // Test only: a visitor sees the state the story is named after.
  play: testOnly(async ({ args, canvasElement }) => {
    attempts = 0;
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole("dialog", { name: "Görüşünü Paylaş" });
    await expect(within(dialog).getAllByRole("radio")).toHaveLength(3);
    await userEvent.click(within(dialog).getByRole("radio", { name: "Kötü" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Geri Bildirimi Gönder" }));

    // Hata: yazılan durur, buton "Yeniden Dene" olur.
    await waitFor(() => expect(within(dialog).getByRole("alert")).toHaveTextContent("Gönderilemedi"));
    await expect(within(dialog).getByRole("radio", { name: "Kötü" })).toBeChecked();
    const retry = within(dialog).getByRole("button", { name: "Yeniden Dene" });
    await userEvent.click(retry);
    await waitFor(() => expect(within(dialog).getByRole("status")).toHaveTextContent("Teşekkürler"));
    await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 3000 });
  }),
};

export const FixedCorner: Story = {
  name: "Köşeye Sabit",
  args: { inline: false, scale: 4, placement: "bottom-right" },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "480px" } } },
  render: (args) => (
    <div className="min-h-[28rem] p-6">
      <p className="max-w-prose text-base text-body">
        Sipariş özeti sayfası. Kutu sağ alt köşede durur ve sayfa kaydırılsa da yerinde kalır.
      </p>
      <FeedbackWidget {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Geri Bildirim" });
    await expect(getComputedStyle(trigger.parentElement as HTMLElement).position).toBe("fixed");
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog", { name: "Görüşünü Paylaş" });
    await userEvent.type(within(dialog).getByRole("textbox", { name: "Mesajın" }), "Taslak");

    // Escape kapatır, odak hapa döner; taslak silinmez.
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await expect(canvas.getByRole("textbox", { name: "Mesajın" })).toHaveValue("Taslak");
    await userEvent.click(canvas.getByRole("button", { name: "Geri Bildirimi Kapat" }));
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  },
};

export const FocusStaysWithUser: Story = {
  tags: ["!autodocs"],
  name: "Kapanırken Odağı Çalmaz",
  args: { successDuration: 400, onSubmit: fn(() => wait(20)) },
  render: (args) => (
    <div className="grid min-h-96 content-start gap-4">
      <label className="grid gap-1 text-small text-strong">
        Müşteri Adı
        <input className="min-h-11 rounded-md border border-line-strong bg-surface-sunken px-3 text-base text-strong" />
      </label>
      <FeedbackWidget {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Geri Bildirim" }));
    await userEvent.click(canvas.getByRole("radio", { name: "İyi" }));
    await userEvent.click(canvas.getByRole("button", { name: "Geri Bildirimi Gönder" }));
    await canvas.findByText("Teşekkürler");
    const other = canvas.getByRole("textbox", { name: "Müşteri Adı" });
    await userEvent.click(other);
    await userEvent.keyboard("mer");
    await waitFor(() => expect(canvas.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 3000 });
    await userEvent.keyboard("haba");
    await expect(other).toHaveValue("merhaba");
  },
};

export const InUse: Story = {
  name: "Açık Form",
  args: { defaultOpen: true },
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="flex justify-center">
      <FeedbackWidget {...args} />
    </div>
  ),
};
