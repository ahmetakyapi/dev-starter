import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { LARGE_TEAM, TEAM, TeamSection } from "./_team";

const meta = {
  title: "Ekranlar/Ekip",
  id: "sample-team",
  component: TeamSection,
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
    docs: { description: { component: "Sorumluluğa göre gruplu ekip: her konuda ne sorulacağı, başındaki kişi ve doğrudan adresi, altında diğerleri. Kişiler örnektir.\n\nBileşenler: `avatar`, `Button`." } },
  },
} satisfies Meta<typeof TeamSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const overflow = (element: HTMLElement) => element.scrollWidth - element.clientWidth;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const support = within(canvas.getByRole("region", { name: "Günlük Destek" }));
    await expect(support.getByRole("link", { name: "onur@ornek.example" })).toHaveAttribute("href", "mailto:onur@ornek.example?subject=G%C3%BCnl%C3%BCk%20Destek");
    await expect(within(support.getByRole("list")).getAllByRole("listitem")).toHaveLength(1);
    await expect(canvas.queryByRole("region", { name: "Fatura ve Sözleşme" })).toBeNull();
    await expect(canvas.queryByRole("navigation", { name: "Konular" })).toBeNull();
  },
};

export const OnePerson: Story = {
  name: "Tek Kişi",
  args: { people: [{ ...TEAM[0], title: "Kurucu", note: "Ürünü yazan da telefonu açan da o. Yazdığın her mesajı kendisi okuyor." }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Karşındaki Kişi" })).toBeInTheDocument();
    await expect(within(canvas.getByRole("list", { name: "Baktığı Konular" })).getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    await expect(canvas.getByRole("link", { name: "E-posta Gönder" })).toHaveAttribute("href", "mailto:defne@ornek.example?subject=Soru");
  },
};

export const LargeTeam: Story = {
  name: "Kalabalık Ekip",
  args: { people: LARGE_TEAM },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const index = within(canvas.getByRole("navigation", { name: "Konular" }));
    await expect(index.getAllByRole("link")).toHaveLength(4);
    await userEvent.click(index.getByRole("link", { name: "Fatura ve Sözleşme" }));
    await expect(canvas.getByRole("heading", { name: "Fatura ve Sözleşme" })).toHaveFocus();
  },
};

export const MissingPhotos: Story = {
  name: "Fotoğrafsız",
  args: { people: TEAM.map(({ photo: _photo, ...person }) => person) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll("img")).toHaveLength(0);
    await expect(canvas.getByText("DÇ")).toBeInTheDocument();
    await expect(canvas.getByText("OT")).toBeInTheDocument();
  },
};

export const LongText: Story = {
  name: "Uzun Ad ve Ünvan",
  args: {
    people: [
      { ...TEAM[0], name: "Abdurrahman Süleyman Karaosmanoğullarındanbüyükdere", title: "Kurumsal Müşteri Entegrasyonları ve Veri Taşıma Süreçleri Kıdemli Sorumlusu", email: "abdurrahman.suleyman.karaosmanogullarindan@ornek.example" },
      TEAM[1],
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(overflow(canvasElement.querySelector("section")!)).toBeLessThanOrEqual(0);
  },
};
