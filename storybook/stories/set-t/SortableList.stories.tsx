import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { SortableList, type SortableItem } from "@/components/ui/sortable-list";
import { testOnly } from "../_lib/testOnly";

type Section = SortableItem & { note: string };

const SECTIONS: Section[] = [
  { id: "rapor", label: "Rapor", note: "Aylık gelir ve gider özeti" },
  { id: "gorevler", label: "Görevler", note: "Bugün biten 4 iş" },
  { id: "takvim", label: "Takvim", note: "Haftanın toplantıları" },
  { id: "notlar", label: "Notlar", note: "Son düzenlenen 3 not" },
];

const order = (root: HTMLElement) => within(root).getAllByRole("listitem").map((li) => li.textContent?.trim());

const meta = {
  title: "Bileşenler/Veri ve Listeler/Sürükle-Bırak Liste",
  id: "sortable-list",
  component: SortableList,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Tutamaçtan sürüklenerek yeniden dizilen kısa liste: sürüklenen satır imleci izler, ötekiler yayla yer açar. Klavyede tutamaç odaktayken Boşluk tutar, Yukarı/Aşağı taşır, Boşluk bırakır, Esc eski sıraya döndürür; her adım canlı bölgede okunur. Kontrollü (`items`) ya da kontrolsüz (`defaultItems`); `onReorder` bırakınca bir kez çağrılır. Kolonlar arası taşıma için `kanban-board`.",
      },
    },
  },
  args: {
    label: "Pano Bölümleri",
    defaultItems: SECTIONS,
    onReorder: fn(),
  },
  render: (args) => (
    <div className="mx-auto w-[min(100vw-2rem,24rem)]">
      <SortableList {...args} />
    </div>
  ),
} satisfies Meta<typeof SortableList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Pano Bölümleri" });
    const status = canvas.getByRole("status");
    await expect(order(list)).toEqual(["Rapor", "Görevler", "Takvim", "Notlar"]);

    const grip = canvas.getByRole("button", { name: "Sırala: Rapor" });
    grip.focus();
    await userEvent.keyboard(" ");
    await expect(grip).toHaveAttribute("aria-pressed", "true");
    await expect(status).toHaveTextContent("Rapor tutuldu, 1. sıra");

    await userEvent.keyboard("{ArrowDown}");
    await expect(status).toHaveTextContent("Rapor, 2. sıraya taşındı");
    await expect(order(list)).toEqual(["Görevler", "Rapor", "Takvim", "Notlar"]);
    // Odak DOM'da taşınan tutamaçta kalır.
    await waitFor(() => expect(canvas.getByRole("button", { name: "Sırala: Rapor" })).toHaveFocus());
    await expect(args.onReorder).not.toHaveBeenCalled();

    // Esc: taslak atılır, eski sıra döner.
    await userEvent.keyboard("{Escape}");
    await expect(order(list)).toEqual(["Rapor", "Görevler", "Takvim", "Notlar"]);
    await expect(status).toHaveTextContent("Sıralama iptal edildi");
    await expect(args.onReorder).not.toHaveBeenCalled();

    // Tut, iki adım indir, bırak: tek çağrı.
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.keyboard(" ");
    await expect(order(list)).toEqual(["Görevler", "Takvim", "Rapor", "Notlar"]);
    await expect(args.onReorder).toHaveBeenCalledTimes(1);
    await expect(args.onReorder).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: "rapor" })]),
      { id: "rapor", from: 0, to: 2 },
    );
    await expect(canvas.getByRole("button", { name: "Sırala: Rapor" })).toHaveAttribute("aria-pressed", "false");
  }),
};

