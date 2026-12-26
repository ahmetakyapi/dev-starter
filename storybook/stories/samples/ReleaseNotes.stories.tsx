import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { replaceAddress } from "./_product-team-shared";
import { RELEASES, ReleaseNotes } from "./_release-notes";

const clearAddress = () =>
  replaceAddress((url) => {
    url.searchParams.delete("tur");
    url.hash = "";
  });

const meta = {
  title: "Ekranlar/Sürüm Notları",
  id: "sample-release-notes",
  component: ReleaseNotes,
  tags: ["autodocs"],
  // The filter and the deep link live in the address; every story starts without them.
  beforeEach: () => {
    clearAddress();
    return clearAddress;
  },
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    docs: { description: { component: "Ürün değişiklikleri en yeniden eskiye: zaman çizgisi ve her sürümde sürüklenen önce ve sonra çizimi, türe göre süzgeç, her sürüme derin bağlantı ve e-posta aboneliği.\n\nBileşenler: `segmented-control`, `compare-slider`, `input`, `stateful-button`, `copy-button`, `empty-state`, `Button`." } },
  },
} satisfies Meta<typeof ReleaseNotes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "Varsayılan" };

export const KindFilter: Story = {
  name: "Tür Süzgeci",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Yeni" }));
    // 2.13 has no new feature, so it leaves the list.
    await waitFor(() => expect(canvas.getAllByRole("article")).toHaveLength(2));
    await expect(canvas.queryByRole("heading", { name: "Daha Hızlı Açılış" })).toBeNull();
    await expect(canvas.queryByRole("heading", { level: 3, name: "Düzeltme" })).toBeNull();
    await expect(new URLSearchParams(window.location.search).get("tur")).toBe("new");
  },
};

export const DeepLink: Story = {
  name: "Bağlantıdaki Sürüm",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "Misafir Erişimi" }));
    const entry = canvas.getByRole("article", { name: "Misafir Erişimi" });
    await waitFor(() => expect(entry).toHaveAttribute("aria-current", "true"));
    await expect(window.location.hash).toBe("#surum-2-12");
    await expect(entry).toHaveClass("bg-primary-wash");
    // A filter that hides the target also drops it from the address.
    await userEvent.click(canvas.getByRole("radio", { name: "İyileştirme" }));
    await waitFor(() => expect(window.location.hash).toBe(""));
    await expect(canvas.queryByRole("article", { name: "Misafir Erişimi" })).toBeNull();
  },
};

export const Arrival: Story = {
  name: "Bağlantıyla Gelince",
  // An old filter in the address would hide the linked entry; the link wins.
  beforeEach: () =>
    replaceAddress((url) => {
      url.searchParams.set("tur", "improved");
      url.hash = "surum-2-12";
    }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const entry = canvas.getByRole("article", { name: "Misafir Erişimi" });
    await expect(entry).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("radio", { name: "Tümü" })).toHaveAttribute("aria-checked", "true");
    // Scrolled as far as the page allows, with the entry on screen.
    await waitFor(() => expect(entry.getBoundingClientRect().top).toBeLessThan(window.innerHeight));
  },
};

export const Subscribing: Story = {
  name: "Abonelik Gönderiliyor",
  args: { onSubscribe: fn(() => new Promise<void>(() => {})) },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "E-posta Adresin" }), "deniz@ornek.example");
    await userEvent.click(canvas.getByRole("button", { name: "Abone Ol" }));
    const button = await canvas.findByRole("button", { name: "Gönderiliyor" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onSubscribe).toHaveBeenCalledTimes(1);
  },
};

export const Subscribed: Story = {
  name: "Abonelik Alındı",
  args: { onSubscribe: fn(async () => {}) },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "E-posta Adresin" }), "deniz@ornek.example{Enter}");
    await expect(await canvas.findByText(/deniz@ornek.example adresine gelecek/)).toBeVisible();
    await expect(args.onSubscribe).toHaveBeenCalledWith("deniz@ornek.example");
    await expect(canvas.queryByRole("textbox")).toBeNull();
  },
};

export const InvalidAddress: Story = {
  name: "Geçersiz Adres",
  args: { onSubscribe: fn(async () => {}) },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "E-posta Adresin" });
    await userEvent.type(field, "deniz@ornek");
    await userEvent.click(canvas.getByRole("button", { name: "Abone Ol" }));
    await expect(await canvas.findByText("E-posta adresini ad@alan.example biçiminde yaz.")).toBeVisible();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveFocus();
    await expect(args.onSubscribe).not.toHaveBeenCalled();
  },
};

export const SubscribeFailed: Story = {
  name: "Abonelik Gönderilemedi",
  // The failure takes as long as a real request, so a retry visibly tries again.
  args: { onSubscribe: fn(() => new Promise<void>((_, reject) => setTimeout(() => reject(new Error("offline")), 700))) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "E-posta Adresin" }), "deniz@ornek.example{Enter}");
    await expect(await canvas.findByText(/Abonelik gönderilemedi/)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "E-posta Adresin" })).toHaveValue("deniz@ornek.example");
  },
};

export const Single: Story = {
  name: "Tek Sürüm",
  args: { releases: RELEASES.slice(0, 1) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("article")).toHaveLength(1);
  },
};

export const Empty: Story = {
  name: "Sürüm Yok",
  args: { releases: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Henüz Sürüm Notu Yok" })).toBeVisible();
    await expect(canvas.queryByRole("radiogroup")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Abone Ol" })).toBeVisible();
  },
};

export const NoResult: Story = {
  name: "Süzgeçte Sonuç Yok",
  args: { releases: RELEASES.map((release) => ({ ...release, changes: release.changes.filter((change) => change.kind !== "fixed") })) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Düzeltme" }));
    await expect(await canvas.findByRole("heading", { name: "Bu Türde Değişiklik Yok" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Tümünü Göster" }));
    await waitFor(() => expect(canvas.getAllByRole("article")).toHaveLength(3));
    // The story stays on the state it is named after.
    await userEvent.click(canvas.getByRole("radio", { name: "Düzeltme" }));
    await expect(await canvas.findByRole("heading", { name: "Bu Türde Değişiklik Yok" })).toBeVisible();
  },
};
