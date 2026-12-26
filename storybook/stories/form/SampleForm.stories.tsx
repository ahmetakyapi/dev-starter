import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { settle } from "./_a11y";
import { NOV, dayLabel } from "./_data";
import { ReservationRequestPage } from "./_reservation-request";

const meta = {
  title: "Ekranlar/Rezervasyon Talebi",
  id: "example-form",
  component: ReservationRequestPage,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    layout: "fullscreen",
    docs: {
      // An assembly of many components: one tag to copy would not run anywhere.
      canvas: { sourceState: "none" },
      description: {
        component:
          "Form girişlerinin birlikte nasıl durduğunu gösteren gerçekçi bir rezervasyon formu: tarih aralığı, misafir sayısı, saat, bütçe kaydırıcısı, etiketler, not ve telefon doğrulaması. Hepsi aynı etiket, yardım ve hata düzeninde; gönderimde sonuç Uyarı Satırı olarak duyurulur.",
      },
    },
  },
} satisfies Meta<typeof ReservationRequestPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
};

export const Filled: Story = {
  name: "Doldurulmuş",
  args: {
    initial: { range: { start: NOV(12), end: NOV(16) }, tags: ["Deniz Manzarası", "Sessiz Oda", "Vejetaryen Kahvaltı"] },
  },
};

export const Interaction: Story = {
  tags: ["!autodocs"],
  name: "Etkileşim: Uçtan Uca Doldurma",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("Takvimde oklarla 12–16 Kasım aralığını seç", async () => {
      await userEvent.click(canvas.getByRole("button", { name: dayLabel.format(NOV(12)) }));
      await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
      await expect(canvas.getByRole("button", { name: dayLabel.format(NOV(15)) })).toHaveFocus();
      await userEvent.keyboard("{ArrowRight}{Enter}");
      await expect(canvas.getByText(/16 Kasım · 4 gece/)).toBeInTheDocument();
    });

    await step("Misafir sayısını artır", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Artır" }));
      await expect(canvas.getByRole("textbox", { name: "Misafir Sayısı" })).toHaveValue("3");
    });

    await step("Etiket ekle", async () => {
      const tags = canvas.getByRole("combobox", { name: "Oda Tercihleri" });
      await userEvent.type(tags, "Balkon{Enter}");
      await expect(canvas.getByRole("button", { name: "Balkon etiketini kaldır" })).toBeInTheDocument();
    });

    await step("Odaya bir tercih çiplerle ekle", async () => {
      const chip = canvas.getByRole("button", { name: "Deniz Manzarası" });
      await userEvent.click(chip);
      await expect(chip).toHaveAttribute("aria-pressed", "true");
      await expect(canvas.getByRole("img", { name: /Deniz Manzarası/ })).toBeInTheDocument();
      await expect(canvas.getByRole("button", { name: "Deniz Manzarası etiketini kaldır" })).toBeInTheDocument();
    });

    await step("Doğrulama kodunu yapıştır", async () => {
      await userEvent.click(canvas.getByRole("textbox", { name: "Doğrulama Kodu" }));
      await userEvent.paste("482 913");
      await waitFor(() => {
        const boxes = [
          canvas.getByRole("textbox", { name: "Doğrulama Kodu" }),
          ...canvas.getAllByRole("textbox", { name: /^Hane \d \/ 6$/ }),
        ];
        return expect(boxes.map((box) => (box as HTMLInputElement).value).join("")).toBe("482913");
      });
    });

    await step("Gönder ve onayı gör", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Talebi Gönder" }));
      await expect(await canvas.findByText("Rezervasyon Talebin Alındı")).toBeInTheDocument();
      // A sent request cannot be sent or "cleared" again; the next step is a new one.
      await expect(canvas.queryByRole("button", { name: "Talebi Gönder" })).toBeNull();
      await expect(canvas.queryByRole("button", { name: "Vazgeç" })).toBeNull();
      await userEvent.click(canvas.getByRole("button", { name: "Yeni Talep" }));
      await expect(canvas.getByRole("button", { name: "Talebi Gönder" })).toBeInTheDocument();
    });
  },
};

export const IncompleteSubmit: Story = {
  tags: ["!autodocs"],
  name: "Eksik Gönderim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Talebi Gönder" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Çıkış Tarihi Eksik");
  },
};
