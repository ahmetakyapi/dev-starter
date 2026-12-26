import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { OnayKuyrugu } from "./_approval";

const meta = {
  title: "Ekranlar/Onay Kuyruğu",
  id: "sample-approvals",
  component: OnayKuyrugu,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Harcama taleplerini bütçe ve politika bağlamıyla onaylayan kuyruk; seçili talebin etkisi sağda.\n\nBileşenler: `app-shell`, `impact-bar`, `policy-checks`, `timeline`, `status-icon`, `dialog`, `toast`.",
      },
    },
  },
  args: { initialTab: "tumu" },
  argTypes: { initialTab: { control: "inline-radio", options: ["tumu", "asan", "buyuk"] } },
} satisfies Meta<typeof OnayKuyrugu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Onaylar/ })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /Seçilenleri Onayla/ })).toBeNull();
  },
};

export const SuresiAsan: Story = {
  name: "Süresi Aşan",
  args: { initialTab: "asan" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("button", { name: /Müşteri İlişkileri/ })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /Webinar/ })).toBeNull();
  },
};

export const RedDialog: Story = {
  name: "Reddet İletişim Kutusu",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Reddet" }));
    const body = within(document.body);
    await expect(await body.findByRole("dialog", { name: "Talebi Reddet" })).toBeInTheDocument();
    await expect(body.getByText("Önerilen")).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  name: "Etkileşim",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Onaylar/ })).toBeInTheDocument();
    // Tek birincil eylem kararın yanında; toplu onay ancak seçim yapılınca görünür.
    await expect(canvas.queryByRole("button", { name: /Seçilenleri Onayla/ })).toBeNull();
    await userEvent.click(canvas.getByRole("checkbox", { name: /Seç: Webinar/ }));
    await expect(canvas.getByRole("button", { name: /Seçilenleri Onayla/ })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Webinar Eklentisi" }));
    await userEvent.click(canvas.getByRole("button", { name: "Onayla" }));
    await waitFor(() => expect(canvas.queryByRole("button", { name: "Webinar Eklentisi" })).toBeNull());
    // Karardan sonra sıradaki talep açılır.
    await expect(canvas.getByRole("button", { name: "Onayla" })).toBeInTheDocument();
    (document.activeElement as HTMLElement | null)?.blur();
  },
};
