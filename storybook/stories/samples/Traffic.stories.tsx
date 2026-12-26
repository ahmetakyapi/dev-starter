import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { TrafficPage } from "./_traffic";

const meta = {
  title: "Ekranlar/Trafik Raporu",
  id: "sample-traffic",
  component: TrafficPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Ziyaretin nereden geldiğini tek sayfada süzerek okuyan rapor: ölçü sekmeleri ve grafik tek kutuda, altında iki kırılım paneli. Satıra basınca bütün sayfa süzülür. Veriler örnektir ve tek veri kümesinden hesaplanır.\n\nBileşenler: `app-shell`, `metric-tabs`, `area-chart`, `bar-list`, `tabs`, `date-range-presets`, `active-filters`, `banner-alert`, `empty-state`, `spot-art`, `skeleton`.",
      },
    },
  },
} satisfies Meta<typeof TrafficPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };
export const Filtered: Story = { name: "Süzülmüş", args: { initialFilters: { source: "Arama Motoru", device: "Telefon" } } };
export const PanelLoading: Story = { name: "Panel Yükleniyor", args: { panelState: "loading" } };
export const PanelError: Story = { name: "Panel Hatası", args: { panelState: "error" } };
export const NoData: Story = {
  name: "Veri Yok",
  args: { initialRange: { kind: "custom", start: new Date(2026, 4, 1), end: new Date(2026, 4, 14) } },
};

const digits = (text: string | null | undefined) => Number((text ?? "").replace(/\D/g, ""));

/** The selected metric tab and the sum of a complete breakdown must be the same number. */
async function expectAddsUp(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const tab = canvas.getByRole("tab", { name: /^Ziyaretçi/ });
  const total = digits(tab.querySelector(".text-title")?.textContent);
  const rows = within(canvas.getByRole("list", { name: "Kaynak: Ziyaretçi" })).getAllByRole("listitem");
  const sum = rows.reduce((n, row) => n + digits(row.querySelector(".font-semibold.text-strong")?.textContent), 0);
  await expect(total).toBeGreaterThan(0);
  await expect(sum).toBe(total);
  return total;
}

export const Interaction: Story = {
  name: "Etkileşim",
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const month = await expectAddsUp(canvasElement);

    // An event on the timeline marks its days.
    const event = canvas.getByRole("button", { name: "Bahçe Dergisinde Haber" });
    await userEvent.click(event);
    await expect(event).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText(/dönem ortalamasının/)).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("link", { name: /Doğrudan/ }));
    await expect(canvas.getByRole("group", { name: "Etkin Süzgeçler" })).toHaveTextContent("Doğrudan");
    const direct = await expectAddsUp(canvasElement);
    await expect(direct).toBeLessThan(month);

    await userEvent.click(canvas.getByRole("button", { name: /Kaldır: Kaynak/ }));
    await expect(await expectAddsUp(canvasElement)).toBe(month);

    await userEvent.click(canvas.getByRole("button", { name: /Dönem/ }));
    await userEvent.click(await within(document.body).findByRole("radio", { name: "Son 7 Gün" }));
    await expect(await expectAddsUp(canvasElement)).toBeLessThan(month);
  },
};
