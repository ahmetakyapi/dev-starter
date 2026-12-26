import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PhoneField } from "@/components/ui/phone-field";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Form/Telefon Alanı",
  id: "phone-field",
  component: PhoneField,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Ülke kodu + numara; yazdıkça gruplar, dışarı E.164 verir. Baştaki 0, yapıştırılan +90 ve ayraçlar kendiliğinden ayıklanır; ortadan düzeltirken imleç yerinde kalır. Eksik hane yazarken değil, alandan çıkınca söylenir. Ülke seçici gerçek `select`: telefonda sistem seçicisi açılır.",
      },
    },
  },
  args: { label: "Cep Telefonu", hint: "Kurye bu numarayı arar.", onValueChange: fn() },
  render: (args) => (
    <Frame width="sm">
      <div className="grid gap-4 rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <PhoneField {...args} />
      </div>
    </Frame>
  ),
} satisfies Meta<typeof PhoneField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText<HTMLInputElement>("Cep Telefonu");
    await userEvent.type(field, "05321234567");
    await expect(field).toHaveValue("532 123 45 67");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ e164: "+905321234567", country: "TR", complete: true });
    // Boşluğun üstünde silmek komşu rakamı siler, imleç sona atlamaz.
    await userEvent.type(field, "{Backspace}", { initialSelectionStart: 4, initialSelectionEnd: 4 });
    await expect(field).toHaveValue("531 234 56 7");
    await expect(field.selectionStart).toBe(2);
    await userEvent.tab();
    await expect(field).toHaveAccessibleDescription("1 rakam eksik");
    await expect(field).toBeInvalid();
    // Yapıştırılan uluslararası numara ülkesiyle okunur.
    await userEvent.clear(field);
    await userEvent.click(field);
    await userEvent.paste("+49 (151) 2345-6789");
    await expect(field).toHaveValue("151 2345 6789");
    await expect(canvas.getByRole("combobox", { name: "Ülke Kodu" })).toHaveValue("DE");
  }),
};

export const SingleCountry: Story = {
  name: "Tek Ülke",
  args: { countries: ["TR"], defaultValue: "+905550100012", hint: undefined },
};

export const Error: Story = {
  name: "Hatalı",
  args: { defaultValue: "+905550100012", error: "Bu numara başka bir hesapta kayıtlı." },
};
