import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { WheelPicker, WheelPickerGroup, type WheelOption } from "@/components/ui/wheel-picker";
import { testOnly } from "../_lib/testOnly";

const pad = (n: number) => String(n).padStart(2, "0");
const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const GUESTS: WheelOption[] = range(1, 8).map((n) => ({
  value: String(n),
  label: `${n} Kişi`,
  disabled: n === 5,
}));
const DAYS: WheelOption[] = range(1, 31).map((n) => ({ value: String(n), label: String(n) }));
const MONTHS: WheelOption[] = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
].map((label, i) => ({ value: String(i + 1), label }));
const YEARS: WheelOption[] = range(1960, 2010).map((n) => ({ value: String(n), label: String(n) }));
const HOURS: WheelOption[] = range(9, 18).map((n) => ({ value: pad(n), label: pad(n) }));
const MINUTES: WheelOption[] = range(0, 55, 5).map((n) => ({ value: pad(n), label: pad(n) }));

const meta = {
  title: "Bileşenler/Form/Tekerlek Seçici",
  id: "wheel-picker",
  component: WheelPicker,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Telefon tarzı tekerlek: dikey `scroll-snap` sütunu yerel momentumla kayar, ortadaki satır seçilidir ve kaydırma durunca bildirilir. Fareyle sürükleme, satıra tıklama, klavye (Yukarı/Aşağı, PageUp/PageDown, Home/End, harfle atlama). `role=\"listbox\"` + `aria-activedescendant`; devre dışı satır atlanır. `WheelPickerGroup` sütunları tek kuyuda dizer. Klavyeyle yazılan saat için `time-field`, hisle ayarlanan sürekli değer için `dial`.",
      },
    },
  },
  args: {
    label: "Kişi Sayısı",
    options: GUESTS,
    defaultValue: "2",
    onValueChange: fn(),
  },
} satisfies Meta<typeof WheelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("listbox", { name: "Kişi Sayısı" });
    const selected = () => within(list).getByRole("option", { selected: true });
    await expect(selected()).toHaveTextContent("2 Kişi");
    await expect(list).toHaveAttribute("aria-activedescendant", selected().id);

    // Klavye: bir satır aşağı, sonra devre dışı "5 Kişi" atlanır.
    list.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("3");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("6");
    await expect(selected()).toHaveTextContent("6 Kişi");
    await userEvent.keyboard("{End}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("8");
    await userEvent.keyboard("{Home}");
    await expect(selected()).toHaveTextContent("1 Kişi");

    // Kaydırma: sütun dördüncü satıra kayınca, durduğunda o satır bildirilir.
    const row = within(list).getAllByRole("option")[0].offsetHeight;
    list.scrollTop = row * 3;
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("4"));
    await expect(selected()).toHaveTextContent("4 Kişi");

    // Devre dışı satıra oturulursa en yakın seçilebilir satıra döner.
    list.scrollTop = row * 4;
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("6"));
    await waitFor(() => expect(Math.round(list.scrollTop / row)).toBe(5));

    // Satıra tıklamak seçer.
    await userEvent.click(within(list).getByRole("option", { name: "7 Kişi" }));
    await expect(selected()).toHaveTextContent("7 Kişi");
  }),
};

const MOUSE = { pointerId: 1, pointerType: "mouse", button: 0, isPrimary: true, bubbles: true };

export const MouseReleasedOutside: Story = {
  tags: ["!autodocs"],
  name: "Dışarıda Bırakılan Fare",
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("listbox", { name: "Kişi Sayısı" });
    const box = list.getBoundingClientRect();
    const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
    const before = list.scrollTop;

    // Eşik aşılmadan dışarıda bırakıldı (pointerup gelmedi): tuşsuz gezinme tekerleği çevirmez.
    await fireEvent.pointerDown(list, { ...MOUSE, ...at, buttons: 1 });
    await fireEvent.pointerMove(list, { ...MOUSE, ...at, clientY: at.clientY - 60, buttons: 0 });
    await expect(list.scrollTop).toBe(before);
  },
};

