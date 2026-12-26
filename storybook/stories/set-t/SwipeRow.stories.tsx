import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archive, Pin, Trash2 } from "lucide-react";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { SwipeList, SwipeRow } from "@/components/ui/swipe-row";
import { testOnly } from "../_lib/testOnly";

const MAILS = [
  { id: "kira", from: "Emlak Ofisi", subject: "Kira Sözleşmesi", time: "09:42" },
  { id: "fatura", from: "Enerji Dağıtım", subject: "Kasım Faturası", time: "Dün" },
  { id: "toplanti", from: "Selin Aydın", subject: "Perşembe Toplantısı", time: "Pzt" },
  { id: "kargo", from: "Kargo Takip", subject: "Paketin Yola Çıktı", time: "28 Kas" },
];

const onArchive = fn();
const onDelete = fn();
const onPin = fn();

function Inbox({ fullSwipe = false, leading = false }: { fullSwipe?: boolean; leading?: boolean }) {
  const [mails, setMails] = useState(MAILS);
  const drop = (id: string) => setMails((list) => list.filter((mail) => mail.id !== id));
  return (
    <div className="w-[min(100vw-2rem,24rem)]">
      <SwipeList label="Gelen Kutusu">
        {mails.map((mail) => (
          <SwipeRow
            key={mail.id}
            label={mail.subject}
            fullSwipe={fullSwipe}
            actions={[
              { key: "sil", label: "Sil", icon: <Trash2 />, tone: "danger", onAction: () => (onDelete(mail.id), drop(mail.id)) },
              { key: "arsiv", label: "Arşivle", icon: <Archive />, onAction: () => (onArchive(mail.id), drop(mail.id)) },
            ]}
            leadingActions={
              leading ? [{ key: "sabitle", label: "Sabitle", icon: <Pin />, tone: "primary", onAction: () => onPin(mail.id) }] : undefined
            }
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 py-2.5 pl-4">
              <p className="truncate text-base font-semibold text-strong">{mail.subject}</p>
              <span className="text-small text-muted tabular-nums">{mail.time}</span>
              <p className="col-span-2 truncate text-small text-body">{mail.from}</p>
            </div>
          </SwipeRow>
        ))}
      </SwipeList>
    </div>
  );
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sentetik işaretçiyle yatay sürükleme: satırın içeriğini `dx` kadar çeker.
 * Varsayılan YAVAŞ çekiş: parmak bırakmadan önce durur (hız sıfır, karar
 * yalnız konumdan). `fling`: adımlar arası 8 ms, durmadan bırakır (fiske;
 * karar konum + hızın izdüşümünden).
 */
async function drag(target: Element, dx: number, release = true, fling = false) {
  const box = target.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const base = { pointerId: 7, pointerType: "touch", button: 0, isPrimary: true, bubbles: true };
  await fireEvent.pointerDown(target, { ...base, clientX: x, clientY: y });
  for (const step of [0.25, 0.5, 0.75, 1]) {
    if (fling) await pause(8);
    await fireEvent.pointerMove(target, { ...base, clientX: x + dx * step, clientY: y });
  }
  if (!fling) await pause(60);
  if (release) await fireEvent.pointerUp(target, { ...base, clientX: x + dx, clientY: y });
}

const meta = {
  title: "Bileşenler/Veri ve Listeler/Kaydırmalı Satır (Swipe)",
  id: "swipe-row",
  component: SwipeRow,
  tags: ["autodocs", "yeni"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Dokunmatik liste satırı: sola ya da sağa çekince altından eylem butonları çıkar; tepsinin yarısı geçilince açık kalır, `fullSwipe` ile tam kaydırma birincil eylemi tetikler, dikey sayfa kaydırması korunur (`touch-action: pan-y`). Klavye ve fare eşdeğeri satır sonundaki `Diğer Eylemler` butonu: tepsiyi açar, odağı ilk eyleme taşır. `SwipeList` aynı anda tek satırı açık tutar.",
      },
    },
  },
  args: { actions: [], children: null },
} satisfies Meta<typeof SwipeRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  render: () => <Inbox />,
  play: testOnly(async ({ canvasElement }) => {
    onArchive.mockClear();
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Gelen Kutusu" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(4);

    // Kapalı tepsi erişilemez.
    await expect(canvas.queryByRole("button", { name: "Arşivle" })).not.toBeInTheDocument();

    // "Diğer Eylemler" tepsiyi açar, odak ilk eyleme gider.
    const more = canvas.getByRole("button", { name: "Diğer Eylemler: Kira Sözleşmesi" });
    await userEvent.click(more);
    await expect(more).toHaveAttribute("aria-expanded", "true");
    const tray = canvas.getByRole("group", { name: "Kira Sözleşmesi: eylemler" });
    await waitFor(() => expect(within(tray).getByRole("button", { name: "Arşivle" })).toHaveFocus());

    // Aynı anda tek satır: ikincisi açılınca ilki kapanır.
    const second = canvas.getByRole("button", { name: "Diğer Eylemler: Kasım Faturası" });
    await userEvent.click(second);
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await expect(more).toHaveAttribute("aria-expanded", "false");

    // Escape kapatır, odak butona döner.
    await userEvent.keyboard("{Escape}");
    await expect(second).toHaveAttribute("aria-expanded", "false");
    await expect(second).toHaveFocus();

    // Klavyeyle aç ve arşivle: satır listeden çıkar.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Arşivle" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(onArchive).toHaveBeenCalledWith("fatura");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  }),
};

export const SwipeGesture: Story = {
  name: "Kaydırma ve Tam Kaydırma",
  render: () => <Inbox fullSwipe leading />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear();
    onPin.mockClear();
    const canvas = within(canvasElement);
    const content = (subject: string) => canvas.getByText(subject).closest(".touch-pan-y") as HTMLElement;
    const more = (subject: string) => canvas.getByRole("button", { name: `Diğer Eylemler: ${subject}` });

    // Kısa yavaş çekiş (eşiğin altı) kapanır.
    await drag(content("Kira Sözleşmesi"), -40);
    await expect(more("Kira Sözleşmesi")).toHaveAttribute("aria-expanded", "false");

    // Aynı kısa mesafe hızlı fiskeyle açar (izdüşüm eşiği geçer); ters fiske kapatır.
    await drag(content("Kira Sözleşmesi"), -40, true, true);
    await expect(more("Kira Sözleşmesi")).toHaveAttribute("aria-expanded", "true");
    await drag(content("Kira Sözleşmesi"), 40, true, true);
    await expect(more("Kira Sözleşmesi")).toHaveAttribute("aria-expanded", "false");

    // Eşiği geçen çekiş açık kalır; sağdaki iki eylem erişilir olur.
    await drag(content("Kira Sözleşmesi"), -110);
    await expect(more("Kira Sözleşmesi")).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByRole("button", { name: "Sil" })).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Sabitle" })).not.toBeInTheDocument();

    // Sağa çekiş öteki tepsiyi açar: soldaki eylem.
    await drag(content("Kasım Faturası"), 60);
    await expect(more("Kira Sözleşmesi")).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(await canvas.findByRole("button", { name: "Sabitle" }));
    await expect(onPin).toHaveBeenCalledWith("fatura");

    // Tam kaydırma birincil eylemi (Sil) tetikler.
    await drag(content("Perşembe Toplantısı"), -300);
    await expect(onDelete).toHaveBeenCalledWith("toplanti");
    await expect(canvas.queryByText("Perşembe Toplantısı")).not.toBeInTheDocument();
  },
};

