import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { RuledFeatures } from "./_ruled-features";

const meta = {
  title: "Ekranlar/Çizgili Özellikler",
  id: "sample-ruled-features",
  component: RuledFeatures,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <main className="min-h-dvh bg-page text-body">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Kartsız özellik bölümü: hücreleri yalnız 1 px çizgi ve 2:1 ile 1:1 oranı ayırır; her hücrede çalışan küçük bir sahne var.\n\nBileşenler: `status-icon`, `switch`, `checkbox`, `digit-roll`, `sortable-list`, `Button`." } },
  },
} satisfies Meta<typeof RuledFeatures>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("switch", { name: "Yola Çıkınca Haber Ver" }));
    await expect(canvas.getByText("Müşteriye mesaj gitmeyecek.")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("checkbox", { name: /Tesisat Yıkama/ }));
    await waitFor(() => expect(canvas.getByText("₺2.850", { selector: ".sr-only" })).toBeInTheDocument());

    // Finishing a job leaves its price with that customer; the next one opens their own quote.
    await userEvent.click(canvas.getByRole("switch", { name: "Yola Çıkınca Haber Ver" }));
    await userEvent.click(canvas.getByRole("button", { name: /Durum, Çınar Apartmanı/ }));
    await userEvent.click(await within(canvasElement.ownerDocument.body).findByRole("option", { name: /Bitti|Tamamlandı/ }));
    await waitFor(() => expect(canvas.getByText("₺2.000", { selector: ".sr-only" })).toBeInTheDocument());
    const row = canvas.getByText("Çınar Apartmanı", { selector: "li span" }).closest("li")!;
    await expect(within(row).getByText("₺2.850")).toBeInTheDocument();
    await expect(canvas.getByText(/Sıradaki durak sensin/)).toBeInTheDocument();
    await expect(canvas.queryByText(/yola çıktı/)).toBeNull();
  },
};
