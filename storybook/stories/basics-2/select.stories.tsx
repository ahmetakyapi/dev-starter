import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { CITIES } from "./_data";
import { testOnly } from "../_lib/testOnly";

const ITEMS = CITIES.slice(0, 9);

const meta = {
  title: "Bileşenler/Form/Açılır Liste (Select)",
  id: "select",
  component: Select,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "5-15 seçenekten biri, yer dar; daha azında radyo grubu, aranacaksa aranır seçim. Base UI listbox kalıbı: ok tuşları, harf yazarak atlama, Escape ile kapanma, gizli yerel giriş sayesinde form gönderimi. Basit form alanında yerel `<select>` hâlâ doğru seçim.",
      },
    },
  },
  args: {
    label: "Teslimat Şehri",
    items: ITEMS,
    defaultValue: "izmir",
    placeholder: "Şehir seç",
    hideLabel: false,
    disabled: false,
    required: false,
  },
  argTypes: { items: { control: false } },
  decorators: [
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : (
      <Frame width="sm">
        <Story />
      </Frame>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("combobox"));
    await userEvent.click(await body.findByRole("option", { name: "Bursa" }, { timeout: 5000 }));
    await expect(canvas.getByRole("combobox")).toHaveTextContent("Bursa");
  }),
};

export const Empty: Story = { name: "Seçimsiz", args: { defaultValue: null } };

export const Disabled: Story = { name: "Devre Dışı", args: { disabled: true } };

export const DisabledOption: Story = {
  tags: ["!autodocs"],
  name: "Devre Dışı Seçenek",
  args: { items: ITEMS.map((c) => (c.value === "ankara" ? { ...c, disabled: true } : c)), defaultValue: null },
};

export const AllVariants: Story = {
  name: "Bütün Varyantlar",
  parameters: { bare: true },
  render: () => (
    <Gallery cols={3}>
      <Cell label="Seçili">
        <Select label="Teslimat Şehri" items={ITEMS} defaultValue="izmir" className="w-full" />
      </Cell>
      <Cell label="Seçimsiz, Yer Tutucu">
        <Select label="Fatura Şehri" items={ITEMS} placeholder="Şehir seç" className="w-full" />
      </Cell>
      <Cell label="Devre Dışı">
        <Select label="Depo" items={ITEMS} defaultValue="bursa" disabled className="w-full" />
      </Cell>
    </Gallery>
  ),
};

function InDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Teslimatı Düzenle</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Teslimat Şehri" description="Listeyi pencerenin içinden aç.">
        <Select label="Şehir" items={ITEMS} defaultValue="izmir" className="w-full" />
      </Dialog>
    </>
  );
}

export const InsideDialog: Story = {
  name: "Pencere İçinde",
  parameters: { bare: true },
  tags: ["!autodocs"],
  render: () => (
    <Frame width="sm" className="min-h-80">
      <InDialog />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Teslimatı Düzenle" }));
    const dialog = await screen.findByRole("dialog", { name: "Teslimat Şehri" });
    await userEvent.click(within(dialog).getByRole("combobox"));
    // Liste üst katmandaki <dialog>un içine taşınır: pencerenin ARKASINDA kalmaz.
    const option = await screen.findByRole("option", { name: "Bursa" });
    await expect(dialog.contains(option)).toBe(true);
    await userEvent.click(option);
    await waitFor(() => expect(within(dialog).getByRole("combobox")).toHaveTextContent("Bursa"));
  },
};
