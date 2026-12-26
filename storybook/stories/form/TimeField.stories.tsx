import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { TimeField } from "@/components/ui/time-field";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { settle } from "./_a11y";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Form/Saat Seçici",
  id: "time-field",
  component: TimeField,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "24 saatlik SS:DD girişi (randevu saati, mesai başlangıcı); ÖÖ/ÖS yok. Saat sabit bir listeden seçilecekse Select daha az tuş ister. İki segment ayrı birer `spinbutton`: ↑/↓ artırır, rakam yazmak doğrudan doldurur ve sonraki segmente geçer.",
      },
    },
  },
  args: {
    label: "Randevu Saati",
    defaultValue: "14:30",
    minuteStep: 5,
    hint: "Randevular 5 dakikalık aralıklarla.",
    disabled: false,
    onValueChange: fn(),
  },
  render: (args) => (
    <Frame width="sm">
      <TimeField {...args} />
    </Frame>
  ),
} satisfies Meta<typeof TimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const minute = canvas.getByRole("spinbutton", { name: "Dakika" });
    minute.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(minute).toHaveAttribute("aria-valuetext", "35");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("14:35");
    // Odak çıkar: dinlenen hal görünsün. Odaktaki segmentin kontrastı snippet
    // tarafında ayrıca raporlandı (primary-ink / primary-wash, 4,27:1).
    minute.blur();
  }),
};

export const FiveMinuteStep: Story = {
  name: "Adım 5 Dakika",
  args: { defaultValue: "09:00" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole("spinbutton", { name: "Saat" });
    hour.focus();
    await userEvent.keyboard("1");
    await userEvent.keyboard("6");
    const minute = canvas.getByRole("spinbutton", { name: "Dakika" });
    await expect(minute).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(minute).toHaveAttribute("aria-valuetext", "55");
    minute.blur();
  },
};

export const Empty: Story = {
  name: "Boş",
  args: { label: "Mesai Bitişi", defaultValue: null, minuteStep: 1, hint: "24 saat düzeninde." },
};

export const Invalid: Story = {
  name: "Hatalı",
  args: { label: "Kapanış Saati", defaultValue: "07:15", hint: undefined, error: "Kapanış, açılıştan (09:00) önce olamaz." },
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { defaultValue: "18:00", disabled: true, hint: "Bu gün için saat sabit." },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Dolu">
        <TimeField label="Randevu Saati" defaultValue="14:30" minuteStep={5} className="w-full max-w-60" />
      </Cell>
      <Cell label="Boş">
        <TimeField label="Mesai Bitişi" className="w-full max-w-60" />
      </Cell>
      <Cell label="Gece Yarısı">
        <TimeField label="Teslim Saati" defaultValue="00:00" className="w-full max-w-60" />
      </Cell>
      <Cell label="Yardım Metni">
        <TimeField label="Açılış Saati" defaultValue="09:00" minuteStep={15} hint="15 dakikalık adım." className="w-full max-w-60" />
      </Cell>
      <Cell label="Hata">
        <TimeField label="Kapanış Saati" defaultValue="07:15" error="Kapanış, açılıştan önce olamaz." className="w-full max-w-60" />
      </Cell>
      <Cell label="Devre Dışı">
        <TimeField label="Randevu Saati" defaultValue="18:00" disabled className="w-full max-w-60" />
      </Cell>
    </Gallery>
  ),
};

export const ScreenKeyboard: Story = {
  tags: ["!autodocs"],
  name: "Telefon Klavyesi",
  args: { defaultValue: null },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole<HTMLInputElement>("spinbutton", { name: "Saat" });
    const minute = canvas.getByRole<HTMLInputElement>("spinbutton", { name: "Dakika" });
    // Ekran klavyesi yalnız gerçek bir girişte açılır.
    await expect(hour.tagName).toBe("INPUT");
    await expect(hour).toHaveAttribute("inputmode", "numeric");
    // Android: `keydown` rakamı söylemez, rakam `input` olayıyla gelir.
    const type = async (field: HTMLInputElement, data: string, inputType = "insertText") => {
      fireEvent.input(field, { target: { value: inputType === "insertText" ? field.value + data : "" }, data, inputType });
      await new Promise((done) => requestAnimationFrame(done));
    };
    hour.focus();
    await type(hour, "1");
    await expect(hour).toHaveFocus();
    await type(hour, "4");
    await expect(hour).toHaveValue("14");
    await expect(minute).toHaveFocus();
    await type(minute, "3");
    await type(minute, "5");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("14:35");
    await type(minute, "", "deleteContentBackward");
    await expect(minute).toHaveValue("");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
    minute.blur();
  },
};

function ClearableField() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Frame width="sm">
      <form className="grid gap-3">
        <TimeField label="Randevu Saati" name="saat" value={value} onValueChange={setValue} />
        <button type="button" disabled={!value} onClick={() => setValue(null)} className="min-h-11 rounded-md bg-surface px-3 text-small font-medium text-strong disabled:text-muted">
          Saati Temizle
        </button>
      </form>
    </Frame>
  );
}

export const ClearedFromOutside: Story = {
  tags: ["!autodocs"],
  name: "Dışarıdan Temizlenen",
  render: () => <ClearableField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole("spinbutton", { name: "Saat" });
    const minute = canvas.getByRole("spinbutton", { name: "Dakika" });
    const hidden = canvasElement.querySelector<HTMLInputElement>('input[name="saat"]')!;
    hour.focus();
    await userEvent.keyboard("1015");
    await expect(hidden.value).toBe("10:15");
    // Alanın kendi yarım hali (null bildirir) silinmez.
    await userEvent.keyboard("{Backspace}");
    await expect(hour).toHaveAttribute("aria-valuetext", "10");
    await userEvent.keyboard("15");
    await userEvent.click(canvas.getByRole("button", { name: "Saati Temizle" }));
    await expect(hidden.value).toBe("");
    await expect(hour).toHaveAttribute("aria-valuetext", "Boş");
    await expect(minute).toHaveAttribute("aria-valuetext", "Boş");
  },
};
