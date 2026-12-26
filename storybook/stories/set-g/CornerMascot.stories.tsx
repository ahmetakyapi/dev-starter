import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { CornerMascot } from "@/components/ui/corner-mascot";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Gezinme/Köşe Maskotu",
  id: "corner-mascot",
  component: CornerMascot,
  tags: ["autodocs", "yeni"],
  parameters: {
    // a11y TODO (Maskot balonu geçiş ortasında ölçülüyor): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    docs: {
      story: { inline: false, height: "420px" },
      description: {
        component:
          "Sağ altta duran, gözleri imleci izleyen ve ara sıra göz kırpan küçük yüz; dokununca kısa bir balon konuşur (`role=\"status\"`). Kişiliği olan tanıtım sayfası için; uygulama içinde, formda ve ödemede kullanma. Göz takibi yalnız ince işaretçide ve hareketi azaltmayanda.",
      },
    },
  },
  args: { messages: ["Merhaba!", "Fiyat aşağıda, tek seferlik.", "Demoyu denedin mi?"] },
  render: (args) => (
    <div className="min-h-[420px] bg-page p-8">
      <p className="max-w-md text-read text-soft">İmleci sayfada gezdir: gözler takip eder. Maskota dokun: konuşur.</p>
      <CornerMascot {...args} />
    </div>
  ),
} satisfies Meta<typeof CornerMascot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Maskota merhaba de" }));
    await expect(await canvas.findByText("Merhaba!")).toBeInTheDocument();
  }),
};

export const InUse: Story = {
  name: "Fiyat Kartının Köşesinde",
  parameters: { layout: "centered" },
  args: { greetOnMount: true, messages: ["Tek seferlik, abonelik yok.", "Demoyu denedin mi?", "Merhaba!"] },
  // The transform makes this box the frame of the fixed mascot.
  render: (args) => (
    <div className="h-64 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-xl bg-overlay p-5 shadow-raised [transform:translateZ(0)]">
      <p className="text-small font-medium text-muted">Ömür Boyu Lisans</p>
      <p className="mt-1 text-display font-semibold tracking-tight text-strong">₺899</p>
      <p className="mt-1 max-w-44 text-small text-body">Güncellemeler dahil, tek ödeme.</p>
      <CornerMascot {...args} />
    </div>
  ),
  // Speaks on its own: nothing is clicked.
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("Tek seferlik, abonelik yok.")).toBeInTheDocument();
  },
};
