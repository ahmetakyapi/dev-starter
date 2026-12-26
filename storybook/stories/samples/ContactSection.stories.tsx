import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ContactSection, type ContactMessage } from "./_contact";

const meta = {
  title: "Ekranlar/İletişim",
  id: "sample-contact",
  component: ContactSection,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <main className="min-h-dvh bg-page text-body">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Form ve yanında mesajı okuyacak kişi, ofisin açık olup olmadığı, çizilmiş harita, telefon, e-posta ve saatler. Konu seçimi sorulanı, kişiyi ve yanıt süresini değiştirir. Bilgiler örnektir.\n\nBileşenler: `segmented-control`, `input`, `textarea`, `stateful-button`, `banner-alert`, `step-rail`, `contact-list`, `key-value-list`." } },
  },
} satisfies Meta<typeof ContactSection>;

export default meta;
type Story = StoryObj<typeof meta>;

async function fill(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.type(canvas.getByRole("textbox", { name: "Adın" }), "Defne Çınarlı");
  await userEvent.type(canvas.getByRole("textbox", { name: "E-posta Adresin" }), "defne@ornek.example");
  await userEvent.type(canvas.getByRole("textbox", { name: "Sipariş Numarası" }), "SP-4821");
  await userEvent.type(canvas.getByRole("textbox", { name: "Ne Oldu?" }), "Fatura bana ulaşmadı.");
  await userEvent.click(canvas.getByRole("button", { name: "Mesajı Gönder" }));
  return canvas;
}

export const Default: Story = { name: "Varsayılan" };

export const TopicChange: Story = {
  name: "Konuya Göre Alanlar",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Sipariş Numarası" })).toBeInTheDocument();
    await expect(canvas.getByText("Ece Yalın")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Satış" }));
    await expect(canvas.getByText("Baran Sezer")).toBeInTheDocument();
    await expect(canvas.queryByRole("textbox", { name: "Sipariş Numarası" })).toBeNull();
    await expect(canvas.getByRole("textbox", { name: "İşletme Adı" })).toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Neye İhtiyacın Var?" })).toBeInTheDocument();
  },
};

export const FieldErrors: Story = {
  name: "Alan Hataları",
  args: { send: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const submit = canvas.getByRole("button", { name: "Mesajı Gönder" });
    await userEvent.click(submit);
    const name = canvas.getByRole("textbox", { name: "Adın" });
    await expect(name).toHaveFocus();
    await expect(name).toHaveAccessibleDescription("Adını yaz.");
    await expect(canvas.getByRole("alert")).toHaveTextContent("Göndermeden önce 4 alanı düzelt.");
    await userEvent.type(name, "Defne Çınarlı");
    await userEvent.click(submit);
    await expect(canvas.getByRole("textbox", { name: "E-posta Adresin" })).toHaveFocus();
    await expect(args.send).not.toHaveBeenCalled();
  },
};

export const Sending: Story = {
  name: "Gönderiliyor",
  args: { send: fn(() => new Promise<void>(() => {})) },
  play: async ({ canvasElement, args }) => {
    const canvas = await fill(canvasElement);
    const button = await canvas.findByRole("button", { name: "Gönderiliyor" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.send).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("textbox", { name: "Ne Oldu?" })).toHaveAttribute("readonly");
  },
};

export const Sent: Story = {
  name: "Gönderildi",
  args: { send: fn(async (_message: ContactMessage) => {}) },
  play: async ({ canvasElement, args }) => {
    const canvas = await fill(canvasElement);
    const heading = await canvas.findByRole("heading", { name: "Mesajın Bize Ulaştı" });
    await expect(heading).toHaveFocus();
    await expect(canvas.getByText("Ekipten biri 4 çalışma saati içinde yazar.")).toBeInTheDocument();
    await expect(canvas.getByText(/defne@ornek\.example adresine/)).toBeInTheDocument();
    await expect(args.send).toHaveBeenCalledWith({ topic: "support", name: "Defne Çınarlı", email: "defne@ornek.example", orderNo: "SP-4821", message: "Fatura bana ulaşmadı." });
  },
};

export const Failed: Story = {
  name: "Gönderilemedi",
  // The failure takes as long as a real request, so a retry visibly tries again.
  args: { send: fn(() => new Promise<void>((_, reject) => setTimeout(() => reject(new Error("offline")), 700))) },
  play: async ({ canvasElement, args }) => {
    const canvas = await fill(canvasElement);
    await waitFor(() => expect(canvas.getByText("Mesaj Gönderilemedi")).toBeInTheDocument(), { timeout: 3000 });
    await expect(canvas.getByRole("textbox", { name: "Ne Oldu?" })).toHaveValue("Fatura bana ulaşmadı.");
    await expect(canvas.getByRole("textbox", { name: "Sipariş Numarası" })).toHaveValue("SP-4821");
    await userEvent.click(await canvas.findByRole("button", { name: "Yeniden Gönder" }, { timeout: 3000 }));
    await waitFor(() => expect(args.send).toHaveBeenCalledTimes(2), { timeout: 3000 });
  },
};
