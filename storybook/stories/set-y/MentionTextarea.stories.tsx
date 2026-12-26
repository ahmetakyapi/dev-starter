import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea";
import { useLocalArgs } from "../_lib/useLocalArgs";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const PEOPLE: readonly MentionPerson[] = [
  { id: "ayse", name: "Ayşe Yılmaz", hint: "Tasarım" },
  { id: "deniz", name: "Deniz Kara", hint: "Üretim" },
  { id: "ipek", name: "İpek Demir", hint: "Satış" },
];

const meta = {
  title: "Bileşenler/Form/Anmalı Metin Alanı",
  id: "mention-textarea",
  component: MentionTextarea,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "“@” yazınca imlecin altında kişi önerir. Değer düz metin; anılan kimlikler ikinci değerde gelir ve `MentionText` aynı işareti çizer. ↑ ↓ gezer, Enter ya da Tab seçer, Escape listeyi kapatır, Backspace adı bütün siler. E-posta adresindeki @ liste açmaz.",
      },
    },
  },
  args: { label: "Not", people: PEOPLE, value: "", onValueChange: fn(), hint: "Anılan kişiye bildirim gider." },
  render: function Render(args) {
    const [{ value }, set] = useLocalArgs({ value: args.value });
    return (
      <Frame>
        <div className="grid gap-4 rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line-soft sm:p-5">
        <MentionTextarea {...args} value={value} onValueChange={(next, ids) => { set({ value: next }); args.onValueChange(next, ids); }} />
        </div>
      </Frame>
    );
  },
} satisfies Meta<typeof MentionTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText<HTMLTextAreaElement>("Not");
    await userEvent.type(field, "Bak @i");
    await expect(canvas.getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{Enter}gelsin");
    await expect(field).toHaveValue("Bak @İpek Demir gelsin");
    // Adın hemen arkasında Backspace adı bütün siler.
    await userEvent.type(field, "{Backspace}", { initialSelectionStart: 15, initialSelectionEnd: 15 });
    await expect(field).toHaveValue("Bak  gelsin");
    // Telefonda "@" ikinci klavyede: buton aynı listeyi açar.
    await userEvent.click(canvas.getByRole("button", { name: "Kişi An" }));
    await expect(field).toHaveFocus();
    await expect(canvas.getAllByRole("option")).toHaveLength(3);
    await userEvent.keyboard("{Escape}");
    await userEvent.clear(field);
    await userEvent.type(field, "bilgi@d");
    await expect(canvas.queryByRole("listbox")).toBeNull();
  }),
};

export const Filled: Story = {
  name: "Anılmış",
  args: { value: "Etiketi @Ayşe Yılmaz hazırladı, bıçak payını @Deniz Kara kontrol edecek." },
};

export const Error: Story = {
  name: "Hatalı",
  args: { value: "Kısa", error: "En az bir cümle yaz." },
};
