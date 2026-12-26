import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MoneyField } from "@/components/ui/money-field";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Form/Tutar Alanı",
  id: "money-field",
  component: MoneyField,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Para girişi: binlik ayraç yazarken girer, dışarı sayı çıkar. Nokta tuşu da ondalık sayılır, kuruş alandan çıkınca tamamlanır. Sınır aşımı engellenmez, sözle söylenir. ↑ ↓ bir adım, Shift ile on adım; hazır tutarlar basılı durumlu buton. Adet için `number-field`, gösterim için `money`.",
      },
    },
  },
  args: { label: "Aylık Bütçe", max: 500000, presets: [10000, 25000, 50000], onValueChange: fn() },
  render: (args) => (
    <Frame width="sm">
      <div className="grid gap-4 rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <MoneyField {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof MoneyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText<HTMLInputElement>("Aylık Bütçe");
    await userEvent.type(field, "1234567");
    await expect(field).toHaveValue("1.234.567");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(1234567);
    await expect(field).toHaveAccessibleDescription("En çok ₺500.000 girilebilir");
    await userEvent.clear(field);
    await userEvent.type(field, "1250.5");
    await expect(field).toHaveValue("1.250,5");
    await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(1260.5);
    await userEvent.tab();
    await expect(field).toHaveValue("1.260,50");
    const preset = canvas.getByRole("button", { name: "₺25.000" });
    await userEvent.click(preset);
    await expect(preset).toHaveAttribute("aria-pressed", "true");
    await expect(field).toHaveValue("25.000");
  }),
};

export const Large: Story = {
  name: "Büyük, Ekranın Tek İşi",
  args: { size: "lg", label: "Gönderilecek Tutar", defaultValue: 25000 },
};

export const Euro: Story = {
  name: "Avro, Hazır Tutarsız",
  args: { label: "İhracat Tutarı", currency: "EUR", defaultValue: 1850.75, presets: undefined, max: undefined },
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true, defaultValue: 25000 },
};