export const ClickAfterDrag: Story = {
  tags: ["!autodocs"],
  name: "Sürüklemeden Sonra Tık",
  play: async ({ args, canvasElement }) => {
    const list = within(canvasElement).getByRole("listbox", { name: "Kişi Sayısı" });
    const row = within(list).getAllByRole("option")[0].offsetHeight;
    const box = list.getBoundingClientRect();
    const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };

    // İki satır yukarı çek ve bırak: 4 Kişi. Ardından gelen tıklama (aynı görevde) yutulur.
    list.dispatchEvent(new PointerEvent("pointerdown", { ...MOUSE, ...at, buttons: 1 }));
    await fireEvent.pointerMove(list, { ...MOUSE, ...at, clientY: at.clientY - row * 2, buttons: 1 });
    list.dispatchEvent(new PointerEvent("pointerup", { ...MOUSE, ...at, clientY: at.clientY - row * 2 }));
    within(list).getByRole("option", { name: "1 Kişi" }).click();
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("4"));

    // Sürüklemenin tıklaması hiç gelmese de sonraki ilk tık seçer.
    await fireEvent.pointerDown(list, { ...MOUSE, ...at, buttons: 1 });
    await fireEvent.pointerMove(list, { ...MOUSE, ...at, clientY: at.clientY - row, buttons: 1 });
    await fireEvent.pointerUp(list, { ...MOUSE, ...at, clientY: at.clientY - row });
    await new Promise((done) => setTimeout(done, 50));
    await userEvent.click(within(list).getByRole("option", { name: "3 Kişi" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("3");
  },
};

export const DateColumns: Story = {
  name: "Gün Ay Yıl",
  render: () => (
    <WheelPickerGroup label="Doğum Tarihi" className="w-72">
      <WheelPicker label="Gün" options={DAYS} defaultValue="14" name="gun" />
      <WheelPicker label="Ay" options={MONTHS} defaultValue="1" name="ay" />
      <WheelPicker label="Yıl" options={YEARS} defaultValue="1990" name="yil" />
    </WheelPickerGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Doğum Tarihi" });
    await expect(within(group).getAllByRole("listbox")).toHaveLength(3);

    // Harfle atlama Türkçe: "m" Mart'a, "ş" Şubat'a gider.
    const month = canvas.getByRole("listbox", { name: "Ay" });
    month.focus();
    await userEvent.keyboard("m");
    await expect(within(month).getByRole("option", { selected: true })).toHaveTextContent("Mart");
    await new Promise((done) => setTimeout(done, 750));
    await userEvent.keyboard("ş");
    await expect(within(month).getByRole("option", { selected: true })).toHaveTextContent("Şubat");

    // Sayfa atlama: beş satırlık sütunda dört satır.
    const year = canvas.getByRole("listbox", { name: "Yıl" });
    year.focus();
    await userEvent.keyboard("{PageDown}");
    await expect(within(year).getByRole("option", { selected: true })).toHaveTextContent("1994");
    await expect(canvasElement.querySelector<HTMLInputElement>('input[name="yil"]')).toHaveValue("1994");
  },
};

export const TimeDrum: Story = {
  name: "Saat ve Tambur",
  render: () => (
    <WheelPickerGroup label="Randevu Saati" drum visibleCount={5} className="w-48">
      <WheelPicker label="Saat" options={HOURS} defaultValue="14" />
      <span aria-hidden>:</span>
      <WheelPicker label="Dakika" options={MINUTES} defaultValue="30" />
    </WheelPickerGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole("listbox", { name: "Saat" });
    await expect(within(hour).getByRole("option", { selected: true })).toHaveTextContent("14");
    hour.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(within(hour).getByRole("option", { selected: true })).toHaveTextContent("13");
  },
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true, visibleCount: 3 },
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("listbox", { name: "Kişi Sayısı" });
    await expect(list).toHaveAttribute("aria-disabled", "true");
    await expect(list).toHaveAttribute("tabindex", "-1");
  },
};
