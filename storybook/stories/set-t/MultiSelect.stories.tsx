import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";
import { testOnly } from "../_lib/testOnly";

const DISTRICTS: MultiSelectOption[] = [
  { value: "kadikoy", label: "Kadıköy", group: "Anadolu Yakası" },
  { value: "uskudar", label: "Üsküdar", group: "Anadolu Yakası" },
  { value: "atasehir", label: "Ataşehir", group: "Anadolu Yakası" },
  { value: "maltepe", label: "Maltepe", group: "Anadolu Yakası" },
  { value: "kartal", label: "Kartal", group: "Anadolu Yakası" },
  { value: "besiktas", label: "Beşiktaş", group: "Avrupa Yakası" },
  { value: "sisli", label: "Şişli", group: "Avrupa Yakası" },
  { value: "bakirkoy", label: "Bakırköy", group: "Avrupa Yakası" },
  { value: "sariyer", label: "Sarıyer", group: "Avrupa Yakası" },
  { value: "silivri", label: "Silivri", group: "Avrupa Yakası", disabled: true },
  { value: "ismit", label: "İzmit", group: "Çevre İller" },
  { value: "gebze", label: "Gebze", group: "Çevre İller" },
];

const CHANNELS: MultiSelectOption[] = [
  { value: "eposta", label: "E-posta" },
  { value: "sms", label: "SMS" },
  { value: "anlik", label: "Anlık Bildirim" },
  { value: "telefon", label: "Telefon Araması" },
  { value: "posta", label: "Posta" },
  { value: "panel", label: "Panel Uyarısı" },
];

const meta = {
  title: "Bileşenler/Form/Çoklu Seçim (Multi Select)",
  id: "multi-select",
  component: MultiSelect,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Kapalı listeden aranabilir çoklu seçim: tetikleyicide kaldırılabilir çipler (fazlası `+N`), panelde arama, gruplu ve onay işaretli satırlar, `Tümünü Temizle`. Arama `role=\"combobox\"`, liste `aria-multiselectable` listbox; ok tuşları gezer, Enter seçer ya da kaldırır, boş aramada Backspace son seçimi siler, Escape kapatır. Headless kütüphane yok. Serbest giriş için `tag-input`, tek seçim için `combobox`.",
      },
      story: { height: "460px" },
    },
  },
  args: {
    label: "Hizmet Bölgeleri",
    options: DISTRICTS,
    hint: "Kurye yalnız seçilen ilçelere yönlendirilir.",
    onValueChange: fn(),
  },
  render: (args) => (
    <div className="mx-auto h-[26rem] w-[min(100vw-2rem,24rem)]">
      <MultiSelect {...args} />
    </div>
  ),
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Hizmet Bölgeleri/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    const search = canvas.getByRole("combobox", { name: "Ara" });
    await expect(search).toHaveFocus();
    const list = canvas.getByRole("listbox", { name: "Hizmet Bölgeleri" });
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    await expect(within(list).getByRole("group", { name: "Avrupa Yakası" })).toBeInTheDocument();

    // Türkçe süzme: "is" İzmit'i bulmaz ("i" ≠ "ı"), "iz" bulur.
    await userEvent.type(search, "IZ");
    await expect(within(list).queryByRole("option", { name: "İzmit" })).not.toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, "kad");
    await expect(within(list).getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{ArrowDown}");
    await expect(search).toHaveAttribute("aria-activedescendant", within(list).getByRole("option").id);
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["kadikoy"]);
    await expect(within(list).getByRole("option", { name: "Kadıköy" })).toHaveAttribute("aria-selected", "true");

    // Panel açık kalır; ikinci seçim fareyle.
    await userEvent.clear(search);
    await userEvent.click(within(list).getByRole("option", { name: "Beşiktaş" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["kadikoy", "besiktas"]);
    await expect(search).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Beşiktaş seçimini kaldır" })).toBeInTheDocument();

    // Devre dışı satır seçilmez; ok tuşu üstünden atlar.
    await userEvent.click(within(list).getByRole("option", { name: "Silivri" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["kadikoy", "besiktas"]);

    // Boş aramada Backspace son seçimi siler; Enter yeniden seçmez (etkin satır yok).
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["kadikoy"]);
    await expect(canvas.getByRole("status")).toHaveTextContent("Beşiktaş kaldırıldı");

    // Escape kapatır, odak tetikleyiciye döner.
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Kadıköy seçimini kaldır" })).toBeInTheDocument();
  }),
};