export const Undoable: Story = {
  name: "Sürükleme ve Geri Al",
  args: { undoable: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Pano Bölümleri" });
    const rows = within(list).getAllByRole("listitem");
    const grip = canvas.getByRole("button", { name: "Sırala: Rapor" });
    const from = grip.getBoundingClientRect();
    const target = rows[2].getBoundingClientRect();
    const x = from.left + from.width / 2;
    const startY = from.top + from.height / 2;
    const endY = target.top + target.height / 2 + 4;

    await fireEvent.pointerDown(grip, { button: 0, pointerId: 1, clientX: x, clientY: startY });
    for (let i = 1; i <= 6; i++) {
      await fireEvent.pointerMove(window, { pointerId: 1, clientX: x, clientY: startY + ((endY - startY) * i) / 6 });
      // Taslak sıra bir sonraki adımdan önce çizilsin.
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    await fireEvent.pointerUp(window, { pointerId: 1, clientX: x, clientY: endY });

    await waitFor(() => expect(order(list)).toEqual(["Görevler", "Takvim", "Rapor", "Notlar"]));
    await expect(args.onReorder).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("Rapor, 3. sıraya taşındı");

    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(order(list)).toEqual(["Rapor", "Görevler", "Takvim", "Notlar"]);
    await expect(args.onReorder).toHaveBeenCalledTimes(2);
    await expect(canvas.queryByRole("button", { name: "Geri Al" })).not.toBeInTheDocument();
  },
};

function ControlledDemo() {
  const [items, setItems] = useState(SECTIONS);
  return (
    <div className="mx-auto grid w-[min(100vw-2rem,24rem)] gap-3">
      <SortableList
        label="Özet Sırası"
        items={items}
        onReorder={setItems}
        renderItem={(item, { index }) => (
          <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold text-strong">{item.label}</span>
              <span className="block truncate text-small text-muted">{item.note}</span>
            </span>
            <span className="text-small text-muted tabular-nums">{index + 1}</span>
          </span>
        )}
      />
      <p className="text-small text-body" data-testid="sira">
        {items.map((item) => item.label).join(" · ")}
      </p>
    </div>
  );
}

export const Controlled: Story = {
  name: "Kontrollü ve Özel Satır",
  render: () => <ControlledDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grip = canvas.getByRole("button", { name: "Sırala: Notlar" });
    grip.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{Home}");
    await userEvent.keyboard(" ");
    await expect(canvas.getByTestId("sira")).toHaveTextContent("Notlar · Rapor · Görevler · Takvim");
  },
};

function RemovableDemo() {
  const [items, setItems] = useState(SECTIONS);
  return (
    <div className="mx-auto grid w-[min(100vw-2rem,24rem)] gap-3">
      <SortableList label="Özet Sırası" items={items} onReorder={setItems} undoable />
      <button
        type="button"
        onClick={() => setItems((current) => current.filter((item) => item.id !== "gorevler"))}
        className="min-h-11 rounded-md border border-line px-4 text-base text-strong"
      >
        Görevler Bölümünü Kaldır
      </button>
    </div>
  );
}

export const UndoAfterRemoval: Story = {
  name: "Silmeden Sonra Geri Al",
  tags: ["!autodocs"],
  render: () => <RemovableDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Özet Sırası" });
    canvas.getByRole("button", { name: "Sırala: Takvim" }).focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{End}");
    await userEvent.keyboard(" ");
    await expect(order(list)).toEqual(["Rapor", "Görevler", "Notlar", "Takvim"]);
    await userEvent.click(canvas.getByRole("button", { name: "Görevler Bölümünü Kaldır" }));
    // Yalnız taşıma geri alınır; silinen bölüm geri gelmez, odak taşınan satırda kalır.
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(order(list)).toEqual(["Rapor", "Takvim", "Notlar"]);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Sırala: Takvim" })).toHaveFocus());
  },
};

export const FastDrop: Story = {
  name: "Hızlı Bırakış",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Pano Bölümleri" });
    const grip = canvas.getByRole("button", { name: "Sırala: Rapor" });
    const from = grip.getBoundingClientRect();
    const target = within(list).getAllByRole("listitem")[2].getBoundingClientRect();
    const at = { pointerId: 1, clientX: from.x + 10 };
    await fireEvent.pointerDown(grip, { ...at, button: 0, clientY: from.y + from.height / 2 });
    // Son hareket ile bırakış aynı görevde: arada çizim yok.
    const clientY = target.y + target.height / 2 + 4;
    window.dispatchEvent(new PointerEvent("pointermove", { ...at, clientY }));
    window.dispatchEvent(new PointerEvent("pointerup", { ...at, clientY }));
    await waitFor(() => expect(order(list)).toEqual(["Görevler", "Takvim", "Rapor", "Notlar"]));
  },
};
