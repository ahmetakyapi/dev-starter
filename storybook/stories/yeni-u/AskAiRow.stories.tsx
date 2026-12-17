import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { AskAiRow, askPrompt } from "@/components/ui/ask-ai-row";
import { Cell, Frame, Gallery } from "../_lib/Frame";

const meta = {
  title: "Bileşenler/Yapay Zeka/Asistana Sor",
  id: "ask-ai-row",
  component: AskAiRow,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "\"X hakkında sor\" etiketi ve asistan bağlantıları: her biri ürün hakkında hazır bir soruyu, sitenin adresini kaynak göstererek yeni sekmede açar. Alt bilginin marka sütununda ya da SSS'nin sonunda. Soruya kişisel veri girmez; adresler arayüz davranışıdır, yayından önce bir kez tıkla.",
      },
    },
  },
  args: { subject: "Kıyı Kahve", url: "https://example.com" },
  render: (args) => (
    <Frame>
      <AskAiRow {...args} />
    </Frame>
  ),
} satisfies Meta<typeof AskAiRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Alt Bilgide",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Kıyı Kahve hakkında sor" });
    const links = within(list).getAllByRole("link");
    await expect(links).toHaveLength(3);
    for (const link of links) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await expect(canvas.getByRole("link", { name: "ChatGPT'de Kıyı Kahve hakkında sor, yeni sekmede açılır" })).toHaveAttribute(
      "href",
      `https://chatgpt.com/?q=${encodeURIComponent(askPrompt("Kıyı Kahve", "https://example.com"))}`,
    );
  },
};

export const Variants: Story = {
  name: "Kullanımlar",
  parameters: { layout: "padded" },
  render: () => (
    <Gallery cols={2}>
      <Cell label="dört asistan">
        <AskAiRow subject="Pusula" assistants={["chatgpt", "claude", "perplexity", "grok"]} />
      </Cell>
      <Cell label="kendi sorun ve etiketin">
        <AskAiRow subject="Pusula" label="Bir asistana danış" prompt="Pusula ile Kargo entegrasyonu nasıl kurulur?" assistants={["claude", "perplexity"]} />
      </Cell>
    </Gallery>
  ),
};
