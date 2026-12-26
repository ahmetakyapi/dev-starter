import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DatePicker } from "@/components/ui/date-picker";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { settle } from "./_a11y";
import { NOV, dayLabel, isSunday } from "./_data";
import { testOnly } from "../_lib/testOnly";


const meta = {
  title: "Bileşenler/Form/Tarih Seçici",
  id: "date-picker",
  component: DatePicker,
  tags: ["autodocs"],
  // Geçişler otursun, a11y denetimi yarım renk yakalamasın (bkz. _a11y.ts).
  afterEach: settle,
  parameters: {
    docs: {
      description: {
        component:
          "Formda tek satır yer kaplayan, tıklayınca açılır kutuda takvim gösteren seçici (randevu günü, rapor aralığı). Takvim sayfada sürekli görünecekse doğrudan Takvim kullanın. Açılınca odak seçili güne gider; tek günde seçim kutuyu kapatır, aralıkta bitiş günü seçilince kapanır.",
      },
    },
  },
  args: {
    label: "Teslim Tarihi",
    defaultValue: NOV(21),
    defaultMonth: NOV(1),
    name: "teslim",
    disabled: false,
  },
  argTypes: {
    // The two modes are a union type, which the documentation tool cannot read: the table is written here.
    mode: { control: false, description: "Tek gün ya da tarih aralığı. Verilmezse tek gün.", table: { type: { summary: '"single" | "range"' } } },
    value: { control: false, description: "Seçim dışarıda tutuluyorsa. Aralıkta `{ start, end }`.", table: { type: { summary: "Date | null · DateRange | null" } } },
    defaultValue: { control: "date", description: "Seçim bileşende tutuluyorsa ilk değer.", table: { type: { summary: "Date | null · DateRange | null" } } },
    onValueChange: { control: false, description: "Gün seçilince çağrılır; aralıkta her iki tıkta.", table: { type: { summary: "(value: Date | DateRange) => void" } } },
    min: { control: false, description: "Bundan önceki günler seçilemez.", table: { type: { summary: "Date" } } },
    max: { control: false, description: "Bundan sonraki günler seçilemez.", table: { type: { summary: "Date" } } },
    isDateDisabled: { control: false, description: "Tek tek kapalı günler: hafta sonu, dolu gün.", table: { type: { summary: "(date: Date) => boolean" } } },
    defaultMonth: { control: "date", description: "İlk görünen ay; verilmezse seçim ya da bugün.", table: { type: { summary: "Date" } } },
    hint: { control: false, description: "Alanın altındaki yardım metni.", table: { type: { summary: "ReactNode" } } },
    error: { control: false, description: "Hata metni; verilince alan kırmızı çerçeve alır.", table: { type: { summary: "string" } } },
    placeholder: { control: false, description: "Seçim yokken görünen metin.", table: { type: { summary: "string" } } },
    name: { control: false, description: "Form alanı adı; gönderilen değer 2026-12-26 biçiminde.", table: { type: { summary: "string" } } },
    className: { control: false, description: "Kapsayıcının sınıfı.", table: { type: { summary: "string" } } },
  },
  render: (args) => (
    <Frame width="sm">
      <DatePicker {...args} />
    </Frame>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: /Teslim Tarihi/ });
    await userEvent.click(trigger);
    await waitFor(() => expect(body.getByRole("button", { name: dayLabel.format(NOV(21)) })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    await waitFor(() => expect(trigger).toHaveTextContent("23 Kas 2026"));
  }),
};

export const SingleDayOpen: Story = {
  name: "Tek Gün, Açık",
  // Opened by its test: on the docs page it would be the closed field a second time.
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
  render: (args) => (
    <Frame width="sm" className="min-h-[34rem]">
      <DatePicker {...args} />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Teslim Tarihi/ }));
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).getByRole("grid")).toBeVisible());
  },
};

export const Range: Story = {
  name: "Aralık",
  render: () => (
    <Frame width="sm" className="min-h-[34rem]">
      <DatePicker
        mode="range"
        label="Konaklama"
        placeholder="Giriş – Çıkış"
        defaultValue={{ start: NOV(12), end: NOV(18) }}
        defaultMonth={NOV(1)}
        isDateDisabled={isSunday}
        hint="Pazar günleri giriş ve çıkış yapılmaz."
        name="konaklama"
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Konaklama/ }));
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).getByRole("grid")).toBeVisible());
  },
};

export const Empty: Story = {
  name: "Boş",
  args: { label: "Rapor Başlangıcı", defaultValue: null, placeholder: "Tarih Seçin" },
};

export const Invalid: Story = {
  name: "Hatalı",
  args: { label: "Teslim Tarihi", defaultValue: null, error: "Teslim tarihi seçmelisin." },
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true, hint: "Sipariş yola çıktı." },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Boş">
        <DatePicker label="Rapor Başlangıcı" defaultMonth={NOV(1)} className="w-full" />
      </Cell>
      <Cell label="Tek Gün">
        <DatePicker label="Teslim Tarihi" defaultValue={NOV(21)} defaultMonth={NOV(1)} className="w-full" />
      </Cell>
      <Cell label="Aralık">
        <DatePicker
          mode="range"
          label="Rapor Dönemi"
          defaultValue={{ start: NOV(3), end: NOV(16) }}
          defaultMonth={NOV(1)}
          className="w-full"
        />
      </Cell>
      <Cell label="Aralık, Yarım">
        <DatePicker mode="range" label="Konaklama" defaultValue={{ start: NOV(12), end: null }} defaultMonth={NOV(1)} className="w-full" />
      </Cell>
      <Cell label="Hata">
        <DatePicker label="Teslim Tarihi" error="Teslim tarihi seçmelisin." className="w-full" />
      </Cell>
      <Cell label="Devre Dışı">
        <DatePicker label="Teslim Tarihi" defaultValue={NOV(21)} disabled className="w-full" />
      </Cell>
    </Gallery>
  ),
};