export const MouseReleasedOutside: Story = {
  tags: ["!autodocs"],
  name: "Dışarıda Bırakılan Fare",
  render: () => <Inbox fullSwipe />,
  play: async ({ canvasElement }) => {
    onDelete.mockClear();
    const canvas = within(canvasElement);
    const row = canvas.getByText("Kira Sözleşmesi").closest(".touch-pan-y") as HTMLElement;
    const more = canvas.getByRole("button", { name: "Diğer Eylemler: Kira Sözleşmesi" });
    const box = row.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const mouse = { pointerId: 1, pointerType: "mouse", button: 0, isPrimary: true, bubbles: true };

    // Kilitlenmeden dışarıda bırakıldı (pointerup gelmedi): tuşsuz gezinme satırı çekmez.
    await fireEvent.pointerDown(row, { ...mouse, buttons: 1, clientX: x, clientY: y });
    await fireEvent.pointerMove(row, { ...mouse, buttons: 0, clientX: x - 60, clientY: y });
    await expect(row.style.transform).toBe("translateX(0px)");

    // Basılıyken sürükleme çalışır; bırakış kaçarsa satır kapanır, tam kaydırma eylemi tetiklenmez.
    await fireEvent.pointerDown(row, { ...mouse, buttons: 1, clientX: x, clientY: y });
    await fireEvent.pointerMove(row, { ...mouse, buttons: 1, clientX: x - box.width * 0.7, clientY: y });
    await expect(row.style.transform).not.toBe("translateX(0px)");
    await fireEvent.pointerMove(row, { ...mouse, buttons: 0, clientX: x - box.width * 0.7, clientY: y });
    await fireEvent.pointerMove(row, { ...mouse, buttons: 0, clientX: x - 20, clientY: y });
    await expect(onDelete).not.toHaveBeenCalled();
    await expect(more).toBeInTheDocument();
  },
};

export const Single: Story = {
  name: "Tek Satır",
  render: () => (
    <div className="w-[min(100vw-2rem,22rem)] overflow-hidden rounded-xl border border-line">
      <SwipeRow
        label="Haftalık Rapor"
        actions={[{ key: "arsiv", label: "Arşivle", icon: <Archive />, tone: "primary", onAction: onArchive }]}
      >
        <div className="py-3 pl-4">
          <p className="text-base font-semibold text-strong">Haftalık Rapor</p>
          <p className="text-small text-body">Liste dışında tek başına da çalışır.</p>
        </div>
      </SwipeRow>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const more = canvas.getByRole("button", { name: "Diğer Eylemler: Haftalık Rapor" });
    await userEvent.click(more);
    await expect(more).toHaveAttribute("aria-expanded", "true");
    // Açık satırın içeriğine dokunmak yalnız kapatır.
    await userEvent.click(canvas.getByText("Liste dışında tek başına da çalışır."));
    await expect(more).toHaveAttribute("aria-expanded", "false");
  },
};
