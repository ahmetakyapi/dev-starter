import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { SessionList } from "@/components/ui/session-list";
import { Frame } from "../_lib/Frame";
import { testOnly } from "../_lib/testOnly";

const meta = {
  title: "Bileşenler/Veri ve Listeler/Açık Oturumlar",
  id: "session-list",
  component: SessionList,
  tags: ["autodocs", "yeni"],
  parameters: {
    docs: {
      description: {
        component:
          "Hesaba girilmiş cihazlar: bu cihaz üstte ve kapatılamaz, yeni konum uyarı rozetiyle ayrılır, ötekiler yerinde onayla kapanır. Satır gidince odak başlığa döner. Konum tahmindir, altında yazar.",
      },
    },
  },
  args: {
    onEnd: fn(),
    onEndOthers: fn(),
    sessions: [
      { id: "s2", device: "iPhone", kind: "phone", client: "Mobil Uygulama", place: "İzmir", lastSeen: "12 dk önce" },
      { id: "s1", device: "MacBook Air", kind: "computer", client: "Safari", place: "İzmir", lastSeen: "Şimdi açık", current: true },
      { id: "s3", device: "Windows Bilgisayar", kind: "computer", client: "Chrome", place: "Ankara", lastSeen: "dün 23.48", unusual: true },
    ],
  },
  render: function Render(args) {
    const [sessions, setSessions] = useState(args.sessions);
    return (
      <Frame width="lg">
        <SessionList
          {...args}
          sessions={sessions}
          onEnd={(id) => {
            args.onEnd(id);
            setSessions((all) => all.filter((s) => s.id !== id));
          }}
          onEndOthers={() => {
            args.onEndOthers?.();
            setSessions((all) => all.filter((s) => s.current));
          }}
        />
      </Frame>
    );
  },
} satisfies Meta<typeof SessionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Varsayılan",
  play: testOnly(async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = canvas.getAllByRole("listitem");
    await expect(rows[0]).toHaveTextContent("Bu Cihaz");
    await expect(within(rows[0]).queryByRole("button")).toBeNull();
    await expect(rows[1]).toHaveTextContent("Yeni Konum");
    await userEvent.click(canvas.getByRole("button", { name: "Kapat: Windows Bilgisayar, Ankara" }));
    await new Promise((r) => setTimeout(r, 300));
    await userEvent.click(canvas.getByRole("button", { name: "Kapat" }));
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(2));
    await expect(args.onEnd).toHaveBeenCalledWith("s3");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Açık Oturumlar" })).toHaveFocus());
  }),
};

export const OnlyThis: Story = {
  name: "Yalnız Bu Cihaz",
  args: { sessions: [{ id: "s1", device: "MacBook Air", kind: "computer", client: "Safari", place: "İzmir", lastSeen: "Şimdi açık", current: true }] },
};
