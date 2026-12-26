import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { OnayKuyrugu } from "./_approval";
import { testOnly } from "../_lib/testOnly";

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
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: /Onaylar/ })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: /Seçilenleri Onayla/ })).toBeNull();
    // The other places are real pages, and the rules dialog drives the queue filter.
    await userEvent.click(canvas.getByRole("link", { name: /Kartlar/ }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Kartlar" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("link", { name: /Onaylar/ }));
    await userEvent.click(await canvas.findByRole("button", { name: "Onay Kuralları" }));
    const rules = within(await screen.findByRole("dialog", { name: "Onay Kuralları" }));
    await userEvent.clear(rules.getByRole("spinbutton", { name: /Büyük Talep/ }));
    await userEvent.type(rules.getByRole("spinbutton", { name: /Büyük Talep/ }), "10000");
    await userEvent.click(rules.getByRole("button", { name: "Kuralları Kaydet" }));
    await expect(await canvas.findByRole("radio", { name: /₺10\.000 Üstü/ })).toBeInTheDocument();
  }),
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
    // A request that fits the budget cannot be rejected for breaking it.
    await expect(body.queryByText("Takım Bütçesini Aşıyor")).toBeNull();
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
