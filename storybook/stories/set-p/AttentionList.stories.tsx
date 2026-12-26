import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarX } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/avatar";
import { AttentionList } from "@/components/ui/attention-list";
import { Cell, Frame, Gallery } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const ITEMS = [
  { id: "1", title: "Boya", subject: "Ada Yılmaz", leading: <Avatar name="Ada Yılmaz" size="sm" />, tone: "danger" as const, detail: "Gecikti · vade 27 Eki · %75 tamam" },
  { id: "2", title: "Kapı Montajı", subject: "Ada Yılmaz", leading: <Avatar name="Ada Yılmaz" size="sm" />, tone: "warning" as const, icon: <CalendarX aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />, detail: "Geçersiz tarih · 5 Kas – 12 Eki", },
  { id: "3", title: "Dış Cephe Boyası", subject: "Mert Kaya", leading: <Avatar name="Mert Kaya" size="sm" />, tone: "danger" as const, detail: "Gecikti · vade 9 Kas · %75 tamam" },
];

/** The row's own fix: corrected dates take it off the list. @live AttentionList */
function Live({ items, ...args }: ComponentProps<typeof AttentionList>) {
  const [fixed, setFixed] = useState(false);
  const rows = items.filter((item) => !(fixed && item.id === "2")).map((item) => (item.id === "2" ? { ...item, action: <button type="button" onClick={() => setFixed(true)}>Tarihleri Düzelt</button> } : item));
  return (
    <div className="grid justify-items-start gap-3">
      <div className="w-full">
        <AttentionList {...args} items={rows} />
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-3">
        <p role="status" className="text-small text-muted">
          {fixed ? "Kapı Montajı tarihleri 5–19 Kasım olarak güncellendi." : ""}
        </p>
        {fixed ? (
          <Button variant="secondary" size="sm" onClick={() => setFixed(false)}>
            Geri Al
          </Button>
        ) : null}
      </div>
    </div>
  );
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Dikkat Listesi",
  id: "attention-list",
  component: AttentionList,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "\"Şimdi bakman gerekenler\": kısa, işlem odaklı satırlar. Her satırda kim/ne, ikonlu durum cümlesi ve mümkünse tek tıkla çözüm (`action` yuvası: bağlantı ya da buton). Başlıktaki sayaç satır sayısından türer. Renk tek işaret değil: durum metni ve ikon aynı şeyi söyler. Boşken `emptyText` yalnız veri geldiyse verilir. Örnek kayıtlar ÖRNEK'tir.",
      },
    },
  },
  args: { title: "Dikkat Gerekenler", items: ITEMS },
  argTypes: { items: { control: false } },
  render: (args) => (
    <Frame width="lg">
      <Live {...args} />
    </Frame>
  ),
} satisfies Meta<typeof AttentionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: /Dikkat Gerekenler/ })).toHaveTextContent("3");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: "Tarihleri Düzelt" }));
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: "Geri Al" }));
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  }),
};

export const Variants: Story = {
  name: "Bugün Başlayanlar ve Boş Hal",
  render: () => (
    <Gallery cols={2}>
      <Cell label="Nötr (saat)" className="place-items-start">
        <AttentionList
          title="Bugün Başlayanlar"
          items={[
            { id: "a", title: "Banyo Fayansı", subject: "Ada Yılmaz", detail: "08:30" },
            { id: "b", title: "Duş Montajı", subject: "Kaan Çelik", detail: "09:30" },
          ]}
        />
      </Cell>
      <Cell label="Boş (veri geldi, kayıt yok)" className="place-items-start">
        <AttentionList title="Dikkat Gerekenler" items={[]} emptyText="Şu an dikkat gerektiren bir kayıt yok." />
      </Cell>
    </Gallery>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Şu an dikkat gerektiren bir kayıt yok.")).toBeInTheDocument();
    await expect(canvas.getByText("08:30")).toBeInTheDocument();
  },
};