export const Overflow: Story = {
  name: "Taşan Çipler ve Temizle",
  args: {
    label: "Bildirim Kanalları",
    options: CHANNELS,
    defaultValue: ["eposta", "sms", "anlik", "telefon", "panel"],
    maxChips: 3,
    hint: undefined,
    name: "kanal",
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chips = canvas.getByRole("list", { name: "Seçilenler" });
    await expect(within(chips).getAllByRole("listitem")).toHaveLength(4);
    await expect(within(chips).getByText("ve 2 seçim daha")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('input[name="kanal"]')).toHaveLength(5);

    // Çipin kendi butonu kaldırır, paneli açmaz.
    await userEvent.click(canvas.getByRole("button", { name: "SMS seçimini kaldır" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["eposta", "anlik", "telefon", "panel"]);
    const trigger = canvas.getByRole("button", { name: /Bildirim Kanalları/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    // Odak kaybolmaz: silinenin yerine gelen çipe geçer.
    await expect(canvas.getByRole("button", { name: "Anlık Bildirim seçimini kaldır" })).toHaveFocus();

    // Klavyeyle aç, uçtan sararak gez, hepsini temizle.
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const search = canvas.getByRole("combobox", { name: "Ara" });
    await expect(search).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(search).toHaveAttribute("aria-activedescendant", canvas.getByRole("option", { name: "Panel Uyarısı" }).id);
    await userEvent.click(canvas.getByRole("button", { name: "Tümünü Temizle" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
    await expect(canvas.queryByRole("list", { name: "Seçilenler" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Tümünü Temizle" })).toBeDisabled();

    // Dışarı tıklamak kapatır.
    await userEvent.click(canvasElement.ownerDocument.body);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const WithError: Story = {
  name: "Hata ve Boş Sonuç",
  args: { error: "En az bir bölge seç.", hint: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Hizmet Bölgeleri/ });
    await expect(trigger).toHaveAccessibleDescription("En az bir bölge seç.");
    await userEvent.click(trigger);
    const search = canvas.getByRole("combobox", { name: "Ara" });
    await expect(search).toHaveAttribute("aria-invalid", "true");
    await expect(search).toHaveAccessibleDescription("En az bir bölge seç.");
    await userEvent.type(search, "ankara");
    await expect(canvas.getByText("Eşleşen seçenek yok")).toBeVisible();
    await expect(canvas.queryByRole("option")).not.toBeInTheDocument();
  },
};

export const RemoveByKeyboard: Story = {
  tags: ["!autodocs"],
  name: "Klavyeyle Çip Kaldırma",
  args: { defaultValue: ["kadikoy", "sisli"], hint: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Şişli seçimini kaldır" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Kadıköy seçimini kaldır" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const trigger = canvas.getByRole("button", { name: /Hizmet Bölgeleri/ });
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const OpenList: Story = {
  name: "Liste Açık",
  tags: ["!autodocs"],
  args: { defaultValue: ["kadikoy", "besiktas"], options: [0, 1, 2, 5, 6].map((i) => DISTRICTS[i]!) },
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="h-[23rem] w-[min(100vw-2rem,22rem)]">
      <MultiSelect {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Hizmet Bölgeleri/ }));
    await expect(canvas.getByRole("listbox", { name: "Hizmet Bölgeleri" })).toBeInTheDocument();
  },
};
