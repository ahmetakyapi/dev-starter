import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { MultiAgentChatScreen, STARTERS, REPLIES } from "./_multi-agent-chat";

const meta = {
  title: "Ekranlar/Çoklu Asistan Sohbeti",
  id: "multi-agent-chat",
  component: MultiAgentChatScreen,
  tags: ["autodocs"],
  parameters: {
    // a11y TODO (Akan yanıt animasyonu ortasında ölçülüyor): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Birkaç ajanlı çalışma sohbeti: her ajan kendi adıyla yazar, mesaj tek ajana ya da hepsine gider.\n\nBileşenler: `app-shell`, `chat-thread`, `chat-composer`, `agent-plan`, `avatar`.",
      },
      story: { inline: false, height: "48rem" },
    },
  },
  args: { start: "empty" },
  argTypes: { start: { control: "inline-radio", options: ["empty", "conversation"] } },
} satisfies Meta<typeof MultiAgentChatScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmptyState: Story = { name: "Boş Durum" };

export const Conversation: Story = { name: "Konuşma", args: { start: "conversation" } };

export const Interactive: Story = {
  name: "Etkileşimli",
  parameters: { docs: { description: { story: "Bir öneriye tıkla: ajanlar sırayla yazar; Kime ile tek ajan seçilebilir." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Pazarlama" }));
    await userEvent.click(canvas.getByRole("button", { name: STARTERS[0] }));
    const log = await canvas.findByRole("log");
    await expect(within(log).getByText(STARTERS[0])).toBeInTheDocument();
    // Mesaj solarak girer: önce DOM'da, sonra görünür.
    const reply = await within(log).findByText(REPLIES.pazarlama, {}, { timeout: 4000 });
    await waitFor(() => expect(reply).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Çıkış Yap" }));
    const ask = within(await screen.findByRole("dialog", { name: "Çıkış Yapılsın mı?" }));
    await userEvent.click(ask.getByRole("button", { name: "Vazgeç" }));
  },
};
