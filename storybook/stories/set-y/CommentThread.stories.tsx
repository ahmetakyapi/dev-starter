import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import type { MentionPerson } from "@/components/ui/mention-textarea";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const PEOPLE: readonly MentionPerson[] = [
  { id: "ayse", name: "Ayşe Yılmaz", hint: "Tasarım" },
  { id: "deniz", name: "Deniz Kara", hint: "Üretim" },
];
const COMMENTS: readonly ThreadComment[] = [
  {
    id: "c1",
    author: { name: "Ayşe Yılmaz" },
    time: "2 saat önce",
    body: "Etiketin alt satırı kesimde kayboluyor. @Deniz Kara bıçak payını kontrol eder misin?",
    replies: [{ id: "c2", author: { name: "Deniz Kara" }, time: "1 saat önce", body: "Pay 3 mm olmalı, yeni örnek yarın elimizde." }],
  },
];

const meta = {
  title: "Bileşenler/Veri ve Listeler/Yorum Dizisi",
  id: "comment-thread",
  component: CommentThread,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Bir şeye bağlı tartışma: tasarım, görev, sipariş satırı. Yanıt tek kat iner; “Çözüldü” basılı durumlu bir anahtar, basılıyken yorumlar kaldırılır. Gönderim düşerse yazılan metin durur. ⌘/Ctrl + Enter gönderir, yanıtlarken Escape yanıttan çıkar.",
      },
    },
  },
  args: { title: "Ambalaj Etiketi", people: PEOPLE, comments: COMMENTS, onSend: fn() },
  render: function Render(args) {
    const [comments, setComments] = useState(args.comments);
    const [resolved, setResolved] = useState(false);
    return (
      <Frame>
        <CommentThread
          {...args}
          comments={comments}
          resolved={resolved}
          onResolvedChange={setResolved}
          onSend={async (body, detail) => {
            await args.onSend(body, detail);
            const next: ThreadComment = { id: `c${Date.now()}`, author: { name: "İpek Demir" }, time: "şimdi", body };
            setComments((all) => (detail.replyTo ? all.map((c) => (c.id === detail.replyTo ? { ...c, replies: [...(c.replies ?? []), next] } : c)) : [...all, next]));
          }}
        />
      </Frame>
    );
  },
} satisfies Meta<typeof CommentThread>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Deniz Kara adlı kişiyi yanıtla" }));
    const reply = canvas.getByLabelText("Deniz Kara için Yanıt");
    await expect(reply).toHaveFocus();
    await userEvent.type(reply, "Harika, bekliyoruz.");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    // Yanıtın yanıtı dizinin başına bağlanır: tek kat.
    await expect(args.onSend).toHaveBeenCalledWith("Harika, bekliyoruz.", { mentionedIds: [], replyTo: "c1" });
    await waitFor(() => expect(canvas.getAllByRole("article")).toHaveLength(3));
    const resolved = canvas.getByRole("button", { name: "Çözüldü" });
    await userEvent.click(resolved);
    await expect(resolved).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.queryAllByRole("article")).toHaveLength(0);
    await userEvent.click(resolved);
    await expect(canvas.getAllByRole("article")).toHaveLength(3);
  }),
};

export const Fails: Story = {
  name: "Gönderilemedi",
  args: { onSend: fn(() => Promise.reject(new Error("ağ"))) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Yorum Ekle");
    await userEvent.type(field, "Yazdığım kaybolmasın");
    await userEvent.click(canvas.getByRole("button", { name: "Yorumu Gönder" }));
    await waitFor(() => expect(field).toBeInvalid());
    await expect(field).toHaveValue("Yazdığım kaybolmasın");
  },
};

export const Empty: Story = {
  name: "Boş",
  args: { comments: [] },
};
