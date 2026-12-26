import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AttachmentTray, type AttachmentItem } from "@/components/ui/attachment-tray";
import { Button } from "@/components/ui/Button";
import { ChatComposer } from "@/components/ui/chat-composer";
import { testOnly } from "../_lib/testOnly";

// token-ok: önizleme küçük resmi örnek görsel verisi
const THUMB =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" fill="#f2c9a1"/><circle cx="38" cy="18" r="8" fill="#fff3df"/><path d="M0 40 Q20 30 36 38 T56 36 V56 H0Z" fill="#3f6f7d"/></svg>`,
  );

const ITEMS: AttachmentItem[] = [
  { id: "1", name: "kapak.png", kind: "image", previewUrl: THUMB },
  { id: "2", name: "maas-bordrosu.pdf", kind: "file" },
  { id: "3", name: "takvim.xlsx", kind: "file" },
  { id: "4", name: "sunum-notlari.md", kind: "file", progress: 64 },
];

const meta = {
  title: "Bileşenler/Yapay Zeka/Dosya Ekleri",
  id: "attachment-tray",
  component: AttachmentTray,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Yazma kutusunun üstündeki ek şeridi: 56 px karolar, görselde küçük resim, öteki dosyada tür ikonu ve uzantı. Yüklenirken karonun çevresinde saat yönünde halka çizilir, köşede yüzde sayar; bitince yüzde buğulanıp gider, aynı köşede kaldır belirir. `chat-composer`ın `attachments` yuvasına konur. Yüklemeyi uygulama yapar (`progress`).",
      },
    },
  },
  args: { items: ITEMS, onRemove: fn() },
  render: function Render(args) {
    const [items, setItems] = useState(args.items);
    return (
      <div className="grid max-w-xl gap-2">
        <AttachmentTray
          {...args}
          items={items}
          onRemove={(id) => {
            args.onRemove?.(id);
            setItems((list) => list.filter((item) => item.id !== id));
          }}
        />
        {items.length < args.items.length ? (
          <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => setItems(args.items)}>
            Kaldırılanları Geri Al
          </Button>
        ) : null}
      </div>
    );
  },
} satisfies Meta<typeof AttachmentTray>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list", { name: "Ekler, 4 dosya" })).toBeVisible();
    await expect(canvas.getByText("sunum-notlari.md, %64 yüklendi")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Kaldır: takvim.xlsx" }));
    await expect(args.onRemove).toHaveBeenCalledWith("3");
    await userEvent.click(canvas.getByRole("button", { name: "Kaldırılanları Geri Al" }));
    await expect(canvas.getByRole("list", { name: "Ekler, 4 dosya" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Yüklemeyi İptal Et: sunum-notlari.md" })).toBeInTheDocument();
  }),
};

export const Failed: Story = {
  name: "Hata",
  args: { items: [{ id: "1", name: "video.mov", kind: "file", error: "20 MB'tan büyük" }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("video.mov, 20 MB'tan büyük")).toBeInTheDocument();
  },
};

function Live() {
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!items.some((i) => (i.progress ?? 100) < 100)) return;
    const t = window.setTimeout(() => setItems((l) => l.map((i) => ((i.progress ?? 100) < 100 ? { ...i, progress: Math.min(100, (i.progress ?? 0) + 25) } : i))), 150);
    return () => window.clearTimeout(t);
  }, [items]);
  return (
    <div className="max-w-xl">
      <ChatComposer
        onSend={() => {
          setItems([]);
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
        busy={busy}
        model="Hızlı"
        onAttach={() => setItems((l) => [...l, { id: String(l.length + 1), name: `rapor-${l.length + 1}.pdf`, kind: "file", progress: 0 }])}
        attachments={<AttachmentTray items={items} onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))} />}
      />
    </div>
  );
}

export const InComposer: Story = {
  name: "Yazma Kutusunda",
  render: () => <Live />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dosya Ekle" }));
    await expect(canvas.getByRole("list", { name: "Ekler, 1 dosya" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("rapor-1.pdf yüklendi"), { timeout: 3000 });
    await userEvent.type(canvas.getByRole("textbox", { name: "Mesaj" }), "Özetle{Enter}");
    await expect(canvas.getByRole("textbox", { name: "Mesaj" }).closest("form")).toHaveAttribute("aria-busy", "true");
  },
};
