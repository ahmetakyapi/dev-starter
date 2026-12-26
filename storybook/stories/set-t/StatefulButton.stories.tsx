import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { StatefulButton } from "@/components/ui/stateful-button";
import { testOnly } from "../_lib/testOnly";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = {
  title: "Bileşenler/Butonlar/Durumlu Buton (Loading)",
  id: "stateful-button",
  component: StatefulButton,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Tek buton bir isteğin ömrünü kendi yüzünde gösterir: bekliyor, yükleniyor (spinner), başarı (onay işareti çizilir) ya da hata (bir kez sallanır, \"Yeniden Dene\"), sonra başa döner. `onAction` Promise döndürünce durumu kendisi yürütür; `status` ile dışarıdan da sürülür. Yüklenirken ikinci tıklama yutulur, sonuç `aria-live` bölgesinde okunur. Etiket değişir ama genişlik değişmez: dört yüz aynı ızgara hücresinde üst üste durur, en genişi boyu belirler.",
      },
    },
  },
  args: {
    children: "Kaydet",
    resetMs: 900,
  },
} satisfies Meta<typeof StatefulButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  args: { onAction: fn(() => wait(350)) },
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Kaydet" });
    const status = canvas.getByRole("status");
    await expect(status).toBeEmptyDOMElement();
    // Genişlik durumla değişmez: bütün yüzler aynı hücrede, en genişi boyu verir.
    // Pay 0,05 px: tarayıcı genişliği 1/64 px adımla yuvarlar, tam eşitlik ara sıra düşüyordu.
    // (Hareket azaltma sıfırlaması görünürlüğe 1 ms geçiş verir: ad bir kare sonra oturur, waitFor bu yüzden.)
    // Measure with the web font in place: the fallback face is about 1 px narrower.
    await canvasElement.ownerDocument.fonts.ready;
    const width = button.getBoundingClientRect().width;

    await userEvent.click(button);
    await expect(button.getBoundingClientRect().width).toBeCloseTo(width, 1);
    await expect(button).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(button).toHaveAccessibleName("Kaydediliyor"));
    // Yüklenirken ikinci tıklama yutulur.
    await userEvent.click(button);
    await expect(args.onAction).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(status).toHaveTextContent("Kaydedildi"));
    await expect(button).not.toHaveAttribute("aria-busy");
    await waitFor(() => expect(button).toHaveAccessibleName("Kaydedildi"));
    await expect(button.getBoundingClientRect().width).toBeCloseTo(width, 1);
    // Başarı yüzünde de tıklama yeni istek açmaz.
    await userEvent.click(button);
    await expect(args.onAction).toHaveBeenCalledTimes(1);

    // Bir süre sonra başa döner.
    await waitFor(() => expect(button).toHaveAccessibleName("Kaydet"), { timeout: 3000 });
    await waitFor(() => expect(button).toHaveAttribute("data-status", "idle"), { timeout: 3000 });
    await expect(status).toBeEmptyDOMElement();
  }),
};

let attempts = 0;

export const ErrorThenRetry: Story = {
  name: "Hata ve Yeniden Dene",
  args: {
    children: "Daveti Gönder",
    loadingLabel: "Gönderiliyor",
    successLabel: "Davet Gönderildi",
    errorMessage: "Davet gönderilemedi",
    resetMs: 4000,
    onAction: fn(async () => {
      await wait(250);
      attempts += 1;
      if (attempts % 2 === 1) throw new Error("ağ");
    }),
  },
  play: async ({ args, canvasElement }) => {
    attempts = 0;
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Daveti Gönder" });
    const status = canvas.getByRole("status");

    await userEvent.click(button);
    await waitFor(() => expect(status).toHaveTextContent("Davet gönderilemedi"));
    await expect(button).toHaveAttribute("data-status", "error");
    await waitFor(() => expect(button).toHaveAccessibleName("Yeniden Dene"));

    // Hata yüzünde tıklama yeniden dener.
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(status).toHaveTextContent("Davet Gönderildi"));
    await expect(args.onAction).toHaveBeenCalledTimes(2);
  },
};

export const Controlled: Story = {
  name: "Dışarıdan Sürülen Durumlar",
  render: () => (
    <div className="grid justify-items-start gap-6">
      {/* One live button first; the frozen states below are a specimen sheet. */}
      <StatefulButton loadingLabel="Sınanıyor" successLabel="Bağlantı Sağlam" resetMs={4000} onAction={() => wait(900)}>
        Bağlantıyı Şimdi Sına
      </StatefulButton>
      <div data-specimen>
        <div className="grid justify-items-start gap-3">
          <StatefulButton status="idle">Kaydet</StatefulButton>
          <StatefulButton status="loading">Kaydet</StatefulButton>
          <StatefulButton status="success">Kaydet</StatefulButton>
          <StatefulButton status="error">Kaydet</StatefulButton>
          <StatefulButton status="idle" tone="neutral">
            Bağlantıyı Sına
          </StatefulButton>
          <StatefulButton status="idle" disabled>
            Kaydet
          </StatefulButton>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The first button is the live one; the rest are the frozen states.
    const buttons = canvas.getAllByRole("button").slice(1);
    await expect(buttons.map((b) => b.getAttribute("data-status"))).toEqual(["idle", "loading", "success", "error", "idle", "idle"]);
    await expect(buttons[1]).toHaveAttribute("aria-busy", "true");
    await expect(buttons[1]).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("button", { name: "Yeniden Dene" })).toBeInTheDocument();
    const texts = canvas.getAllByRole("status").map((s) => s.textContent);
    await expect(texts).toContain("Kaydedildi");
    await expect(texts).toContain("İşlem tamamlanamadı");
    await userEvent.click(canvas.getByRole("button", { name: "Bağlantıyı Şimdi Sına" }));
    await waitFor(() => expect(canvas.getAllByRole("status").map((s) => s.textContent)).toContain("Bağlantı Sağlam"), { timeout: 4000 });
  },
};

export const Fluid: Story = {
  name: "Kabı Dolduran",
  args: { fluid: true, children: "Siparişi Tamamla", loadingLabel: "Gönderiliyor", successLabel: "Sipariş Alındı", onAction: fn(() => wait(300)) },
  render: (args) => (
    <div className="w-[min(100vw-2rem,20rem)]">
      <StatefulButton {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Siparişi Tamamla" });
    const before = button.getBoundingClientRect().width;
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Sipariş Alındı"));
    await expect(button.getBoundingClientRect().width).toBeCloseTo(before, 1);
  },
};
