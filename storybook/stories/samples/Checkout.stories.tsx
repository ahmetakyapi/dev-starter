import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CheckoutPage, SAMPLE_FORM } from "./_checkout";
import { cartLine } from "./_shop";

const meta = {
  title: "Ekranlar/Ödeme",
  id: "sample-checkout",
  component: CheckoutPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Tek sayfalık ödeme (checkout): solda form, sağda yapışkan sipariş özeti; telefonda özet toplamı gösteren kapalı satır. Kurgusal mağaza, örnek veriler; 0002 ile biten kart reddedilir.\n\nBileşenler: `input`, `phone-field`, `option-cards`, `stateful-button`, `banner-alert`, `empty-state`, `key-value-list`, `money`, `skeleton`, `trust-line`.",
      },
    },
  },
  args: {},
} satisfies Meta<typeof CheckoutPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Boş Form" };

export const Empty: Story = { name: "Boş Sepet", args: { lines: [] } };

export const CalculatingShipping: Story = { name: "Kargo Hesaplanıyor", args: { initial: SAMPLE_FORM, calculating: true } };

export const FieldErrors: Story = {
  name: "Alan Hataları",
  args: { initial: { ...SAMPLE_FORM, email: "deniz@", phone: "+90532", zip: "355", card: "4242 4242 4242 4241", expiry: "13/29", cvc: "" }, showErrors: true },
};

export const CardDeclined: Story = { name: "Kart Reddedildi", args: { initial: { ...SAMPLE_FORM, card: "4000 0000 0000 0002" }, initialPhase: "declined" } };

export const Processing: Story = { name: "Ödeme Alınıyor", args: { initial: SAMPLE_FORM, initialPhase: "processing" } };

export const Success: Story = { name: "Makbuz", args: { initial: SAMPLE_FORM, initialPhase: "success" } };

export const LongContent: Story = {
  name: "Uzun İçerik",
  args: {
    initial: {
      ...SAMPLE_FORM,
      email: "muhammed.abdurrahman.karahanogullari@cokuzunbirsirketadresi.example",
      fullName: "Muhammed Abdurrahman Karahanoğulları",
      address: "Cumhuriyet Mahallesi, Şehit Öğretmenler Bulvarı, Yıldız Konakları Sitesi B Blok No: 148/A, Daire 27",
    },
    lines: [
      cartLine("kehribar", 2),
      cartLine("yosun", 1),
      { ...cartLine("gece", 5), name: "Ada 2 Masa Lambası, Mat Gece Kaplama ve Yedek Örgülü Kablo Takımı" },
    ],
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const submit = await canvas.findByRole("button", { name: "Siparişi Tamamla" });
    await userEvent.click(submit);
    const email = canvas.getByRole("textbox", { name: "E-posta" });
    await waitFor(() => expect(email).toHaveFocus());

    await userEvent.type(email, SAMPLE_FORM.email);
    await userEvent.type(canvas.getByRole("textbox", { name: "Telefon" }), "5321234567");
    await userEvent.type(canvas.getByRole("textbox", { name: "Ad Soyad" }), SAMPLE_FORM.fullName);
    await userEvent.type(canvas.getByRole("textbox", { name: "Açık Adres" }), SAMPLE_FORM.address);
    const city = canvas.getByRole("combobox", { name: "İl" });
    await userEvent.type(city, "Izmir");
    await userEvent.type(canvas.getByRole("textbox", { name: "İlçe" }), "Karşıyaka");
    // Matched without Turkish letters and case, then written with its proper name.
    await expect(city).toHaveValue("İzmir");
    await userEvent.type(canvas.getByRole("textbox", { name: "Posta Kodu" }), "35580");

    const card = canvas.getByRole("textbox", { name: "Kart Numarası" }) as HTMLInputElement;
    await userEvent.type(card, "4000000000000002");
    await expect(card).toHaveValue("4000 0000 0000 0002");
    // Editing in the middle keeps the caret where the user is.
    card.setSelectionRange(6, 6);
    await userEvent.type(card, "{Backspace}0", { initialSelectionStart: 6, initialSelectionEnd: 6 });
    await expect(card).toHaveValue("4000 0000 0000 0002");
    await expect(card.selectionStart).toBe(6);

    await userEvent.type(canvas.getByRole("textbox", { name: "Son Kullanma" }), "1229");
    await userEvent.type(canvas.getByRole("textbox", { name: "CVC" }), "123");
    // The drawn card turns over for the security code and can be turned back.
    await userEvent.click(canvas.getByRole("button", { name: "Ön Yüzü Gör" }));
    await expect(canvas.getByRole("button", { name: "Arka Yüzü Gör" })).toBeInTheDocument();
    await userEvent.type(canvas.getByRole("textbox", { name: "Kart Üzerindeki Ad" }), SAMPLE_FORM.cardName);
    await canvas.findByRole("radio", { name: "Standart Teslimat" }, { timeout: 3000 });

    await userEvent.click(submit);
    await userEvent.click(submit); // second press is ignored while processing
    await expect(submit).toHaveAttribute("aria-busy", "true");
    await expect(await canvas.findByRole("alert", undefined, { timeout: 3000 })).toHaveTextContent("Kartın Onaylanmadı");
    await expect(card).toHaveValue("4000 0000 0000 0002");
  },
};
