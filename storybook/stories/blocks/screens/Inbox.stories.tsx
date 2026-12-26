import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { InboxScreen, TICKETS, WIDE } from "./_inbox";

const meta = {
  title: "Ekranlar/Gelen Kutusu",
  id: "inbox-page",
  component: InboxScreen,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Destek gelen kutusu: süzülen liste, seçili talebin ayrıntısı ve asistan önerisi.\n\nBileşenler: `app-shell`, `notification-center`, `sheet`, `badge`.",
      },
      story: { inline: false, height: "52rem" },
    },
  },
  args: { initialSelected: TICKETS[0].id },
  argTypes: { initialSelected: { control: "select", options: TICKETS.map((t) => t.id) } },
} satisfies Meta<typeof InboxScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const Filtering: Story = {
  name: "Filtreleme ve Seçim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Bana Atanan" }));
    const list = canvas.getByRole("region", { name: "Talepler" });
    await waitFor(() => expect(within(list).getByText("3 talep")).toBeVisible());
    await expect(within(list).queryByText("İadem Onaylandı ama Hesabıma Geçmedi")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Ertele" }));
    await expect(await canvas.findByText(/yarın 09:00'a ertelendi/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    // A double press closes one ticket, not the one that takes its place too.
    await new Promise((done) => setTimeout(done, 600));
    await userEvent.click(canvas.getByRole("radio", { name: "Tümü" }));
    const total = Number.parseInt(within(list).getByText(/^\d+ talep$/).textContent ?? "", 10);
    // Two presses, each on the button that is there then: a dblClick would send both to the first one.
    for (let press = 0; press < 2; press++) await userEvent.click(canvas.getByRole("button", { name: "Arşivle" }));
    await waitFor(() => expect(within(list).getByText(`${total - 1} talep`)).toBeVisible());
    // A half-written reply is still there after a look at another ticket.
    if (!window.matchMedia(WIDE).matches) return;
    const rows = within(list).getAllByRole("button", { name: /Öztürk|Arslan/ });
    await userEvent.click(rows[0]);
    await userEvent.type(canvas.getByRole("textbox", { name: /için Yanıt$/ }), "Yarım kalan yanıt");
    await userEvent.click(rows[1]);
    await expect(canvas.getByRole("textbox", { name: /için Yanıt$/ })).toHaveValue("");
    await userEvent.click(rows[0]);
    await expect(canvas.getByRole("textbox", { name: /için Yanıt$/ })).toHaveValue("Yarım kalan yanıt");
  },
};

export const NotificationsOpen: Story = {
  name: "Bildirim Merkezi Açık",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Bildirimler, 3 okunmamış/ }));
    const popup = await within(document.body).findByRole("dialog", { name: /Bildirimler/ });
    await waitFor(() => expect(within(popup).getByText("Mert Aksoy Talebi Sana Atadı")).toBeVisible());
  },
};

export const MobileDetail: Story = {
  name: "Telefonda Ayrıntı",
  parameters: { docs: { description: { story: "Telefon genişliğinde talebe dokununca ayrıntı alttan açılan çekmecede. Masaüstünde ayrıntı zaten sağda." } } },
  play: async ({ canvasElement }) => {
    if (window.matchMedia(WIDE).matches) return;
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Ayşe Demir/ }));
    const sheet = await within(document.body).findByRole("dialog", { name: "T-4818" });
    await waitFor(() => expect(within(sheet).getByRole("heading", { name: "İadem Onaylandı ama Hesabıma Geçmedi" })).toBeVisible());
  },
};
