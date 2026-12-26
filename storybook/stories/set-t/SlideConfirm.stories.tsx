import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { SlideConfirm } from "@/components/ui/slide-confirm";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Butonlar/Kaydırarak Onayla",
  id: "slide-confirm",
  component: SlideConfirm,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Tutamak izin sonuna kadar sürüklenince onaylar; erken bırakılırsa yayla başa döner, iz dolarak ilerlemeyi gösterir. Onaydan sonra kilitlenir (sıfırlamak için `key` değiştir). Klavye eşdeğeri `role=\"slider\"`: Sağ/Sol ok ilerletir, End onaylar, odak ayrılırsa başa döner. Satır içi ve tekrar kullanılabilen diyalogsuz onay için `hold-button`.",
      },
    },
  },
  args: {
    label: "Ödemek için Kaydır",
    confirmedLabel: "Ödeme Gönderildi",
    onConfirm: fn(),
  },
  render: (args) => (
    <div className="mx-auto w-[min(100vw-2rem,22rem)]">
      <SlideConfirm {...args} />
    </div>
  ),
} satisfies Meta<typeof SlideConfirm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider", { name: "Ödemek için Kaydır" });
    await expect(slider).toHaveAttribute("aria-valuenow", "0");

    slider.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(slider).toHaveAttribute("aria-valuenow", "20");
    await expect(slider).toHaveAttribute("aria-valuetext", "Yüzde 20");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(slider).toHaveAttribute("aria-valuenow", "10");
    await expect(args.onConfirm).not.toHaveBeenCalled();

    await userEvent.keyboard("{End}");
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await expect(slider).toHaveAttribute("aria-valuenow", "100");
    await expect(slider).toHaveAttribute("aria-valuetext", "Ödeme Gönderildi");
    await expect(slider).toHaveAttribute("aria-readonly", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("Ödeme Gönderildi");

    // Kilitli: tuşlar artık bir şey yapmaz.
    await userEvent.keyboard("{Home}{End}");
    await expect(slider).toHaveAttribute("aria-valuenow", "100");
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
  }),
};

export const Drag: Story = {
  name: "Sürükleme ve Erken Bırakma",
  args: { label: "Teslimatı Onaylamak için Kaydır", confirmedLabel: "Teslimat Onaylandı" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider");
    const track = slider.parentElement as HTMLElement;
    const travel = track.clientWidth - slider.offsetWidth - slider.offsetLeft * 2;
    const box = slider.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;

    // Yarıda bırak: onay yok, tutamak başa döner.
    await fireEvent.pointerDown(slider, { button: 0, pointerId: 1, clientX: x, clientY: y });
    await fireEvent.pointerMove(window, { pointerId: 1, clientX: x + travel * 0.5, clientY: y });
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "50"));
    await fireEvent.pointerUp(window, { pointerId: 1, clientX: x + travel * 0.5, clientY: y });
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "0"));
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(Math.round(slider.getBoundingClientRect().left)).toBe(Math.round(box.left)));

    // Sona kadar: onay, tutamak sonda kilitli.
    await fireEvent.pointerDown(slider, { button: 0, pointerId: 1, clientX: x, clientY: y });
    await fireEvent.pointerMove(window, { pointerId: 1, clientX: x + travel + 40, clientY: y });
    await fireEvent.pointerUp(window, { pointerId: 1, clientX: x + travel + 40, clientY: y });
    await waitFor(() => expect(args.onConfirm).toHaveBeenCalledTimes(1));
    await expect(canvas.getByRole("status")).toHaveTextContent("Teslimat Onaylandı");
    await waitFor(() => expect(Math.round(slider.getBoundingClientRect().left - box.left)).toBe(Math.round(travel)));
  },
};

export const Disabled: Story = {
  name: "Devre Dışı",
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider");
    await expect(slider).toHaveAttribute("aria-disabled", "true");
    await expect(slider).toHaveAttribute("tabindex", "-1");
    const box = slider.getBoundingClientRect();
    await fireEvent.pointerDown(slider, { button: 0, pointerId: 1, clientX: box.left + 10, clientY: box.top + 10 });
    await fireEvent.pointerMove(window, { pointerId: 1, clientX: box.left + 900, clientY: box.top + 10 });
    await fireEvent.pointerUp(window, { pointerId: 1, clientX: box.left + 900, clientY: box.top + 10 });
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await expect(slider).toHaveAttribute("aria-valuenow", "0");
  },
};
