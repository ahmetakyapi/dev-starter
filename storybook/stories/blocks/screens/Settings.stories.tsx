import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SettingsScreen } from "./_settings";

const meta = {
  title: "Ekranlar/Ayarlar",
  id: "settings-page",
  component: SettingsScreen,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Ayarlar sayfası: solda bölümler, sağda anında uygulanan satırlar.\n\nBileşenler: `app-shell`, `switch`, `select`, `radio-group`, `slider`, `input`.",
      },
      story: { inline: false, height: "52rem" },
    },
  },
} satisfies Meta<typeof SettingsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Interaction: Story = {
  name: "Etkileşim",
  parameters: { docs: { description: { story: "Anahtar, radyo ve palet satırı tıklanır; palet `<html data-palette>`ı değiştirir." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // An empty name is not saved: the field says so and takes the focus.
    const name = canvas.getByRole("textbox", { name: "Ad Soyad" });
    await userEvent.clear(name);
    await userEvent.click(canvas.getByRole("button", { name: "Profili Kaydet" }));
    await expect(name).toHaveFocus();
    await expect(name).toHaveAccessibleDescription("Adını ve soyadını yaz.");
    await expect(canvas.queryByText("Profilin kaydedildi.")).toBeNull();
    await userEvent.type(name, "Deniz Akın");
    await expect(name).not.toHaveAttribute("aria-invalid");
    const ask = canvas.getByRole("radio", { name: /Her İşlemde/ });
    await userEvent.click(ask);
    await expect(ask).toBeChecked();
    const assigned = canvas.getByRole("switch", { name: /Bana Talep Atandığında/ });
    await userEvent.click(assigned);
    await expect(assigned).not.toBeChecked();
    // Appearance choices show on the small preview right away.
    const preview = canvas.getByRole("figure", { name: "Görünüm Önizlemesi" });
    await userEvent.click(canvas.getByRole("radio", { name: /^Sıkı/ }));
    await expect(within(preview).getByRole("list")).toHaveAttribute("data-density", "compact");
    await userEvent.click(canvas.getByRole("switch", { name: /Hareketi Azalt/ }));
    await expect(within(preview).getByText("Hareket kapalı")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Yeşil" }));
    await waitFor(() => expect(document.documentElement.dataset.palette).toBe("jade"));
    await userEvent.click(canvas.getByRole("button", { name: "İndirme Bağlantısı İste" }));
    await expect(await canvas.findByRole("button", { name: "Bağlantı E-postanda" }, { timeout: 3000 })).toBeInTheDocument();
  },
};
