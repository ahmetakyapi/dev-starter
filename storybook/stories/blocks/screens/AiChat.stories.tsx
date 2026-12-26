import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AiChatScreen } from "./_ai-chat";
import { testOnly } from "../../_lib/testOnly";

const meta = {
  title: "Ekranlar/Yapay Zeka Sohbeti",
  id: "ai-chat",
  component: AiChatScreen,
  tags: ["autodocs"],
  parameters: {
    // a11y TODO (Akan yanıt animasyonu ortasında ölçülüyor): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Ajan sohbeti: planlı yanıt, akan metin ve Durdur.\n\nBileşenler: `app-shell`, `chat-thread`, `chat-composer`, `agent-plan`.",
      },
      story: { inline: false, height: "48rem" },
    },
  },
  args: { start: "plan", livePlan: false },
  argTypes: { start: { control: "inline-radio", options: ["empty", "plan", "done"] } },
} satisfies Meta<typeof AiChatScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AgentWorking: Story = { name: "Ajan Çalışıyor" };

export const Interactive: Story = {
  name: "Etkileşimli",
  args: { livePlan: true },
  parameters: {
    docs: { description: { story: "Plan kendiliğinden ilerler, bitince özet gelir. Bir mesaj yaz ve gönder: sahte yanıt akar, Durdur ile kesilir." } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Mesaj"), "Kargo gecikmesini en üste al{Enter}");
    const log = canvas.getByRole("log");
    await expect(within(log).getByText("Kargo gecikmesini en üste al")).toBeInTheDocument();
    const reply = await within(log).findByText(/^Not aldım\./, {}, { timeout: 4000 });
    await waitFor(() => expect(reply).toBeVisible());
  },
};

export const EmptyChat: Story = {
  name: "Boş Sohbet",
  args: { start: "empty" },
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Bugün Ne Yapalım?" })).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Öneriler" })).toBeVisible();
    await userEvent.click(canvas.getByRole("link", { name: "Raporlar" }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Raporlar" })).toBeInTheDocument();
  }),
};

export const ReportReady: Story = { name: "Rapor Hazır", args: { start: "done" } };
