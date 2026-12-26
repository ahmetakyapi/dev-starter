import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { SignaturePad } from "@/components/ui/signature-pad";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Form/İmza Alanı",
  id: "signature-pad",
  component: SignaturePad,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Teslim tutanağı, sözleşme onayı, fatura imzası. Parmakla, kalemle ya da fareyle çizilir; klavye ve ekran okuyucu kullanıcısı aynı işi “Yazarak” yoluyla yapar. Değer SVG (boyuttan bağımsız, `currentColor`): belgede siyah, ekranda temanın metin rengi. Tema değişince ya da kutu boyutlanınca imza noktalardan yeniden çizilir. Geri Al son çizgiyi, Temizle hepsini siler.",
      },
    },
  },
  args: { label: "Teslim Alan İmzası", name: "imza", onValueChange: fn() },
  render: (args) => (
    <Frame width="md">
      <SignaturePad {...args} />
    </Frame>
  ),
} satisfies Meta<typeof SignaturePad>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Çizerek",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const pad = canvas.getByRole("img", { name: /çizim alanı/ });
    const r = pad.getBoundingClientRect();
    fireEvent.pointerDown(pad, { clientX: r.left + 40, clientY: r.top + 60, pointerId: 1 });
    for (let i = 1; i <= 8; i++) fireEvent.pointerMove(pad, { clientX: r.left + 40 + i * 18, clientY: r.top + 60 + Math.sin(i) * 14, pointerId: 1 });
    fireEvent.pointerUp(pad, { pointerId: 1 });
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ kind: "drawn" }));
    const hidden = canvasElement.querySelector<HTMLInputElement>('input[name="imza"]');
    await expect(hidden?.value).toContain("<svg");
    await userEvent.click(canvas.getByRole("button", { name: "İmzayı Temizle" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
  }),
};

export const Typed: Story = {
  tags: ["!autodocs"],
  name: "Yazarak",
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yazarak" }));
    await userEvent.type(canvas.getByLabelText("Adın ve soyadın"), "Deniz Akın");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ kind: "typed", name: "Deniz Akın" });
    await expect(canvasElement.querySelector<HTMLInputElement>('input[name="imza-kind"]')?.value).toBe("typed");
  },
};

/** Sekme değişince tuval yeniden kurulur: çizilen imza geri dönünce ekranda da durur. */
export const KeepsDrawing: Story = {
  tags: ["!autodocs"],
  name: "Sekme Değişince",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pad = () => canvas.getByRole<HTMLCanvasElement>("img", { name: /çizim alanı/ });
    const inked = () => {
      const c = pad();
      return c.getContext("2d")?.getImageData(0, 0, c.width, c.height).data.some((v) => v > 0) ?? false;
    };
    const r = pad().getBoundingClientRect();
    fireEvent.pointerDown(pad(), { clientX: r.left + 40, clientY: r.top + 60, pointerId: 1 });
    fireEvent.pointerMove(pad(), { clientX: r.left + 140, clientY: r.top + 80, pointerId: 1 });
    fireEvent.pointerUp(pad(), { pointerId: 1 });
    await waitFor(() => expect(inked()).toBe(true));
    await userEvent.click(canvas.getByRole("button", { name: "Yazarak" }));
    await userEvent.click(canvas.getByRole("button", { name: "Çizerek" }));
    await waitFor(() => expect(inked()).toBe(true));
  },
};

export const Short: Story = {
  name: "Kısa Alan",
  args: { height: 110, label: "Paraf" },
};
